// Drives the demo page: loads the engine, then passes keys to it and shows what it says.
import '@xterm/xterm/css/xterm.css';
import type { Terminal } from '@xterm/xterm';
import { RELEASE } from '../data/site';

// Which of the engine's problems the page offers.
const PROBLEM = 'share-new-starter';

interface Engine {
  Start(id: string, seed: number, columns: number, rows: number): string;
  Write(data: string): string;
  Resize(columns: number, rows: number): string;
  Hint(): string;
  Submit(): string;
}
interface Problem { id: string; title: string; ticket: string; hints: number }
interface Result {
  card: { resolved: boolean; score: number; checks: { label: string; passed: boolean; collateral: boolean }[]; breakdown: { label: string; points: number }[] };
  rootCause: string;
  takeaways: string[];
  approaches: { how: string; when: string }[];
}

let engine: Promise<Engine> | undefined;

let report = (_bytes: number) => {};
let received = 0;
// Set when a file cannot be had. Others may still be arriving, and must not write over the message.
let lost = false;

/** A file of the server, fetched here so that progress is counted and a failure is noticed: the runtime itself
    waits for ever for a file that never arrives. */
async function fetched(at: string, integrity: string, failed: (why: unknown) => void, tries = 3): Promise<Response> {
  try {
    const response = await fetch(at, { integrity });
    if (!response.ok || !response.body) throw new Error(`${response.status} ${at}`);
    const reader = response.body.getReader();
    const counted = new ReadableStream<Uint8Array>({
      async pull(out) {
        try {
          const { done, value } = await reader.read();
          if (done) return out.close();
          received += value.byteLength;
          if (!lost) report(received);
          out.enqueue(value);
        } catch (error) {
          failed(error);
          out.error(error);
        }
      },
    });
    return new Response(counted, response);
  } catch (error) {
    if (tries > 1) return fetched(at, integrity, failed, tries - 1);
    failed(error);
    throw error;
  }
}

// The runtime can be created only once per visit.
function load(progress: (bytes: number) => void): Promise<Engine> {
  report = progress;
  engine ??= (async () => {
    const url = new URL('/demo/_framework/dotnet.js', location.origin).href;
    const { dotnet } = await import(/* @vite-ignore */ url);
    received = 0;
    let fail: (why: unknown) => void = () => {};
    const broken = new Promise<never>(
      (_, reject) =>
        (fail = (why) => {
          lost = true;
          reject(why);
        }),
    );
    // Only the large files are fetched here; the runtime's scripts load as usual.
    const loader = (_type: string, _name: string, at: string, integrity: string) =>
      at.endsWith('.wasm') ? fetched(at, integrity, fail) : null;
    const runtime = await Promise.race([dotnet.withResourceLoader(loader).create(), broken]);
    const exports = await runtime.getAssemblyExports(runtime.getConfig().mainAssemblyName);
    return exports.VeyraLabs.Demo.Demo as Engine;
  })();
  // A failure is kept: the runtime cannot be started twice, so only a reload tries again.
  return engine;
}

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
  const made = document.createElement(tag);
  made.className = className;
  made.textContent = text;
  return made;
}

function bind(root: HTMLElement) {
  const $ = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const [intro, lab, result, hints, screen, status] = ['intro', 'lab', 'result', 'hints', 'terminal', 'status'].map((n) => $(`[data-${n}]`));
  const hint = $<HTMLButtonElement>('[data-hint]');
  const input = $<HTMLInputElement>('[data-input]');
  let server: Engine | undefined;
  let ladder = 0;
  let busy = false;
  let terminal: Terminal | undefined;

  const send = (data: string) => {
    if (!server || !terminal) return;
    terminal.write(server.Write(data));
    terminal.scrollToBottom();
  };

  async function openTerminal() {
    if (terminal) return;
    const [{ Terminal }, { FitAddon }] = await Promise.all([import('@xterm/xterm'), import('@xterm/addon-fit')]);
    const narrow = window.matchMedia('(max-width: 640px)').matches;
    const made = new Terminal({
      fontFamily: "'JetBrains Mono Variable', ui-monospace, monospace",
      fontSize: narrow ? 12 : 13,
      cursorBlink: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      screenReaderMode: true,
      theme: { background: '#121411', foreground: '#e8e6dd', cursor: '#86c2a2', green: '#8fcb8c', blue: '#8ecae6', yellow: '#dcb05a', red: '#ea8b73' },
    });
    const fit = new FitAddon();
    made.loadAddon(fit);
    await document.fonts.load("13px 'JetBrains Mono Variable'").catch(() => {});
    made.open(screen);
    fit.fit();
    // Shift+Tab is left to the browser, so the terminal never traps the keyboard.
    made.attachCustomKeyEventHandler((e) => !(e.key === 'Tab' && e.shiftKey));
    made.onData(send);
    made.onResize(({ cols, rows }) => server && made.write(server.Resize(cols, rows)));
    // On touch screens the field below types; tapping the terminal should not open a second keyboard.
    if (window.matchMedia('(pointer: coarse)').matches && made.textarea) made.textarea.inputMode = 'none';
    new ResizeObserver(() => screen.clientWidth && fit.fit()).observe(screen);
    terminal = made;
  }

  async function begin() {
    if (busy) return;
    busy = true;
    // The terminal's own code is fetched beside the server, not after it.
    const terminalCode = Promise.all([import('@xterm/xterm'), import('@xterm/addon-fit')]);
    terminalCode.catch(() => {});
    for (const control of root.querySelectorAll<HTMLButtonElement>('[data-cover], [data-restart], [data-hint], [data-submit]'))
      control.disabled = true;
    const size = `Loading the server (${root.dataset.download} MB)…`;
    status.textContent = server ? '' : size;
    // The cover says it too, where the visitor is looking.
    const say = $('[data-say]');
    if (!server) say.textContent = size;
    try {
      server = await load((bytes) => {
        const part = Math.round((100 * bytes) / Number(root.dataset.unpacked));
        status.textContent = say.textContent = part < 100 ? `${size} ${part}%` : 'Starting the server…';
      });
      intro.hidden = true;
      lab.hidden = false;
      await openTerminal();
      if (!terminal) return;
      const problem = JSON.parse(server.Start(PROBLEM, Math.floor(Math.random() * 1_000_000), terminal!.cols, terminal!.rows)) as Problem;
      ladder = problem.hints;
      $('[data-title]').textContent = problem.title;
      // The app has a box for the explanation. The demo does not, so it does not ask for one.
      $('[data-ticket]').textContent = problem.ticket.replace(/ Then explain[^.]*\.$/, '');
      hints.textContent = '';
      result.hidden = true;
      input.value = '';
      terminal!.reset();
      send('');
      if (!window.matchMedia('(pointer: coarse)').matches) terminal!.focus();
      status.textContent = '';
    } catch (error) {
      console.error(error);
      intro.hidden = false;
      lab.hidden = true;
      status.textContent = 'The demo could not be started. Reload the page to try again, or download the app.';
    } finally {
      busy = false;
      say.textContent = 'Start the server';
      for (const control of root.querySelectorAll<HTMLButtonElement>('[data-cover], [data-restart], [data-hint], [data-submit]'))
        control.disabled = false;
    }
  }

  function show(r: Result) {
    result.textContent = '';
    result.hidden = false;
    const heading = element('h3', `font-serif text-2xl mb-3 ${r.card.resolved ? 'text-good' : 'text-warn'}`,
      r.card.resolved ? `Fixed: ${r.card.score} / 100` : 'Not fixed yet');
    heading.tabIndex = -1;
    const checks = element('ul', 'list-none p-0 m-0 mb-3 space-y-1');
    for (const check of r.card.checks)
      checks.append(element('li', check.passed ? 'text-ink' : 'text-warn',
        `${check.passed ? '✓' : '✗'} ${check.label}${check.collateral ? ' (side effect check)' : ''}`));
    result.append(heading, checks);

    if (!r.card.resolved) {
      result.append(element('p', 'text-muted m-0', 'Carry on in the terminal and check again. The cause and the other ways to fix it appear once it works.'));
    } else {
      if (r.card.breakdown.length > 1)
        result.append(element('p', 'text-sm text-muted mb-3', r.card.breakdown.map((l) => `${l.label} (${l.points > 0 ? '+' : ''}${l.points})`).join(' · ')));
      result.append(element('p', 'label mt-4 mb-1', 'What was wrong'), element('p', 'text-ink m-0 break-words', r.rootCause));
      if (r.approaches.length) {
        result.append(element('p', 'label mt-4 mb-1', 'Ways to fix it'));
        const ways = element('ul', 'list-none p-0 m-0 space-y-2');
        for (const way of r.approaches) {
          const li = element('li', 'border-l-2 border-line pl-3');
          li.append(element('span', 'block text-ink font-semibold', way.how), element('span', 'block text-sm text-muted', way.when));
          ways.append(li);
        }
        result.append(ways);
      }
      if (r.takeaways.length) {
        result.append(element('p', 'label mt-4 mb-1', 'Worth remembering'));
        const list = element('ul', 'list-disc pl-5 m-0 text-ink space-y-1');
        for (const t of r.takeaways) list.append(element('li', '', t));
        result.append(list);
      }
    }

    const more = element('div', 'flex flex-wrap items-center gap-3 mt-5 pt-4 border-t border-line');
    const link = element('a', 'btn-primary', 'Get the full app, free ↗');
    link.href = RELEASE;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    more.append(link);
    more.append(element('span', 'text-sm text-muted', 'The app has many more problems, lessons, and places you can walk into.'));
    result.append(more);
    heading.focus({ preventScroll: true });
    result.scrollIntoView({ block: 'nearest' });
  }

  // Without WebAssembly the download would end at 100% and nothing would happen.
  if (typeof WebAssembly !== 'object') {
    intro.hidden = true;
    status.textContent = 'This browser cannot run the server. It needs WebAssembly.';
    return;
  }

  intro.addEventListener('click', begin);
  $('[data-restart]').addEventListener('click', begin);
  hint.addEventListener('click', () => {
    const text = server?.Hint();
    if (text) hints.append(element('li', '', text));
    hint.disabled = hints.children.length >= ladder;
  });
  root.querySelectorAll('[data-submit]').forEach((b) => b.addEventListener('click', () => server && show(JSON.parse(server.Submit()) as Result)));
  // These buttons leave the focus where it is, so a phone's keyboard stays open between commands.
  for (const button of root.querySelectorAll<HTMLButtonElement>('[data-key], [data-form] button'))
    button.addEventListener('pointerdown', (e) => e.preventDefault());
  // What is waiting in the field goes first, so Tab completes it and Enter runs it.
  root.querySelectorAll<HTMLButtonElement>('[data-key]').forEach((b) =>
    b.addEventListener('click', () => {
      send(input.value + b.dataset.key!);
      input.value = '';
    }),
  );
  $('[data-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    // In nano the text goes into the file as typed; at the prompt it is run.
    send(input.value + (terminal?.buffer.active.type === 'alternate' ? '' : '\r'));
    input.value = '';
  });

  // A visitor who asked the browser to save data presses Start instead.
  const connection = (navigator as { connection?: { saveData?: boolean } }).connection;
  if (!connection?.saveData) begin();
}

const root = document.querySelector<HTMLElement>('[data-demo]');
if (root) bind(root);
