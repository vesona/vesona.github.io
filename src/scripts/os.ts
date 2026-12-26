// The site as a desktop. The page shrinks into a window while the desktop builds up around it, and grows back on
// the way out. A window holds the real page in a frame, so there is nothing to write twice.
import './os.css';

// name, address, tile colour, drawing (24x24, stroked)
const apps: [string, string, string, string][] = [
  ['Home', '/', '#2a6049', '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'],
  ['Veyra Labs', '/veyra-labs', '#2d63b5', '<path d="M4 5h16v14H4z"/><path d="M7 10l3 2-3 2M12 15h5"/>'],
  ['Vyko Lang', '/vyko-lang', '#7a5599', '<path d="M9 5c-3 0 0 7-4 7 4 0 1 7 4 7M15 5c3 0 0 7 4 7-4 0-1 7-4 7"/>'],
  ['Viamere', '/projects/viamere', '#1f7f92', '<path d="M3 8c3-3 6 3 9 0s6 3 9 0M3 13c3-3 6 3 9 0s6 3 9 0M3 18c3-3 6 3 9 0s6 3 9 0"/>'],
  ['Projects', '/projects', '#8a6420', '<path d="M3 6h7l2 2h9v11H3z"/>'],
  ['About', '/about', '#4c5668', '<circle cx="12" cy="8" r="4"/><path d="M5 20c1-5 13-5 14 0"/>'],
];

const root = document.documentElement;
const still = window.matchMedia('(prefers-reduced-motion: reduce)');
let desktop: HTMLElement | null = null;
let busy = false;
let back: () => void = () => {};

const here = () => location.pathname.replace(/\/$/, '') || '/';
const behind = () => [...document.body.children].filter((el) => el !== desktop) as HTMLElement[];

/** Runs a change as an animated switch, or at once where the browser can't animate it or motion is turned off. */
async function switching(way: 'in' | 'out', change: () => void) {
  if (!document.startViewTransition || still.matches) return change();
  root.dataset.osGoing = way;
  try {
    await document.startViewTransition(change).finished;
  } finally {
    delete root.dataset.osGoing;
  }
}

/**
 * The page is laid out as wide as the screen and scaled to fit its window, so it is the same picture inside as out.
 * The numbers it takes are also where the animation starts or ends. The site's header is left out: a window has none.
 */
function fit(body: HTMLElement) {
  const box = body.getBoundingClientRect();
  const scale = box.width / root.clientWidth;
  const header = document.querySelector<HTMLElement>('body > header')?.offsetHeight ?? 0;
  const set = (name: string, value: string) => root.style.setProperty(name, value);
  set('--os-width', `${root.clientWidth}px`);
  set('--os-height', `${box.height / scale}px`);
  set('--os-scale', `${scale}`);
  set('--os-grow', `${1 / scale}`);
  set('--os-x', `${box.left}px`);
  set('--os-y', `${box.top}px`);
  set('--os-head', `${header}px`);
  set('--os-crop', `${Math.max(0, innerHeight - header - box.height / scale)}px`);
}

export async function openDesktop(button: HTMLButtonElement) {
  if (busy || desktop) return;
  busy = true;
  button.setAttribute('aria-checked', 'true');
  button.dataset.busy = '';

  const el = document.createElement('div');
  el.className = 'os';
  el.dataset.loading = '';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'The site as a desktop');
  el.innerHTML = `
    <svg class="os-wall" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d="M0 520C260 450 470 590 800 540S1350 420 1600 500V900H0z"/>
      <path d="M0 640C300 580 560 700 900 650S1380 570 1600 640V900H0z"/>
      <path d="M0 760C360 700 640 820 1000 770S1420 720 1600 760V900H0z"/>
    </svg>
    <div class="os-bar">
      <b>vylera</b><time></time>
      <button type="button" role="switch" aria-checked="true" data-out class="os-switch"><span class="os-track" aria-hidden="true"><span class="os-knob"><i></i><i></i></span></span><span>Desktop</span></button>
    </div>
    <div class="os-window">
      <div class="os-title"><span></span></div>
      <div class="os-body"><iframe data-os-window title="Page"></iframe></div>
    </div>
    <nav class="os-dock" aria-label="Pages">${apps.map(([name, href, color, draw], i) =>
      `<button type="button" data-href="${href}" style="--c:${color};--i:${i}"><svg viewBox="0 0 24 24" aria-hidden="true">${draw}</svg><span>${name}</span></button>`).join('')}</nav>`;

  const frame = el.querySelector('iframe')!;
  const body = el.querySelector<HTMLElement>('.os-body')!;
  const title = el.querySelector('.os-title span')!;
  const at = () => frame.contentWindow!.location.pathname.replace(/\/$/, '') || '/';
  const named = () => {
    title.textContent = frame.contentDocument!.title;
    el.querySelectorAll<HTMLElement>('[data-href]').forEach((b) => b.toggleAttribute('data-on', b.dataset.href === at()));
  };

  // The window is laid out and filled out of sight first, so the page is there when it arrives.
  desktop = el;
  document.body.append(el);
  fit(body);
  const scrolled = scrollY;
  await new Promise<void>((done) => {
    frame.addEventListener('load', () => done(), { once: true });
    frame.src = location.pathname;
  });
  const inside = frame.contentDocument!;
  inside.documentElement.style.scrollBehavior = 'auto';
  frame.contentWindow!.scrollTo(0, scrolled);
  inside.addEventListener('astro:page-load', named);
  inside.addEventListener('keydown', (e) => e.key === 'Escape' && !e.defaultPrevented && back());
  named();
  await new Promise((done) => setTimeout(done, 250));

  const time = el.querySelector('time')!;
  time.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  delete button.dataset.busy;
  await switching('in', () => {
    delete el.dataset.loading;
    behind().forEach((other) => (other.inert = true));
    root.dataset.os = '';
  });

  const out = el.querySelector<HTMLButtonElement>('[data-out]')!;
  out.focus({ preventScroll: true });
  const resize = () => fit(body);
  addEventListener('resize', resize);
  const escape = (e: KeyboardEvent) => e.key === 'Escape' && back();
  back = async () => {
    if (busy) return;
    busy = true;
    const path = at();
    out.setAttribute('aria-checked', 'false');
    await new Promise((done) => setTimeout(done, still.matches ? 0 : 200));
    fit(body);
    // The page behind goes to where the window is, so it grows back into the same place.
    if (path === here()) scrollTo({ top: frame.contentWindow!.scrollY, behavior: 'instant' });
    await switching('out', () => {
      el.remove();
      desktop = null;
      delete root.dataset.os;
      behind().forEach((other) => (other.inert = false));
      button.setAttribute('aria-checked', 'false');
    });
    removeEventListener('keydown', escape);
    removeEventListener('resize', resize);
    busy = false;
    button.focus({ preventScroll: true });
    // Another page was opened on the desktop: go there.
    if (path !== here()) location.assign(path);
  };

  out.addEventListener('click', () => back());
  addEventListener('keydown', escape);
  el.querySelector('.os-dock')!.addEventListener('click', (e) => {
    const href = (e.target as Element).closest<HTMLElement>('[data-href]')?.dataset.href;
    if (href && href !== at()) frame.contentWindow!.location.assign(href);
  });
  busy = false;
}
