// The two windows that are not pages: Brian's bio as a document, and a small terminal that opens things.

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', className = '') => {
  const el = document.createElement(tag);
  el.textContent = text;
  if (className) el.className = className;
  return el;
};

/** The words of the About page, so there is one place to write them. */
export async function about() {
  const response = await fetch('/about/');
  if (!response.ok) throw new Error(`${response.status}`);
  const page = new DOMParser().parseFromString(await response.text(), 'text/html');
  const text = (el: Element | null) => (el?.textContent ?? '').replace(/→/g, '').replace(/\s+/g, ' ').trim();
  const [intro, path, certs, contact] = page.querySelectorAll('main > section');
  return {
    title: text(intro.querySelector('h1')),
    lead: text(intro.querySelector('h1 + p')),
    path: [...path.querySelectorAll(':scope > p:not(.label)')].map(text),
    projects: [...path.querySelectorAll('li')].map((li) => [text(li.querySelector('h3')), text(li.querySelector('h3 + p'))]),
    certs: [...certs.querySelectorAll('li > span:first-child')].map(text),
    degree: text(certs.querySelector('.margin-note')),
    contact: text(contact.querySelector('p')),
    links: [...intro.querySelectorAll('a')].map((a) => [text(a).replace('↗', '').trim(), a.href]),
  };
}

export function bio(body: HTMLElement, fullPage: () => void) {
  const page = make('article', '', 'os-doc');
  page.dataset.lenisPrevent = '';
  // A scrolling box has to be reachable to be scrolled from the keyboard.
  page.tabIndex = 0;
  page.setAttribute('aria-label', 'About Brian');
  page.append(make('p', 'Loading…'));
  body.append(page);
  about().then((me) => {
    page.replaceChildren(make('h1', me.title), make('p', me.lead));
    me.path.forEach((line) => page.append(make('p', line)));
    page.append(make('h2', 'Projects'));
    me.projects.forEach(([name, line]) => page.append(make('h3', name), make('p', line)));
    page.append(make('h2', 'Certifications'), make('p', me.certs.join(' · ')), make('p', me.degree), make('h2', 'Contact'), make('p', me.contact));
    const links = make('p');
    me.links.forEach(([name, href]) => {
      const a = make('a', name);
      Object.assign(a, { href, target: '_blank', rel: 'noopener noreferrer' });
      links.append(a, ' ');
    });
    const more = make('button', 'Open the About page');
    more.type = 'button';
    more.addEventListener('click', fullPage);
    page.append(links, more);
  }).catch(() => page.replaceChildren(make('p', 'The bio did not load. Close this window and open it again.')));
}

const pages: Record<string, string> = {
  home: '/', 'veyra-labs': '/veyra-labs', 'vyko-lang': '/vyko-lang', viamere: '/projects/viamere', projects: '/projects', about: '/about',
  veyra: '/veyra', 'vyko-sdk': '/vyko-sdk', sentinelfim: '/sentinelfim', outline: '/outline',
};

type Desk = { open(app: string): unknown; close(): void; exit(): void; theme(theme: 'light' | 'dark'): void };

export function terminal(body: HTMLElement, desk: Desk) {
  const screen = make('div', '', 'os-term');
  screen.dataset.lenisPrevent = '';
  const lines = make('div');
  lines.setAttribute('role', 'log');
  lines.setAttribute('aria-label', 'Terminal output');
  const form = make('form');
  const input = make('input');
  Object.assign(input, { autocomplete: 'off', spellcheck: false });
  input.setAttribute('aria-label', 'Command');
  form.append(make('span', 'visitor@vesona:~$'), input);
  screen.append(lines, form);
  body.append(screen);

  const say = (text: string) => lines.append(make('div', text));
  say('A small shell for getting around this site. Type help.');

  const commands: Record<string, (arg: string) => void> = {
    help: () => say('ls              what there is\nopen <name>     open a page\ncat bio.txt     about Brian\ntheme <name>    light or dark\nclear           empty the screen\nclose           close this window\nexit            back to the normal site'),
    ls: () => say(['bio.txt', ...Object.keys(pages)].join('  ')),
    open: (arg) => {
      const name = arg.toLowerCase().replace(/\/$/, '');
      if (name === 'bio.txt') desk.open('bio');
      else if (Object.hasOwn(pages, name)) desk.open(pages[name]);
      else say(name ? `open: no such page: ${name}` : 'open: which page? Type ls to see them.');
    },
    cat: (arg) => {
      if (arg !== 'bio.txt') return say(arg ? `cat: ${arg}: no such file` : 'cat: which file?');
      say('…');
      const line = lines.lastElementChild!;
      about().then((me) => (line.textContent = [me.lead, ...me.path, me.contact].join('\n\n'))).catch(() => (line.textContent = 'cat: bio.txt did not load'));
    },
    theme: (arg) => (arg === 'light' || arg === 'dark' ? desk.theme(arg) : say('theme: light or dark')),
    clear: () => lines.replaceChildren(),
    close: () => desk.close(),
    exit: () => desk.exit(),
  };

  const history: string[] = [];
  let at = 0;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const typed = input.value.trim();
    input.value = '';
    say(`visitor@vesona:~$ ${typed}`);
    if (typed) at = history.push(typed);
    const [name, ...rest] = typed.split(/\s+/);
    if (Object.hasOwn(commands, name)) commands[name](rest.join(' '));
    else if (name) say(`${name}: command not found. Type help.`);
    screen.scrollTop = screen.scrollHeight;
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      at = Math.min(history.length, Math.max(0, at + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = history[at] ?? '';
    } else if (e.key === 'Tab' && /^open \S+$/.test(input.value)) {
      const matches = Object.keys(pages).filter((p) => p.startsWith(input.value.slice(5)));
      if (matches.length === 1) {
        e.preventDefault();
        input.value = `open ${matches[0]}`;
      }
    }
  });
  screen.addEventListener('click', () => getSelection()?.isCollapsed && input.focus({ preventScroll: true }));

  // The same commands as buttons, for touch and for a controller.
  const keys = make('div', '', 'os-keys');
  keys.setAttribute('role', 'group');
  keys.setAttribute('aria-label', 'Run a command');
  keys.append(make('p', 'Typing needs a keyboard.'));
  for (const command of ['help', 'ls', 'cat bio.txt', 'open veyra-labs']) {
    const key = make('button', command);
    key.type = 'button';
    key.addEventListener('click', () => {
      input.value = command;
      form.requestSubmit();
    });
    keys.append(key);
  }
  body.append(keys);
}
