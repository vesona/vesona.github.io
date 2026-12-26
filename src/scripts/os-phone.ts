// The site as a phone, for narrow screens. The home screen lists the projects as apps; each opens full screen and
// holds the real page in a frame. The phone's back gesture closes an app, and then the phone.
import './os-phone.css';
import { bio, terminal } from './os-apps';
import { here, root, setTheme, still, switching, trim } from './os-shared';

// name, what it opens, plate colour, drawing (24x24, stroked)
const apps: [string, string, string, string][] = [
  ['Veyra Labs', '/veyra-labs', '#2d63b5', '<path d="M4 5h16v14H4z"/><path d="M7 10l3 2-3 2M12 15h5"/>'],
  ['Vyko Lang', '/vyko-lang', '#7a5599', '<path d="M9 5c-3 0 0 7-4 7 4 0 1 7 4 7M15 5c3 0 0 7 4 7-4 0-1 7-4 7"/>'],
  ['Viamere', '/projects/viamere', '#1f7f92', '<path d="M3 8c3-3 6 3 9 0s6 3 9 0M3 13c3-3 6 3 9 0s6 3 9 0M3 18c3-3 6 3 9 0s6 3 9 0"/>'],
  ['Veyra', '/veyra', '#8a4b3a', '<path d="M3 7h18M3 12h18M3 17h18M8 5v4M14 10v4M11 15v4"/>'],
  ['Vyko SDK', '/vyko-sdk', '#5a6b2c', '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>'],
  ['SentinelFIM', '/sentinelfim', '#9a5a1c', '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'],
  ['outline', '/outline', '#3f5a7a', '<path d="M5 6h14M8 11h11M8 16h11M5 11v5"/>'],
  ['About Brian', 'bio', '#4c5668', '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'],
  ['All projects', '/projects', '#8a6420', '<path d="M3 6h7l2 2h9v11H3z"/>'],
  ['Front page', '/', '#2a6049', '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'],
  ['Terminal', 'term', '#232a36', '<path d="M5 8l4 4-4 4M12 17h7"/>'],
];

type Open = { app: string; el: HTMLElement; frame?: HTMLIFrameElement; from: HTMLElement; pages: string[] };

let running = false;

export async function openPhone(button: HTMLElement) {
  if (running) return;
  running = true;
  const switches = () => document.querySelectorAll('[data-os-switch]');
  switches().forEach((s) => s.setAttribute('aria-checked', 'true'));

  const phone = document.createElement('div');
  phone.className = 'vy-phone';
  phone.setAttribute('role', 'dialog');
  phone.setAttribute('aria-modal', 'true');
  phone.setAttribute('aria-label', 'The site as a phone');
  phone.innerHTML = `
    <p class="os-unseen" role="status" data-said></p>
    <div class="vy-status"><b>vylera</b><time></time></div>
    <div class="vy-screen">
      <main class="vy-home" data-lenis-prevent>
        <h2>Brian Ashman’s projects</h2>
        <ul>${apps.map(([name, app, color, draw], i) =>
          `<li style="--i:${i}"><button type="button" data-app="${app}" style="--c:${color}"><svg viewBox="0 0 24 24" aria-hidden="true">${draw}</svg><span>${name}</span></button></li>`).join('')}</ul>
      </main>
    </div>
    <nav class="vy-rail" aria-label="Phone">
      <button type="button" data-home aria-current="page">Home</button>
      <button type="button" data-out>Normal site</button>
    </nav>`;
  const screen = phone.querySelector<HTMLElement>('.vy-screen')!;
  const home = phone.querySelector<HTMLElement>('.vy-home')!;
  const homeButton = phone.querySelector<HTMLElement>('[data-home]')!;
  const say = (text: string) => (phone.querySelector('[data-said]')!.textContent = text);
  const tile = (app: string) => phone.querySelector<HTMLElement>(`[data-app="${app}"]`);
  const nameOf = (app: string) => apps.find((a) => a[1] === app)![0];

  let open: Open | undefined;
  const pathIn = (o: Open) => {
    const path = o.frame?.contentWindow?.location.pathname;
    return path && path !== 'blank' ? trim(path) : o.app;
  };

  /** Where an element sits, as a clip of the whole screen. */
  const clipOf = (el: Element, within: Element) => {
    const a = el.getBoundingClientRect(), b = within.getBoundingClientRect();
    return `inset(${a.top - b.top}px ${b.right - a.right}px ${b.bottom - a.bottom}px ${a.left - b.left}px round 10px)`;
  };
  const grow = (el: HTMLElement, from: Element, back = false) => still.matches ? Promise.resolve() :
    el.animate({ clipPath: [clipOf(from, screen), 'inset(0px 0px 0px 0px round 0px)'], opacity: [0.4, 1] },
      { duration: 340, easing: 'cubic-bezier(0.3, 0.8, 0.2, 1)', direction: back ? 'reverse' : 'normal', fill: 'both' }).finished.then((a) => { if (!back) a.cancel(); });

  function show(app: string) {
    if (open) return;
    const el = document.createElement('section');
    el.className = 'vy-app';
    el.tabIndex = -1;
    el.setAttribute('aria-label', nameOf(app));
    const o: Open = (open = { app, el, from: tile(app)!, pages: [app] });
    screen.append(el);
    if (app === 'bio') bio(el, () => framed(o, '/about'));
    else if (app === 'term') terminal(el, { open: (next) => swap(next), close: () => goHome(), exit: () => leave(), theme: (theme) => setTheme(theme, [open?.frame]) });
    else framed(o, app);
    home.inert = true;
    homeButton.removeAttribute('aria-current');
    grow(el, o.from);
    el.focus({ preventScroll: true });
    say(`${nameOf(app)} opened.`);
  }
  /** Fills an app with a page of the site. */
  function framed(o: Open, src: string) {
    const frame = (o.frame = document.createElement('iframe'));
    frame.title = nameOf(o.app);
    frame.dataset.osWindow = '';
    frame.addEventListener('load', () => {
      const inside = frame.contentDocument;
      if (!inside) return;
      const named = () => (frame.title = inside.title);
      inside.addEventListener('astro:page-load', named);
      inside.addEventListener('click', (e) => follow(o, e), true);
      inside.addEventListener('keydown', (e) => e.key === 'Escape' && !e.defaultPrevented && goHome());
      named();
    });
    frame.src = src;
    o.el.replaceChildren(frame);
  }

  /**
   * A link to another page of the site, followed inside an app. The phone keeps the list of pages itself, one history
   * entry for each, so that back and Home always know how far there is to go.
   */
  function follow(o: Open, e: MouseEvent) {
    const link = (e.target as Element).closest?.('a[href]') as HTMLAnchorElement | null;
    if (!link || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || link.target || link.hasAttribute('download')) return;
    const to = new URL(link.href);
    if (to.origin !== location.origin) return;
    e.preventDefault();
    const at = o.frame!.contentWindow!.location;
    // A place on the same page is only scrolled to.
    if (to.pathname === at.pathname && to.hash) return o.frame!.contentDocument!.getElementById(to.hash.slice(1))?.scrollIntoView();
    history.pushState(null, '');
    o.pages.push(to.pathname + to.hash);
    at.replace(to.href);
  }

  /** Takes the open app off the screen, back into its plate. */
  function dismiss() {
    if (!open) return;
    const { el, from, app } = open;
    open = undefined;
    home.inert = false;
    homeButton.setAttribute('aria-current', 'page');
    el.inert = true;
    grow(el, from, true).then(() => el.remove());
    from.focus({ preventScroll: true });
    say(`${nameOf(app)} closed.`);
  }

  // History: one entry for the phone, one for an open app and one for each page followed in it, so the back gesture
  // steps out in that order. None of them carries state, the one the phone was opened on included: that is how the
  // site's router knows to leave them alone. It gets its state back on the way out.
  let saved: unknown;
  let homing = false;
  let leaving = false;
  const openApp = (app: string) => {
    history.pushState(null, '');
    show(app);
  };
  /** Another app from inside one, as the terminal does: it takes the same place in the history. */
  const swap = (app: string) => {
    if (!apps.some((a) => a[1] === app)) app = app === '/about' ? 'bio' : '/projects';
    dismiss();
    show(app);
  };
  const goHome = () => {
    if (!open) return;
    homing = true;
    history.go(-open.pages.length);
  };
  const leave = () => {
    leaving = true;
    history.go(-1 - (open?.pages.length ?? 0));
  };

  async function close() {
    removeEventListener('popstate', back);
    removeEventListener('keydown', escape);
    document.removeEventListener('astro:before-swap', teardown);
    history.replaceState(saved, '');
    // Leaving from an open app goes to the page it shows. From the home screen, back to where the phone was opened.
    const to = open?.frame ? pathIn(open) : here();
    if (to !== here()) return location.assign(to);
    switches().forEach((s) => s.setAttribute('aria-checked', 'false'));
    aim(tile(here()) ?? tile('bio')!);
    await switching('out', () => {
      teardown();
    });
    delete root.dataset.osPhone;
    button.focus({ preventScroll: true });
  }
  function teardown() {
    clearInterval(ticking);
    phone.remove();
    delete root.dataset.os;
    behind().forEach((el) => (el.inert = false));
    switches().forEach((s) => s.setAttribute('aria-checked', 'false'));
    running = false;
  }
  // From an app, back goes home. From home, it leaves the phone.
  const back = () => {
    if (leaving || !open) return void close();
    if (homing || open.pages.length === 1) {
      homing = false;
      dismiss();
    } else {
      open.pages.pop();
      open.frame?.contentWindow?.location.replace(open.pages.at(-1)!);
    }
  };
  const escape = (e: KeyboardEvent) => e.key === 'Escape' && (open ? goHome() : leave());

  /** The switch animation starts or ends at a plate. */
  function aim(plate: HTMLElement) {
    const box = plate.getBoundingClientRect();
    const set = (name: string, value: string) => root.style.setProperty(name, value);
    set('--vy-x', `${box.left}px`);
    set('--vy-y', `${box.top}px`);
    set('--vy-scale', `${box.width / root.clientWidth}`);
    set('--vy-crop', `${Math.max(0, innerHeight - box.height * (root.clientWidth / box.width))}px`);
    set('--vy-right', `${root.clientWidth - box.right}px`);
    set('--vy-bottom', `${Math.max(0, innerHeight - box.bottom)}px`);
  }

  phone.addEventListener('click', (e) => {
    const target = e.target as Element;
    const app = target.closest<HTMLElement>('[data-app]')?.dataset.app;
    if (app) openApp(app);
    else if (target.closest('[data-home]')) goHome();
    else if (target.closest('[data-out]')) leave();
  });

  const clock = () => (phone.querySelector('time')!.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  const ticking = setInterval(clock, 15_000);
  const behind = () => [...document.body.children].filter((el) => el !== phone) as HTMLElement[];

  phone.style.visibility = 'hidden';
  document.body.append(phone);
  clock();
  await switching('in', () => {
    phone.style.visibility = '';
    aim(tile(here()) ?? tile('bio')!);
    behind().forEach((el) => (el.inert = true));
    root.dataset.os = '';
    root.dataset.osPhone = '';
  });
  saved = history.state;
  history.replaceState(null, '');
  history.pushState(null, '');
  addEventListener('popstate', back);
  addEventListener('keydown', escape);
  document.addEventListener('astro:before-swap', teardown);
  home.querySelector<HTMLElement>('button')!.focus({ preventScroll: true });
  say('The site as a phone. Choose an app, or Normal site to go back.');
}
