// The site as a phone, for narrow screens: a lock screen, a home screen of apps with a dock, a home gesture and the
// recent apps. The phone's back gesture steps out of a page, then the app, then the phone.
import { navigate } from 'astro:transitions/client';
import './os-phone.css';
import { terminal } from './os-apps';
import { contact, project, projects } from './os-phone-apps';
import { hear, music, musicControls } from './os-music';
import { address, here, root, setTheme, still, switching, trim } from './os-shared';

type App = { name: string; id: string; colour: string; art: string; dock?: boolean };

// id is the page an app stands for, or a word for the ones that stand for none. art is 24x24, stroked.
const apps: App[] = [
  { name: 'Veyra Labs', id: '/veyra-labs', colour: '#3b7ae0', art: '<path d="M4 5h16v14H4z"/><path d="M7 10l3 2-3 2M12 15h5"/>' },
  { name: 'Vyko Lang', id: '/vyko-lang', colour: '#9a63c4', art: '<path d="M9 5c-3 0 0 7-4 7 4 0 1 7 4 7M15 5c3 0 0 7 4 7-4 0-1 7-4 7"/>' },
  { name: 'Viamere', id: '/projects/viamere', colour: '#1f9bb0', art: '<path d="M3 8c3-3 6 3 9 0s6 3 9 0M3 13c3-3 6 3 9 0s6 3 9 0M3 18c3-3 6 3 9 0s6 3 9 0"/>' },
  { name: 'Veyra', id: '/veyra', colour: '#b5624a', art: '<path d="M3 7h18M3 12h18M3 17h18M8 5v4M14 10v4M11 15v4"/>' },
  { name: 'Vyko SDK', id: '/vyko-sdk', colour: '#748a34', art: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>' },
  { name: 'SentinelFIM', id: '/sentinelfim', colour: '#c27520', art: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>' },
  { name: 'outline', id: '/outline', colour: '#4f739c', art: '<path d="M5 6h14M8 11h11M8 16h11M5 11v5"/>' },
  { name: 'Projects', id: '/projects', colour: '#a87c28', art: '<path d="M3 6h7l2 2h9v11H3z"/>', dock: true },
  { name: 'About Brian', id: 'bio', colour: '#66738c', art: '<circle cx="12" cy="8.500" r="3.500"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/>', dock: true },
  { name: 'Terminal', id: 'term', colour: '#2b3342', art: '<path d="M5 8l4 4-4 4M12 17h7"/>', dock: true },
  { name: 'Web', id: 'web', colour: '#2f7a58', art: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', dock: true },
];
const exitArt = '<path d="M10 5H5v14h5M15 8l4 4-4 4M9 12h10"/>';
const draw = (art: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${art}</svg>`;
const icon = (a: App, i: number) =>
  `<li style="--i:${i}"><button type="button" class="vy-icon" data-app="${a.id}" style="--c:${a.colour}"><i>${draw(a.art)}</i><span>${a.name}</span></button></li>`;

type Open = { app: App; el: HTMLElement; pages: string[] };

let running = false;

export async function openPhone(button: HTMLElement) {
  if (running) return;
  running = true;
  // Opened from the site's menu: the menu closes, and its button gets the focus back afterwards.
  const menu = button.closest('#mobile-nav') && document.getElementById('mobile-menu-toggle');
  if (menu) {
    menu.click();
    button = menu;
    scrollTo({ top: Math.max(0, scrollY), behavior: 'instant' });
  }
  const switches = () => document.querySelectorAll('[data-os-switch]');
  switches().forEach((s) => s.setAttribute('aria-checked', 'true'));

  const phone = document.createElement('div');
  phone.className = 'vy-phone';
  phone.dataset.locked = '';
  phone.setAttribute('role', 'dialog');
  phone.setAttribute('aria-modal', 'true');
  phone.setAttribute('aria-label', 'The site as a phone');
  phone.innerHTML = `
    <svg class="vy-wall" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <circle cx="292" cy="385" r="54"/>
      <path d="M0 470C90 400 170 520 260 455S370 400 400 420V800H0z"/>
      <path d="M0 560C80 500 190 620 280 560S370 530 400 545V800H0z"/>
      <path d="M0 660C110 610 180 720 290 665S380 650 400 660V800H0z"/>
    </svg>
    <p class="os-unseen" role="status" data-said></p>
    <div class="vy-status"><time></time><span aria-hidden="true">
      <svg viewBox="0 0 18 12"><path d="M1 11V8M6 11V6M11 11V4M16 11V1"/></svg>
      <svg viewBox="0 0 16 12"><path d="M1 4c4-3.500 10-3.500 14 0M3.500 7c2.500-2 6.500-2 9 0M8 10.500v.01"/></svg>
      <svg viewBox="0 0 26 12"><rect x="1" y="1" width="21" height="10" rx="2.500"/><path d="M4 4v4M7 4v4M10 4v4M13 4v4M24.500 4.500v3"/></svg>
    </span></div>
    <div class="vy-screen">
      <main class="vy-home" data-lenis-prevent>
        <h2 class="os-unseen">Home screen</h2>
        <button type="button" class="vy-widget" data-app="bio"><b>Brian Ashman</b><span>Projects and bio</span></button>
        <ul class="vy-grid">${apps.filter((a) => !a.dock).map(icon).join('')}
          <li style="--i:7"><button type="button" class="vy-icon" data-out style="--c:#5b605a"><i>${draw(exitArt)}</i><span>Normal site</span></button></li></ul>
        <ul class="vy-dock">${apps.filter((a) => a.dock).map((a, i) => icon(a, i + 8)).join('')}</ul>
      </main>
      <div class="vy-recents" role="group" aria-label="Recent apps" hidden></div>
    </div>
    <nav class="vy-nav" aria-label="Phone">
      <button type="button" data-home aria-label="Home" title="Home. Swipe up and hold for recent apps."><i></i></button>
      <button type="button" data-recents aria-label="Recent apps" aria-expanded="false">${draw('<rect x="8" y="4" width="12" height="12" rx="2"/><path d="M4 8v10a2 2 0 002 2h10"/>')}</button>
    </nav>
    <div class="vy-lock">
      <p class="vy-big" aria-hidden="true"></p>
      <p class="vy-date"></p>
      <button type="button" data-unlock><i aria-hidden="true">${draw('<path d="M6 15l6-6 6 6"/>')}</i>Swipe up to open</button>
      <button type="button" data-out>Back to the normal site</button>
    </div>`;
  const $ = <T extends Element = HTMLElement>(q: string) => phone.querySelector<T & HTMLElement>(q)!;
  $('.vy-grid').after(musicControls());
  const screen = $('.vy-screen'), home = $('.vy-home'), lock = $('.vy-lock'), nav = $('.vy-nav');
  const cards = $('.vy-recents'), recentsButton = $('[data-recents]');
  const say = (text: string) => ($('[data-said]').textContent = text);
  const byId = (id: string) => apps.find((a) => a.id === id);
  const tile = (id: string) => phone.querySelector<HTMLElement>(`.vy-home .vy-icon[data-app="${id}"]`);

  // Apps stay as they were left, most recent first, until they are swiped away or a fourth takes their place.
  let recent: Open[] = [];
  let open: Open | undefined;
  let switcher = false;

  const frameOf = (o: Open) => o.el.querySelector('iframe');
  const pathIn = (o: Open) => {
    const path = frameOf(o)?.contentWindow?.location.pathname;
    return path && path !== 'blank' ? trim(path) : undefined;
  };

  /** Grows an app out of an icon, or shrinks it back into one. */
  function grow(el: HTMLElement, from: Element | null, back = false) {
    if (still.matches || !from) return Promise.resolve();
    const a = from.querySelector('i')!.getBoundingClientRect(), b = screen.getBoundingClientRect();
    const small = { transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})`, borderRadius: '90px', opacity: 0.2 };
    const full = { transform: 'translate(0, 0) scale(1, 1)', borderRadius: '0px', opacity: 1 };
    return el.animate(back ? [el.style.transform ? { ...full, transform: el.style.transform } : full, small] : [small, full],
      { duration: back ? 300 : 380, easing: 'cubic-bezier(0.3, 0.85, 0.25, 1)' }).finished;
  }

  /** A page of the site, over the app's own screen. */
  function framed(o: Open, src: string) {
    const frame = document.createElement('iframe');
    frame.title = o.app.name;
    frame.dataset.osWindow = '';
    frame.addEventListener('load', () => {
      const inside = frame.contentDocument;
      if (!inside) return;
      hear(inside);
      const named = () => (frame.title = inside.title);
      inside.addEventListener('astro:page-load', named);
      inside.addEventListener('click', (e) => follow(o, e), true);
      inside.addEventListener('keydown', (e) => e.key === 'Escape' && !e.defaultPrevented && goHome());
      named();
    });
    frame.src = address(src);
    o.el.querySelector('.vy-content')!.append(frame);
  }

  /** Builds an app the first time it is opened. */
  function build(app: App): Open {
    const el = document.createElement('div');
    el.className = 'vy-app';
    el.dataset.id = app.id;
    el.setAttribute('role', 'group');
    el.dataset.kind = app.id === 'term' ? 'term' : app.id === 'web' ? 'web' : 'native';
    el.tabIndex = -1;
    el.setAttribute('aria-label', app.name);
    el.innerHTML = `<header><button type="button" data-back>${draw('<path d="M15 5l-7 7 7 7"/>')}<span class="os-unseen">Back</span></button><b>${app.name}</b></header><div class="vy-content"></div>`;
    screen.insertBefore(el, cards);
    const o: Open = { app, el, pages: [app.id] };
    const content = el.querySelector<HTMLElement>('.vy-content')!;
    if (app.id === 'web') framed(o, '/');
    else if (app.id === 'bio') contact(content);
    else if (app.id === 'projects' || app.id === '/projects') projects(content, Object.fromEntries(apps.map((a) => [a.name, a.id])));
    else if (app.id === 'term') {
      terminal(content, { open: (next) => swap(next), close: () => goHome(), exit: () => leave(), theme: (theme) => setTheme(theme, recent.map((r) => frameOf(r) ?? undefined)) });
    } else project(content, app.name, app.id);
    return o;
  }

  /** Puts an app on the screen. The caller has already made one history entry for it. */
  function show(id: string) {
    const app = byId(id)!;
    const o = recent.find((r) => r.app === app) ?? build(app);
    recent = [o, ...recent.filter((r) => r !== o)];
    recent.splice(3).forEach((old) => old.el.remove());
    open = o;
    // An app left a few pages deep needs those steps back again.
    o.pages.slice(1).forEach(() => history.pushState(null, ''));
    o.el.hidden = false;
    o.el.inert = false;
    o.el.style.transform = '';
    home.inert = true;
    phone.dataset.app = o.el.dataset.kind;
    grow(o.el, tile(id));
    o.el.focus({ preventScroll: true });
    say(`${app.name} opened.`);
  }

  /** Takes the open app off the screen, back into its icon. */
  function dismiss() {
    if (!open) return;
    const { el, app } = open;
    open = undefined;
    home.inert = false;
    delete phone.dataset.app;
    el.inert = true;
    const from = tile(app.id);
    grow(el, from, true).then(() => { if (open?.el !== el) el.hidden = true; });
    from?.focus({ preventScroll: true });
    say(`${app.name} closed.`);
  }

  function showRecents() {
    switcher = true;
    home.inert = true;
    recentsButton.setAttribute('aria-expanded', 'true');
    cards.replaceChildren(...recent.map((o) => {
      const item = document.createElement('div');
      item.className = 'vy-thumb';
      item.style.setProperty('--c', o.app.colour);
      item.innerHTML = `<button type="button" data-resume="${o.app.id}"><span><i>${draw(o.app.art)}</i>${o.app.name}</span><em></em></button>
        <button type="button" data-drop="${o.app.id}" aria-label="Close ${o.app.name}">×</button>`;
      const shown = frameOf(o)?.contentDocument?.querySelector('h1') ?? o.el.querySelector('.vy-body h3, .vy-who h2, .os-term [role="log"] > div:last-child');
      item.querySelector('em')!.textContent = shown?.textContent ?? '';
      return item;
    }));
    if (!recent.length) cards.innerHTML = '<p>No recent apps.</p>';
    cards.hidden = false;
    (cards.querySelector<HTMLElement>('button') ?? recentsButton).focus({ preventScroll: true });
    say(`Recent apps, ${recent.length}.`);
  }
  function hideRecents() {
    switcher = false;
    cards.hidden = true;
    home.inert = false;
    recentsButton.setAttribute('aria-expanded', 'false');
  }

  // History: one entry for the phone, one for an open app or the recent apps, and one for each page followed in an app,
  // so the back gesture steps out in that order. None of them carries state, the one the phone was opened on included:
  // that is how the site's router knows to leave them alone. It gets its state back on the way out.
  let saved: unknown;
  let homing = false;
  let wantRecents = false;
  let leaving = false;
  let wantApp = '';
  const openApp = (id: string) => {
    history.pushState(null, '');
    show(id);
  };
  /** Another app from inside one, as the terminal and the project list do: it takes the same place in the history. */
  const swap = (id: string) => {
    if (id === '/') id = 'web';
    else if (id === '/about') id = 'bio';
    if (!byId(id) || open?.app.id === id) return;
    dismiss();
    show(id);
  };
  const showPage = (path: string) => {
    if (!open) return;
    history.pushState(null, '');
    open.pages.push(path);
    framed(open, path);
    open.el.querySelector<HTMLElement>('[data-back]')!.focus({ preventScroll: true });
  };
  const goHome = () => {
    if (switcher) return history.back();
    if (!open) return;
    homing = true;
    history.go(-open.pages.length);
  };
  const toRecents = () => {
    if (switcher) return history.back();
    if (open) {
      wantRecents = true;
      return goHome();
    }
    history.pushState(null, '');
    showRecents();
  };
  const leave = () => {
    leaving = true;
    history.go(-1 - (open?.pages.length ?? (switcher ? 1 : 0)));
  };

  /** A link to another page of the site, followed inside an app. */
  function follow(o: Open, e: MouseEvent) {
    const link = (e.target as Element).closest?.('a[href]') as HTMLAnchorElement | null;
    if (!link || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || link.target || link.hasAttribute('download')) return;
    const to = new URL(link.href);
    if (to.origin !== location.origin) return;
    e.preventDefault();
    const at = frameOf(o)!.contentWindow!.location;
    // A place on the same page is only scrolled to.
    if (to.pathname === at.pathname && to.hash) return frameOf(o)!.contentDocument!.getElementById(to.hash.slice(1))?.scrollIntoView();
    history.pushState(null, '');
    o.pages.push(to.pathname + to.hash);
    at.replace(to.href);
  }

  async function close() {
    removeEventListener('popstate', back);
    removeEventListener('keydown', escape);
    document.removeEventListener('astro:before-swap', teardown);
    history.replaceState(saved, '');
    // Leaving from an open app goes to the page it shows. Otherwise, back to where the phone was opened.
    const to = (open && (pathIn(open) ?? (open.app.id.startsWith('/') ? open.app.id : open.app.id === 'bio' ? '/about' : undefined))) || here();
    if (to !== here()) {
      // With music on, the page changes without a reload, so it does not stop.
      if (!music.on) return location.assign(address(to));
      teardown();
      delete root.dataset.osPhone;
      return navigate(address(to));
    }
    switches().forEach((s) => s.setAttribute('aria-checked', 'false'));
    aim(tile(here()) ?? $('.vy-grid i').parentElement!);
    await switching('out', teardown);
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
  const back = () => {
    if (leaving) return void close();
    if (switcher) return hideRecents(), recentsButton.focus({ preventScroll: true });
    if (!open) return void close();
    if (homing || open.pages.length === 1) {
      homing = false;
      dismiss();
      if (wantApp) {
        const id = wantApp;
        wantApp = '';
        openApp(id);
      }
      if (wantRecents) {
        wantRecents = false;
        history.pushState(null, '');
        showRecents();
      }
    } else {
      open.pages.pop();
      // Back at the app's own screen, the page over it goes. The web app is a page all the way down.
      if (open.pages.length === 1 && open.app.id !== 'web') frameOf(open)!.remove();
      else frameOf(open)!.contentWindow!.location.replace(open.pages.length === 1 ? '/' : address(open.pages.at(-1)!));
    }
  };
  const escape = (e: KeyboardEvent) => e.key === 'Escape' && (open || switcher ? goHome() : leave());

  /** The switch animation starts or ends at something on the phone. */
  function aim(at: Element) {
    const box = at.getBoundingClientRect();
    const set = (name: string, value: string) => root.style.setProperty(name, value);
    set('--vy-x', `${box.left}px`);
    set('--vy-y', `${box.top}px`);
    set('--vy-scale', `${box.width / root.clientWidth}`);
    set('--vy-crop', `${Math.max(0, innerHeight - box.height * (root.clientWidth / box.width))}px`);
    set('--vy-right', `${root.clientWidth - box.right}px`);
    set('--vy-bottom', `${Math.max(0, innerHeight - box.bottom)}px`);
  }

  function unlock() {
    if (!('locked' in phone.dataset)) return;
    delete phone.dataset.locked;
    home.inert = nav.inert = false;
    lock.inert = true;
    const gone = () => lock.remove();
    if (still.matches) gone();
    else {
      lock.animate({ transform: [lock.style.transform || 'none', 'translateY(-100%)'], opacity: [1, 0.3] }, { duration: 320, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' }).finished.then(gone);
      phone.dataset.arriving = '';
      setTimeout(() => delete phone.dataset.arriving, 900);
    }
    tile('/veyra-labs')!.focus({ preventScroll: true });
    say('Home screen. Choose an app, or Normal site to go back.');
  }

  /** Follows a finger from a press until it lifts: how far up it went, and how long it was held. */
  function swipe(on: HTMLElement, move: (up: number) => void, end: (up: number, held: number) => void) {
    on.addEventListener('pointerdown', (down) => {
      if (down.button) return;
      let up = 0;
      let rest = performance.now();
      const follow = (e: PointerEvent) => {
        const next = Math.max(0, down.clientY - e.clientY);
        if (Math.abs(next - up) > 4) rest = performance.now();
        move((up = next));
      };
      const done = (e: PointerEvent) => {
        removeEventListener('pointermove', follow);
        removeEventListener('pointerup', done);
        removeEventListener('pointercancel', done);
        end(e.type === 'pointerup' ? up : 0, performance.now() - rest);
      };
      addEventListener('pointermove', follow);
      addEventListener('pointerup', done);
      addEventListener('pointercancel', done);
    });
  }
  swipe(lock, (up) => (lock.style.transform = `translateY(${-up}px)`), (up) => (up > 60 ? unlock() : (lock.style.transform = '')));
  // The home bar: up goes home, up and hold shows the recent apps. The app follows the finger.
  let swiped = false;
  swipe($('[data-home]'), (up) => {
    if (open) open.el.style.transform = up ? `translateY(${-up * 0.6}px) scale(${Math.max(0.6, 1 - up / 600)})` : '';
  }, (up, held) => {
    swiped = up > 24;
    if (!swiped) return void (open && (open.el.style.transform = ''));
    if (up > 70 && held > 300) toRecents();
    else goHome();
  });

  // A controller's shoulder buttons step through the open apps, in the order they were opened.
  phone.addEventListener('vy-cycle', (e) => {
    if ('locked' in phone.dataset) return;
    const ids = [...screen.querySelectorAll<HTMLElement>('.vy-app')].map((el) => el.dataset.id!);
    if (!ids.length || switcher) return;
    const by = (e as CustomEvent<number>).detail;
    const at = open ? ids.indexOf(open.app.id) : by > 0 ? -1 : 0;
    const id = ids[(at + by + ids.length) % ids.length];
    if (!open) openApp(id);
    else if (id !== open.app.id) {
      wantApp = id;
      goHome();
    }
  });

  phone.addEventListener('click', (e) => {
    const target = (e.target as Element).closest<HTMLElement>('button');
    if (!target) return;
    const { app, page, resume, drop } = target.dataset;
    if ('out' in target.dataset) leave();
    else if ('unlock' in target.dataset) unlock();
    else if (app) open ? swap(app) : openApp(app);
    else if (page) showPage(page);
    else if ('back' in target.dataset) history.back();
    else if ('home' in target.dataset) swiped ? (swiped = false) : goHome();
    else if ('recents' in target.dataset) toRecents();
    else if (resume) {
      // The recent apps' history entry becomes the app's.
      hideRecents();
      show(resume);
    } else if (drop) {
      recent.find((o) => o.app.id === drop)!.el.remove();
      recent = recent.filter((o) => o.app.id !== drop);
      say(`${byId(drop)!.name} closed.`);
      showRecents();
    }
  });
  // A card swiped up is closed, as on a phone.
  cards.addEventListener('pointerdown', (down) => {
    const item = (down.target as Element).closest<HTMLElement>('.vy-thumb');
    if (!item) return;
    const done = (e: PointerEvent) => {
      removeEventListener('pointerup', done);
      if (down.clientY - e.clientY > 70) item.querySelector<HTMLElement>('[data-drop]')!.click();
    };
    addEventListener('pointerup', done);
  });

  const clock = () => {
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/i, '');
    $('.vy-status time').textContent = time;
    if (!lock.isConnected) return;
    $('.vy-big').textContent = time;
    $('.vy-date').textContent = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
  };
  const ticking = setInterval(clock, 5_000);
  const behind = () => [...document.body.children].filter((el) => el !== phone) as HTMLElement[];

  phone.style.visibility = 'hidden';
  home.inert = nav.inert = true;
  document.body.append(phone);
  clock();
  await switching('in', () => {
    phone.style.visibility = '';
    aim($('.vy-big'));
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
  $('[data-unlock]').focus({ preventScroll: true });
  say('The site as a phone, locked. Choose Swipe up to open.');
}
