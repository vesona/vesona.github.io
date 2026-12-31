// What the desktop (os.ts) and the phone (os-phone.ts) share.
import './os-shared.css';

export const root = document.documentElement;
export const still = window.matchMedia('(prefers-reduced-motion: reduce)');
export const trim = (path: string) => path.replace(/\/$/, '') || '/';
export const here = () => trim(location.pathname);
/** The address a page is served at, with its final slash. Without it the server answers with a redirect. */
export const address = (path: string) => path.replace(/^([^?#]*[^/?#])(?=$|[?#])/, '$1/');

/** Runs a change as an animated switch, or at once where the browser can't animate it or motion is turned off. */
export async function switching(way: 'in' | 'out', change: () => void) {
  document.dispatchEvent(new Event('os-switching'));
  if (!document.startViewTransition || still.matches) return change();
  root.dataset.osGoing = way;
  try {
    await document.startViewTransition(change).finished;
  } finally {
    delete root.dataset.osGoing;
  }
}

export function setTheme(theme: 'light' | 'dark', frames: (HTMLIFrameElement | undefined)[]) {
  try { localStorage.setItem('vesona-theme', theme); } catch {}
  [document, ...frames.map((f) => f?.contentDocument)].forEach((d) => d?.documentElement.setAttribute('data-theme', theme));
}
