// The site as a desktop. The page shrinks into a window while the desktop builds up around it, and grows back on
// the way out. A window holds the real page in a frame, so there is nothing to write twice.
import { navigate } from 'astro:transitions/client';
import './os.css';
import { hear, music, musicControls } from './os-music';
import { bio, terminal } from './os-apps';
import { address, here, root, still, switching, trim, setTheme } from './os-shared';

// name, what it opens, tile colour, drawing (24x24, stroked)
const apps: [string, string, string, string][] = [
  ['Home', '/', '#2a6049', '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'],
  ['Veyra Labs', '/veyra-labs', '#2d63b5', '<path d="M4 5h16v14H4z"/><path d="M7 10l3 2-3 2M12 15h5"/>'],
  ['Vyko Lang', '/vyko-lang', '#7a5599', '<path d="M9 5c-3 0 0 7-4 7 4 0 1 7 4 7M15 5c3 0 0 7 4 7-4 0-1 7-4 7"/>'],
  ['Viamere', '/projects/viamere', '#1f7f92', '<path d="M3 8c3-3 6 3 9 0s6 3 9 0M3 13c3-3 6 3 9 0s6 3 9 0M3 18c3-3 6 3 9 0s6 3 9 0"/>'],
  ['Projects', '/projects', '#8a6420', '<path d="M3 6h7l2 2h9v11H3z"/>'],
  ['About Brian', 'bio', '#4c5668', '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'],
  ['Terminal', 'term', '#232a36', '<path d="M5 8l4 4-4 4M12 17h7"/>'],
];

// Moving and resizing without dragging: the step, and what its button says.
const moves = [['left', '← Left'], ['right', 'Right →'], ['up', '↑ Up'], ['down', 'Down ↓'], ['bigger', 'Bigger'], ['smaller', 'Smaller'], ['done', 'Done']];

type Win = { app: string; el: HTMLElement; body: HTMLElement; frame?: HTMLIFrameElement; exact?: boolean };

// How long a window takes to move to or from the dock, and to change size. The same feel as the desktops in Veyra Labs.
const GLIDE = { duration: 200, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' };

/** The transform that makes a box laid out at `box` look as if it were at `as`. */
function over(box: DOMRect, as: DOMRect) {
  const x = as.x - box.x;
  const y = as.y - box.y;
  return `translate(${x}px, ${y}px) scale(${as.width / box.width}, ${as.height / box.height})`;
}

/** Where a window is on screen right now, also part of the way through a movement. */
function seen(el: HTMLElement) {
  return { box: el.getBoundingClientRect(), opacity: Number(getComputedStyle(el).opacity) };
}

/** Ends any movement, so the window is where the layout says it is. */
function settle(el: HTMLElement) {
  el.getAnimations().forEach((a) => a.cancel());
  delete el.dataset.going;
  el.inert = false;
}

/** Moves a window from where it was seen to where it is laid out now. */
function glide(el: HTMLElement, from: ReturnType<typeof seen>) {
  settle(el);
  if (still.matches) return;
  const to = el.getBoundingClientRect();
  el.animate([
    { transformOrigin: '0 0', transform: over(to, from.box), opacity: from.opacity },
    { transformOrigin: '0 0', transform: 'none', opacity: 1 },
  ], GLIDE);
}

/** Shrinks a window that has just been hidden into its button in the dock. It can't be used while it goes. */
function shrink(el: HTMLElement, from: ReturnType<typeof seen>, button: HTMLElement) {
  settle(el);
  if (still.matches) return;
  el.dataset.going = '';
  el.inert = true;
  const at = el.getBoundingClientRect();
  const going = el.animate([
    { transformOrigin: '0 0', transform: over(at, from.box), opacity: from.opacity },
    { transformOrigin: '0 0', transform: over(at, button.getBoundingClientRect()), opacity: 0 },
    // Gentler at the start than the other movements, so the eye can follow the window down.
  ], { ...GLIDE, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' });
  // A movement that is cut short has been settled by whatever cut it short.
  going.finished.then(() => settle(el), () => {});
}

let running = false;
let busy = false;

/**
 * The first window holds the page laid out as wide as the screen and scaled to fit, so it is the same picture inside
 * as out. A window that is opened, moved in size or filled later lays the page out at its own width instead.
 */
function lay({ body, frame, exact }: Win) {
  if (!frame || !body.clientWidth) return;
  const scale = exact ? body.clientWidth / root.clientWidth : 1;
  frame.style.width = `${body.clientWidth / scale}px`;
  frame.style.height = `${body.clientHeight / scale}px`;
  frame.style.transform = scale === 1 ? '' : `scale(${scale})`;
}

/** Where the switch animation starts or ends. The site's header is left out: a window has none. */
function measure(body: HTMLElement) {
  const box = body.getBoundingClientRect();
  const scale = box.width / root.clientWidth;
  const header = document.querySelector<HTMLElement>('body > header')?.offsetHeight ?? 0;
  const set = (name: string, value: string) => root.style.setProperty(name, value);
  set('--os-scale', `${scale}`);
  set('--os-grow', `${1 / scale}`);
  set('--os-x', `${box.left}px`);
  set('--os-y', `${box.top}px`);
  set('--os-head', `${header}px`);
  set('--os-crop', `${Math.max(0, innerHeight - header - box.height / scale)}px`);
}

export async function openDesktop(button: HTMLButtonElement) {
  if (busy || running) return;
  busy = running = true;
  button.setAttribute('aria-checked', 'true');
  button.dataset.busy = '';

  const desk = document.createElement('div');
  desk.className = 'os';
  desk.dataset.loading = '';
  desk.setAttribute('role', 'dialog');
  desk.setAttribute('aria-label', 'The site as a desktop');
  desk.setAttribute('aria-modal', 'true');
  desk.setAttribute('aria-describedby', 'os-about');
  desk.innerHTML = `
    <svg class="os-wall" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d="M0 520C260 450 470 590 800 540S1350 420 1600 500V900H0z"/>
      <path d="M0 640C300 580 560 700 900 650S1380 570 1600 640V900H0z"/>
      <path d="M0 760C360 700 640 820 1000 770S1420 720 1600 760V900H0z"/>
    </svg>
    <p id="os-about" class="os-unseen">The pages of this site open in windows. Open them from the Apps bar. Escape, or the Desktop view switch, goes back to the normal site.</p>
    <p class="os-unseen" role="status" data-said></p>
    <div class="os-bar">
      <b>vesona</b><time></time>
      <button type="button" role="switch" aria-checked="true" data-out class="os-switch"><span class="os-track" aria-hidden="true"><span class="os-knob"></span></span><span>Desktop view</span></button>
    </div>
    <nav class="os-dock" aria-label="Apps">${apps.map(([name, app, color, draw], i) =>
      `<button type="button" data-app="${app}" style="--c:${color};--i:${i}"><svg viewBox="0 0 24 24" aria-hidden="true">${draw}</svg><span>${name}</span></button>`).join('')}</nav>`;
  // Sound effects are for computers with a mouse or trackpad, not phones or tablets, and are fetched only now.
  const sounds = matchMedia('(hover: hover) and (pointer: fine)').matches ? await import('./os-sound').catch(() => undefined) : undefined;
  let fx: typeof sounds; // set once the desktop is up, so filling the first window makes no noise
  if (sounds) desk.querySelector('.os-bar time')!.insertAdjacentHTML('afterend', '<button type="button" data-sounds class="os-sounds"></button>');
  const mute = desk.querySelector<HTMLButtonElement>('[data-sounds]');
  const muteName = () => {
    mute!.textContent = sounds!.muted ? 'Effects off' : 'Effects on';
    mute!.title = sounds!.muted ? 'Turn the sound effects on' : 'Turn the sound effects off';
  };
  mute?.addEventListener('click', () => {
    sounds!.setMuted(!sounds!.muted);
    muteName();
    sounds!.wake();
    sounds!.play('open');
  });
  if (mute) muteName();
  // The music plays at one press, in the bar, apart from the sound effects.
  desk.querySelector('.os-bar time')!.after(musicControls());
  desk.addEventListener('pointerdown', () => fx?.wake(), true);
  desk.addEventListener('keydown', (e) => {
    fx?.wake();
    const typing = (e.target as Element).matches('.os-term input') && !e.ctrlKey && !e.metaKey && !e.repeat;
    if (typing && (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Enter')) fx?.play('key');
  }, true);
  const dock = desk.querySelector<HTMLElement>('.os-dock')!;
  const out = desk.querySelector<HTMLButtonElement>('[data-out]')!;

  const wins: Win[] = [];
  let top = 20;
  const sizes = new ResizeObserver((all) => all.forEach((e) => { const w = wins.find((w) => w.body === e.target); if (w) lay(w); }));

  const pathOf = (w: Win) => {
    try {
      const path = w.frame?.contentWindow?.location.pathname;
      return path && path !== 'blank' ? trim(path) : w.app;
    } catch {
      return w.app;
    }
  };
  const say = (text: string) => (desk.querySelector('[data-said]')!.textContent = text);
  const marks = () => dock.querySelectorAll<HTMLElement>('[data-app]').forEach((b) => {
    const w = wins.find((w) => pathOf(w) === b.dataset.app);
    b.toggleAttribute('data-on', !!w);
    b.setAttribute('aria-label', `${b.querySelector('span')!.textContent}${w ? (w.el.hidden ? ', minimised' : ', open') : ''}`);
  });
  const front = (from: Win[] = wins) => from.filter((w) => !w.el.hidden).sort((a, b) => +b.el.style.zIndex - +a.el.style.zIndex)[0];

  /** The app's button in the dock, or the dock itself for a page that has none. */
  const iconOf = (w: Win) => dock.querySelector<HTMLElement>(`[data-app="${pathOf(w)}"]`) ?? dock.querySelector<HTMLElement>(`[data-app="${w.app}"]`) ?? dock;

  function raise(w: Win) {
    const restored = w.el.hidden;
    // A window still on its way down turns back from where it is. Otherwise it comes out of the dock.
    const from = !restored ? null : w.el.dataset.going === '' ? seen(w.el) : { box: iconOf(w).getBoundingClientRect(), opacity: 0 };
    w.el.hidden = false;
    if (from) glide(w.el, from);
    if (+w.el.style.zIndex !== top) w.el.style.zIndex = `${++top}`;
    wins.forEach((other) => other.el.toggleAttribute('data-front', other === w));
    if (restored) {
      marks();
      fx?.play('open');
    }
  }

  function close(w: Win) {
    say(`${w.el.getAttribute('aria-label')} closed.`);
    fx?.play('close');
    sizes.unobserve(w.body);
    wins.splice(wins.indexOf(w), 1);
    w.el.dataset.gone = '';
    setTimeout(() => w.el.remove(), still.matches ? 0 : 180);
    const next = front();
    if (next) raise(next);
    // Focus goes to the window now in front, or back to the app's button.
    (next?.el ?? dock.querySelector<HTMLElement>(`[data-app="${w.app}"]`))?.focus({ preventScroll: true });
    marks();
  }

  /** Opens an app, or brings its window to the front. `first` is the page being switched from. */
  function open(app: string, first = false): Win {
    const found = wins.find((w) => pathOf(w) === app);
    if (found) {
      raise(found);
      return found;
    }
    const el = document.createElement('section');
    el.className = 'os-window';
    el.tabIndex = -1;
    el.innerHTML = `
      <header class="os-title">
        <span></span>
        <div><button type="button" data-do="move" aria-expanded="false" title="Move or resize">✥</button><button type="button" data-do="hide" title="Minimise">–</button><button type="button" data-do="max" aria-pressed="false" title="Maximise">□</button><button type="button" data-do="close" title="Close">×</button></div>
      </header>
      <div class="os-move" role="group" hidden>${moves.map(([step, text]) => `<button type="button" data-move="${step}">${text}</button>`).join('')}</div>
      <div class="os-body"></div>
      <i class="os-grip" aria-hidden="true"></i>`;
    const w: Win = { app, el, body: el.querySelector('.os-body')!, exact: first };
    const title = el.querySelector('header span')!;
    const name = (text: string) => {
      title.textContent = text;
      el.setAttribute('aria-label', text);
      // Each control says which window it works on.
      el.querySelectorAll<HTMLElement>('[data-do]').forEach((b) => b.setAttribute('aria-label', `${b.title}: ${text}`));
      el.querySelector('.os-move')!.setAttribute('aria-label', `Move or resize ${text}. Arrow keys move, Shift and arrow keys resize.`);
      if (w.frame) w.frame.title = text;
    };

    const [width, height] = app === 'term' ? [620, 380] : app === 'bio' ? [660, 640] : [880, 620];
    const margin = Math.max(40, innerWidth * 0.09);
    const step = (wins.length % 6) * 30;
    const box = first
      ? { left: margin, top: 64, width: innerWidth - 2 * margin, height: innerHeight - 176 }
      : { width: Math.min(width, innerWidth - 80), height: Math.min(height, innerHeight - 260), left: 0, top: 68 + step };
    if (!first) box.left = Math.max(20, (innerWidth - box.width) / 2 - 90 + step);
    for (const [key, value] of Object.entries(box)) el.style.setProperty(key, `${value}px`);
    if (!first) el.dataset.new = '';

    wins.push(w);
    desk.insertBefore(el, dock);
    fx?.play('open');
    if (app === 'bio') { name('About Brian'); bio(w.body, () => open('/about')); }
    else if (app === 'term') { name('Terminal'); terminal(w.body, { open, close: () => close(w), exit: () => back(), theme: (theme) => setTheme(theme, wins.map((w) => w.frame)) }); }
    else {
      const frame = (w.frame = document.createElement('iframe'));
      frame.title = 'Page';
      frame.dataset.osWindow = '';
      frame.addEventListener('load', () => {
        const inside = frame.contentDocument;
        if (!inside) return;
        hear(inside);
        const named = () => { name(inside.title); marks(); };
        inside.documentElement.style.scrollBehavior = 'auto';
        inside.addEventListener('astro:page-load', named);
        inside.addEventListener('pointerdown', () => raise(w), true);
        inside.addEventListener('keydown', (e) => e.key === 'Escape' && !e.defaultPrevented && back());
        named();
      });
      frame.src = address(app);
      w.body.append(frame);
    }
    sizes.observe(w.body);
    raise(w);
    marks();
    say(`${apps.find((a) => a[1] === app)?.[0] ?? 'Page'} window opened.`);
    return w;
  }

  const maximise = (w: Win) => {
    w.exact = false;
    const from = seen(w.el);
    const on = w.el.toggleAttribute('data-max');
    glide(w.el, from);
    w.el.querySelector('[data-do="max"]')!.setAttribute('aria-pressed', String(on));
    say(on ? 'Window maximised.' : 'Window back to its size.');
    fx?.play(on ? 'open' : 'close');
  };

  /** One step of moving or resizing, for the keyboard and for anyone who would rather not drag. */
  function nudge(w: Win, how: string) {
    if (w.el.hasAttribute('data-max')) maximise(w);
    settle(w.el);
    const size = how === 'bigger' || how === 'smaller';
    const [dx, dy] = { left: [-48, 0], right: [48, 0], up: [0, -48], down: [0, 48], bigger: [64, 48], smaller: [-64, -48] }[how]!;
    shift(w, dx, dy, size, w.el.getBoundingClientRect());
    const to = w.el.getBoundingClientRect();
    say(size ? `Window ${Math.round(to.width)} by ${Math.round(to.height)}.` : `Window ${Math.round(to.left)} from the left, ${Math.round(to.top)} from the top.`);
  }

  /** Moves a window, or changes its size, keeping its title bar within reach. */
  function shift(w: Win, dx: number, dy: number, size: boolean, from: DOMRect) {
    const s = w.el.style;
    if (size) {
      w.exact = false;
      s.width = `${Math.max(360, from.width + dx)}px`;
      s.height = `${Math.max(220, from.height + dy)}px`;
    } else {
      s.left = `${Math.min(innerWidth - 80, Math.max(80 - from.width, from.left + dx))}px`;
      s.top = `${Math.min(innerHeight - 60, Math.max(40, from.top + dy))}px`;
    }
  }

  const windowAt = (target: EventTarget | null) => wins.find((w) => w.el.contains(target as Node));
  desk.addEventListener('pointerdown', (down) => {
    const w = windowAt(down.target);
    if (!w) return;
    raise(w);
    const target = down.target as HTMLElement;
    const size = target.classList.contains('os-grip');
    if (down.button || w.el.hasAttribute('data-max') || target.closest('button') || (!size && !target.closest('.os-title'))) return;
    down.preventDefault();
    settle(w.el);
    const from = w.el.getBoundingClientRect();
    const move = (e: PointerEvent) => shift(w, e.clientX - down.clientX, e.clientY - down.clientY, size, from);
    const drop = () => {
      delete desk.dataset.drag;
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', drop);
      removeEventListener('pointercancel', drop);
    };
    desk.dataset.drag = '';
    addEventListener('pointermove', move);
    addEventListener('pointerup', drop);
    addEventListener('pointercancel', drop);
  });
  const movePanel = (w: Win, show: boolean) => {
    const panel = w.el.querySelector<HTMLElement>('.os-move')!;
    const toggle = w.el.querySelector<HTMLElement>('[data-do="move"]')!;
    panel.hidden = !show;
    toggle.setAttribute('aria-expanded', String(show));
    (show ? panel.querySelector('button')! : toggle).focus();
  };
  desk.addEventListener('keydown', (e) => {
    const w = windowAt(e.target);
    if (!w || !(e.target as Element).closest('.os-move, [data-do="move"]')) return;
    const arrow = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key];
    if (arrow) {
      e.preventDefault();
      nudge(w, !e.shiftKey ? arrow : arrow === 'left' || arrow === 'up' ? 'smaller' : 'bigger');
    } else if (e.key === 'Escape' && !w.el.querySelector<HTMLElement>('.os-move')!.hidden) {
      // Escape closes this panel, not the desktop.
      e.stopPropagation();
      movePanel(w, false);
    }
  });
  desk.addEventListener('dblclick', (e) => {
    const w = windowAt(e.target);
    const target = e.target as Element;
    if (w && target.closest('.os-title') && !target.closest('button')) maximise(w);
  });
  desk.addEventListener('click', (e) => {
    const target = e.target as Element;
    const app = target.closest<HTMLElement>('[data-app]')?.dataset.app;
    if (app) {
      const w = open(app);
      (w.el.querySelector<HTMLElement>('input') ?? w.el).focus({ preventScroll: true });
      return;
    }
    const w = windowAt(target);
    const step = target.closest<HTMLElement>('[data-move]')?.dataset.move;
    if (w && step) return step === 'done' ? movePanel(w, false) : nudge(w, step);
    const action = target.closest<HTMLElement>('[data-do]')?.dataset.do;
    if (!w || !action) return;
    if (action === 'close') close(w);
    else if (action === 'max') maximise(w);
    else if (action === 'move') movePanel(w, !!w.el.querySelector<HTMLElement>('.os-move')!.hidden);
    else {
      const from = seen(w.el);
      // Without this, the opening movement would play again when the window comes back.
      delete w.el.dataset.new;
      w.el.hidden = true;
      shrink(w.el, from, iconOf(w));
      marks();
      say(`${w.el.getAttribute('aria-label')} minimised.`);
      fx?.play('close');
      dock.querySelector<HTMLElement>(`[data-app="${w.app}"]`)?.focus();
    }
  });
  out.addEventListener('click', () => back());

  // The first window is laid out and filled out of sight, so the page is there when it arrives.
  document.body.append(desk);
  import('./os-pad').then((m) => m.pad(desk)).catch(() => {});
  const scrolled = scrollY;
  const first = open(here(), true);
  await new Promise<void>((done) => first.frame!.addEventListener('load', () => done(), { once: true }));
  first.frame!.contentWindow!.scrollTo(0, scrolled);
  await new Promise((done) => setTimeout(done, 250));

  const clock = () => (desk.querySelector('time')!.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  clock();
  const ticking = setInterval(clock, 15_000);
  delete button.dataset.busy;
  fx = sounds;
  fx?.play('in');
  const behind = () => [...document.body.children].filter((el) => el !== desk) as HTMLElement[];
  await switching('in', () => {
    delete desk.dataset.loading;
    measure(first.body);
    behind().forEach((other) => (other.inert = true));
    root.dataset.os = '';
  });
  out.focus({ preventScroll: true });

  const escape = (e: KeyboardEvent) => e.key === 'Escape' && back();
  const teardown = () => {
    removeEventListener('keydown', escape);
    removeEventListener('resize', keep);
    document.removeEventListener('astro:before-swap', teardown);
    clearInterval(ticking);
    sizes.disconnect();
    desk.remove();
    delete root.dataset.os;
    behind().forEach((other) => (other.inert = false));
    button.setAttribute('aria-checked', 'false');
    running = busy = false;
  };
  // Zooming or resizing must not leave a title bar off the screen.
  const keep = () => wins.forEach((w) => { settle(w.el); if (!w.el.hasAttribute('data-max')) shift(w, 0, 0, false, w.el.getBoundingClientRect()); });
  addEventListener('resize', keep);
  addEventListener('keydown', escape);
  // The browser's Back button can change the page underneath.
  document.addEventListener('astro:before-swap', teardown);

  async function back() {
    if (busy) return;
    busy = true;
    out.setAttribute('aria-checked', 'false');
    fx?.play('out');
    await new Promise((done) => setTimeout(done, still.matches ? 0 : 220));
    wins.forEach((w) => settle(w.el));
    // The page window in front is the one that grows back.
    const last = front(wins.filter((w) => w.frame));
    if (last) {
      last.el.removeAttribute('data-max');
      last.el.style.zIndex = `${++top}`;
      last.exact = true;
      lay(last);
    }
    const path = last ? pathOf(last) : here();
    if (path !== here()) {
      // Another page: its window fills the screen, then the browser goes there.
      if (!still.matches) {
        const box = last!.el.getBoundingClientRect();
        await last!.el.animate(
          { left: [`${box.left}px`, '0px'], top: [`${box.top}px`, '0px'], width: [`${box.width}px`, '100%'], height: [`${box.height}px`, '100%'] },
          { duration: 450, easing: 'cubic-bezier(0.65, 0, 0.25, 1)', fill: 'forwards' },
        ).finished;
      }
      // With music on, the page changes without a reload, so it does not stop. The desktop goes with the old page.
      if (music.on) navigate(address(path));
      else location.assign(address(path));
      return;
    }
    if (last) {
      // The page behind goes to where the window is, so it grows back into the same place.
      scrollTo({ top: last.frame!.contentWindow!.scrollY, behavior: 'instant' });
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      measure(last.body);
      last.body.dataset.osLeaving = '';
    }
    await switching('out', teardown);
    button.focus({ preventScroll: true });
  }
  busy = false;
}
