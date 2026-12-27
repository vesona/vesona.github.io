// A game controller used as a mouse.
//
//   Left stick      moves the pointer
//   D-pad           moves a highlight from one button or link to the next; the stick brings the pointer back
//   A               presses the highlighted thing, or clicks at the pointer, or drags while held
//   LB and RB       previous and next page of the site's menu, or open window or app
//   B               closes whatever is open on top, or else the front window, or goes back a page
//   Right stick     scrolls
//   Menu or Start   switches between the website and the desktop view (the phone view on a small screen)
//
// The first press of any button turns it on, on every page and view. It can be turned off in the desktop view's
// controller window. Visitors without a controller only download this with the desktop view, for its button there, and
// a controller is only read while one is there.

// ---------------------------------------------------------------------------------------------------------------------
// Numbers you can change
// ---------------------------------------------------------------------------------------------------------------------

/** How long a full push of the stick takes to cross the screen, at the middle speed. Smaller is faster. */
const SECONDS_TO_CROSS = 1.5;
/** The speed slider's middle, where it starts. It goes from 1 to 10. */
const MIDDLE_SPEED = 5;
/** How far a stick has to be pushed before anything happens (0 to 1). Raise it if the pointer drifts by itself. */
const DEAD_ZONE = 0.2;
/** A push this far already counts as all the way (0 to 1). */
const FULL_PUSH = 0.95;
/** How evenly speed grows with the push. Near 0, small pushes are very slow. At 1 it grows evenly. */
const GENTLE_START = 0.15;
/** The pointer's speed over a button or link, so small ones are not overshot. 0.5 is half. */
const SPEED_OVER_BUTTONS = 0.5;
/** A presses a button or link this many pixels beside the pointer. */
const REACH = 25;
/** Scrolling speed with the right stick all the way, in pixels for each sixtieth of a second. */
const SCROLL_SPEED = 18;
/** A press that moves less than this many pixels is a click. More is a drag. */
const CLICK_SLACK = 8;
/** A D-pad direction held down repeats after the first wait, then at the second (in milliseconds). */
const REPEAT_AFTER = 400;
const REPEAT_EVERY = 140;

// ---------------------------------------------------------------------------------------------------------------------
// Fixed things
// ---------------------------------------------------------------------------------------------------------------------

// The controller's buttons and sticks, numbered as browsers number them.
const BUTTON_A = 0;
const BUTTON_B = 1;
const BUTTON_LB = 4;
const BUTTON_RB = 5;
const BUTTON_MENU = 9;
const DPAD_UP = 12;
const DPAD_DOWN = 13;
const DPAD_LEFT = 14;
const DPAD_RIGHT = 15;
const LEFT_STICK_X = 0;
const LEFT_STICK_Y = 1;
const RIGHT_STICK_Y = 3;

// What is remembered between visits.
const SPEED_KEY = 'vylera-pointer-speed';
const USE_KEY = 'vylera-pad';
// Set once the hint about controllers has been shown.
const HINT_KEY = 'vylera-pad-hint'; // 'off' once turned off

const PRESSABLE = 'button, a, input, summary, label, video';
// What the D-pad can highlight.
const FOCUSABLE = 'a[href], button, input, summary, select, textarea, video[controls], [tabindex="0"]';
// A link to one of these opens over the page.
const PICTURE = /\.(webp|png|jpe?g|gif|svg)$/i;
const FILM = /\.(mp4|webm)$/i;
const CANNOT_RETURN = 'That leads away from here, and the controller could not bring you back. Use the mouse or keyboard.';
const HELP = [
  'Left stick: move the pointer',
  'D-pad: move between buttons and links',
  'A: press, or hold to drag',
  'B: close, or go back',
  'LB and RB: previous and next page, window or app',
  'Right stick: scroll',
  'Menu or Start: switch between website and desktop',
];

const css = `
.os-padshade { position: fixed; inset: 0; z-index: 2147483646; cursor: none !important }
.os-pad { position: fixed; z-index: 2147483647; width: 14px; height: 14px; margin: -7px; border: 2px solid #fff; border-radius: 50%; background: var(--accent); box-shadow: 0 0 4px #000; pointer-events: none }
.os-padbtn { margin: 0 16px 0 0; cursor: pointer }
.os-padbox { position: absolute; z-index: 10000; top: 44px; right: 12px; width: 260px; padding: 12px; background: var(--chrome); color: var(--ink); border: 1px solid var(--muted); border-radius: 4px; font: .8rem/1.9 var(--font-sans) }
.os-padbox label { display: block; margin-top: 6px }
.os-padbox [type=range] { width: 100%; accent-color: var(--accent) }
.os-padbox [data-lit] { background: var(--accent); color: var(--chrome) }
.os-padhint { position: absolute; z-index: 9998; top: 41px; right: 12px; cursor: pointer; padding: 0 8px; line-height: 20px; background: var(--chrome); color: var(--ink); border: 1px solid var(--muted); border-radius: 4px; font-family: var(--font-sans); font-size: .75rem; animation: os-padhint .4s ease-out }
.os-padhint:empty { display: none }
@keyframes os-padhint { from { opacity: 0; transform: translateX(12px) } }
@media (prefers-reduced-motion: reduce) { .os-padhint { animation: none } }
.os-padview { position: fixed; inset: 0; z-index: 2147483645; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 24px; background: rgb(0 0 0 / .85) }
.os-padview img, .os-padview video { max-width: 100%; max-height: calc(100% - 60px) }
.os-padview button, .os-padnote { padding: 8px 20px; background: #1c1f1b; color: #e8e6dd; border: 1px solid #86c2a2; border-radius: 4px; font: 600 .9rem var(--font-sans); cursor: pointer }
.os-padnote { position: fixed; z-index: 2147483645; left: 50%; bottom: 40px; translate: -50% 0; max-width: 90%; cursor: default }`;

// ---------------------------------------------------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------------------------------------------------

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function remember(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

/** Makes an element from a piece of HTML. */
function make(html: string) {
  const template = document.createElement('template');
  template.innerHTML = html;
  return template.content.firstElementChild as HTMLElement;
}

function findController() {
  return navigator.getGamepads?.().find((controller) => controller);
}

/** Which buttons are down right now. */
function buttonsDown(controller: Gamepad | null | undefined) {
  const isDown = (button: number) => Boolean(controller?.buttons[button]?.pressed);
  return {
    a: isDown(BUTTON_A),
    b: isDown(BUTTON_B),
    lb: isDown(BUTTON_LB),
    rb: isDown(BUTTON_RB),
    menu: isDown(BUTTON_MENU),
    up: isDown(DPAD_UP),
    down: isDown(DPAD_DOWN),
    left: isDown(DPAD_LEFT),
    right: isDown(DPAD_RIGHT),
  };
}

/** Turns how far a stick is pushed (0 to 1) into how much of the full speed to use (0 to 1). */
function strength(push: number) {
  const beyondDeadZone = (push - DEAD_ZONE) / (FULL_PUSH - DEAD_ZONE);
  const amount = Math.min(1, Math.max(0, beyondDeadZone));
  return amount * (GENTLE_START + (1 - GENTLE_START) * amount);
}

/** Sends the page the same event a mouse would, so that windows can be dragged. */
function sendPointer(target: EventTarget, type: string, atX: number, atY: number) {
  const event = new PointerEvent(type, { bubbles: true, cancelable: true, clientX: atX, clientY: atY });
  target.dispatchEvent(event);
}

// ---------------------------------------------------------------------------------------------------------------------
// What is going on now
// ---------------------------------------------------------------------------------------------------------------------

let speed = Number(read(SPEED_KEY) ?? MIDDLE_SPEED);
let off = read(USE_KEY) === 'off';

// Where the pointer is.
let x = innerWidth / 2;
let y = innerHeight / 2;

// The loop that reads the controller.
let running = false;
let lastTime = 0;
let wasDown = buttonsDown(null);

// What A is holding, and how far it has moved since it was pressed.
let held: Element | null = null;
let heldDistance = 0;

/** The button or link the D-pad has highlighted, and how it looked before. */
let current: HTMLElement | null = null;
let outlineBefore = '';
/** When a held D-pad direction moves again. */
let repeatAt = 0;

/** After the view is switched, the dot stays away until the stick or the D-pad moves. */
let resting = false;

/** The controller's window in the desktop view. */
let panel: HTMLElement | undefined;
/** Where the mouse was first seen, to tell whether it has really moved. */
let mouseStart: PointerEvent | undefined;

// The pointer, and a clear sheet that hides the mouse's own pointer while the controller is in use and notices it
// moving. Both hang outside the body, which the site replaces from page to page.
const dot = make('<i class="os-pad" hidden></i>');
const sheet = make('<div class="os-padshade" hidden></div>');

// ---------------------------------------------------------------------------------------------------------------------
// Things that open over the page
// ---------------------------------------------------------------------------------------------------------------------

/** The picture or film opened by the controller, if one is open. */
let viewer: HTMLElement | undefined;

function closeViewer() {
  viewer?.remove();
  viewer = undefined;
}

/** Shows a picture or film over the page. Followed as a link it would be a bare file, with no way back. */
function view(address: string) {
  closeViewer();
  viewer = make('<div class="os-padview" role="dialog" aria-label="Full size"><button type="button">Close (B)</button></div>');
  const film = FILM.test(new URL(address).pathname);
  const content = make(film ? '<video controls autoplay muted loop playsinline></video>' : '<img alt="">');
  content.setAttribute('src', address);
  viewer.prepend(content);
  // A press beside the picture, or on the button, closes it.
  viewer.onclick = (event) => {
    if (event.target !== content) closeViewer();
  };
  document.documentElement.append(viewer);
  viewer.querySelector('button')!.focus();
}

function say(text: string) {
  const note = make('<p class="os-padnote" role="status"></p>');
  document.documentElement.append(note);
  note.textContent = text;
  setTimeout(() => note.remove(), 5000);
}

/** Closes the topmost thing that is open over the page. Says whether there was one. */
function closeWhatIsOpen() {
  if (viewer) {
    closeViewer();
    return true;
  }
  // The page itself, and the pages inside desktop windows and phone apps.
  const frames = [...document.querySelectorAll('iframe')].map((frame) => frame.contentDocument);
  for (const page of [document, ...frames]) {
    if (!page) continue;
    if (page.fullscreenElement && page.fullscreenElement.tagName !== 'IFRAME') {
      page.exitFullscreen();
      return true;
    }
    // A showcase filling the window leaves on Esc.
    if (page.querySelector('[data-filled]')) {
      page.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      return true;
    }
    const dialog = page.querySelector<HTMLDialogElement>('dialog[open]');
    if (dialog) {
      dialog.close();
      return true;
    }
  }
  // The header's volume panel and menu, and the controller's own window.
  const opened = document.querySelector<HTMLElement>(
    '[data-volume-button][aria-expanded="true"], #mobile-menu-toggle[aria-expanded="true"], .os-padbtn[aria-expanded="true"]',
  );
  opened?.click();
  return Boolean(opened);
}

/** A dialog or full screen is drawn above everything else, so the pointer has to go inside it to be seen. */
function keepPointerOnTop() {
  const full = document.fullscreenElement;
  const cannotHold = !full || full.tagName === 'VIDEO' || full.tagName === 'IFRAME';
  const home = cannotHold ? (document.querySelector('dialog[open], [data-filled]') ?? document.documentElement) : full;
  if (dot.parentElement !== home) home.append(sheet, dot);
}

// ---------------------------------------------------------------------------------------------------------------------
// The pointer
// ---------------------------------------------------------------------------------------------------------------------

function placeDot() {
  dot.style.left = `${x}px`;
  dot.style.top = `${y}px`;
}

function showControllerPointer() {
  placeDot();
  // While the D-pad's highlight is shown, the dot is not.
  dot.hidden = current !== null || resting;
  sheet.hidden = false;
  document.documentElement.dataset.pad = '';
  mouseStart = undefined;
}

function restPointer() {
  resting = true;
  dot.hidden = true;
}

function showMousePointer() {
  clearHighlight();
  dot.hidden = true;
  sheet.hidden = true;
  delete document.documentElement.dataset.pad;
  mouseStart = undefined;
}

/** The element at a place on the screen, looking into a desktop window's page. */
function under(atX = x, atY = y) {
  // The sheet covers everything, so it is taken away for the look.
  const covered = !sheet.hidden;
  sheet.hidden = true;
  let element = document.elementFromPoint(atX, atY);
  sheet.hidden = !covered;

  // `innerX` and `innerY` are the same place, as the element's own page counts it.
  let innerX = atX;
  let innerY = atY;
  if (element instanceof HTMLIFrameElement && element.contentDocument) {
    const box = element.getBoundingClientRect();
    const scale = box.width / element.offsetWidth;
    innerX = (atX - box.left) / scale;
    innerY = (atY - box.top) / scale;
    element = element.contentDocument.elementFromPoint(innerX, innerY);
  }
  return { element, innerX, innerY };
}

/** What A would press: the thing under the pointer, or a button or link just beside it. */
function aim() {
  // Looks under the pointer first, then in wider and wider rings of eight places.
  for (const distance of [0, REACH / 3, (REACH * 2) / 3, REACH]) {
    const places = distance === 0 ? 1 : 8;
    for (let place = 0; place < places; place++) {
      const angle = (place * Math.PI) / 4;
      const found = under(x + distance * Math.cos(angle), y + distance * Math.sin(angle));
      const element = found.element?.closest(PRESSABLE);
      if (element) return { ...found, element, pressable: true };
    }
  }
  return { ...under(), pressable: false };
}

// ---------------------------------------------------------------------------------------------------------------------
// Moving between buttons and links with the D-pad
// ---------------------------------------------------------------------------------------------------------------------

/** The parts of the screen the highlight may move in. Something open on top keeps it to itself. */
function reachable(): Element[] {
  const frames = [...document.querySelectorAll('iframe')].map((frame) => frame.contentDocument);
  const pages = [document, ...frames].filter((page): page is Document => page !== null);
  const find = (selector: string) => pages.map((page) => page.querySelector(selector)).find(Boolean);

  const onTop = viewer ?? find('dialog[open]') ?? find('[data-filled]');
  if (onTop) return [onTop];
  if (panel?.isConnected && !panel.hidden) return [panel];
  const sound = document.querySelector('[data-sound-panel]:not([hidden])');
  if (sound) return [sound];
  const menu = document.querySelector('#mobile-menu-toggle[aria-expanded="true"]');
  if (menu) return [document.querySelector('#mobile-nav')!];

  const desktop = document.querySelector('.os');
  if (desktop) return [...desktop.querySelectorAll('.os-bar, .os-window[data-front]:not([hidden]), .os-dock')];
  return [document.querySelector('.vy-phone') ?? document.body];
}

/** Where an element is on the screen, also when it is in a window's or an app's page. */
function placeOf(element: Element) {
  const box = element.getBoundingClientRect();
  const frame = element.ownerDocument.defaultView?.frameElement as HTMLElement | null | undefined;
  if (!frame) {
    // The site's header stays on screen, but it counts as the top of the page, so up goes through the page first.
    const up = element.closest('body > header') ? window.scrollY : 0;
    return { left: box.left, right: box.right, top: box.top - up, bottom: box.bottom - up };
  }
  const outer = frame.getBoundingClientRect();
  const scale = outer.width / frame.offsetWidth;
  return {
    left: outer.left + box.left * scale,
    right: outer.left + box.right * scale,
    top: outer.top + box.top * scale,
    bottom: outer.top + box.bottom * scale,
  };
}

function canBeSeen(element: HTMLElement) {
  const box = element.getBoundingClientRect();
  if (box.width <= 1 || box.height <= 1) return false;
  if (element.closest('[inert]') || (element as HTMLButtonElement).disabled) return false;
  return element.checkVisibility?.({ visibilityProperty: true }) ?? true;
}

/** Whether it is inside what its page shows now, without scrolling. */
function onScreen(element: Element) {
  const view = element.ownerDocument.defaultView!;
  const box = element.getBoundingClientRect();
  return box.bottom > 0 && box.top < view.innerHeight && box.right > 0 && box.left < view.innerWidth;
}

function choices() {
  const found: HTMLElement[] = [];
  for (const root of reachable()) {
    found.push(...root.querySelectorAll<HTMLElement>(FOCUSABLE));
    for (const frame of root.querySelectorAll('iframe')) {
      found.push(...(frame.contentDocument?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []));
    }
  }
  return found.filter(canBeSeen);
}

/** The nearest one from `from` in a direction, where right is (1, 0) and down is (0, 1). */
function nearest(from: HTMLElement, all: HTMLElement[], stepX: number, stepY: number) {
  const a = placeOf(from);
  let best: HTMLElement | undefined;
  let bestScore = Infinity;
  for (const element of all) {
    if (element === from) continue;
    // What is scrolled out of sight can only be reached from inside its own page.
    const samePage = element.ownerDocument === from.ownerDocument;
    if (!samePage && !onScreen(element)) continue;

    const b = placeOf(element);
    const acrossX = (b.left + b.right - a.left - a.right) / 2;
    const acrossY = (b.top + b.bottom - a.top - a.bottom) / 2;
    if (acrossX * stepX + acrossY * stepY <= 4) continue;

    // `ahead` is the space between the two in that direction, `aside` how far out of line it is.
    const ahead = stepX ? Math.max(0, stepX > 0 ? b.left - a.right : a.left - b.right)
      : Math.max(0, stepY > 0 ? b.top - a.bottom : a.top - b.bottom);
    const aside = stepX ? Math.max(0, b.top - a.bottom, a.top - b.bottom)
      : Math.max(0, b.left - a.right, a.left - b.right);
    const off = stepX ? Math.abs(acrossY) : Math.abs(acrossX);
    // Leaving a window's page counts as extra distance, so its own buttons come first.
    const score = ahead + aside * 3 + off * 0.1 + (samePage ? 0 : 400);
    if (score < bestScore) {
      best = element;
      bestScore = score;
    }
  }
  return best;
}

/** The one on screen closest to where the pointer was, to start from. */
function closest(all: HTMLElement[]) {
  const distance = (element: Element) => {
    const place = placeOf(element);
    return Math.hypot((place.left + place.right) / 2 - x, (place.top + place.bottom) / 2 - y);
  };
  return all.filter(onScreen).sort((a, b) => distance(a) - distance(b))[0];
}

function clearHighlight() {
  if (current) current.style.outline = outlineBefore;
  current = null;
}

function highlight(element: HTMLElement) {
  clearHighlight();
  current = element;
  outlineBefore = element.style.outline;
  element.style.outline = '3px solid var(--accent)';
  // Brought into view, clear of the site's header.
  const box = element.getBoundingClientRect();
  const view = element.ownerDocument.defaultView!;
  if (element.closest('body > header')) view.scrollTo({ top: 0, behavior: 'instant' });
  else if (box.top < 70 || box.bottom > view.innerHeight - 10) element.scrollIntoView({ block: 'center', behavior: 'instant' });
  element.focus({ preventScroll: true });
  dot.hidden = true;
}

function moveHighlight(stepX: number, stepY: number) {
  // On a slider, left and right change it.
  if (stepX && current instanceof HTMLInputElement && current.type === 'range') {
    if (stepX > 0) current.stepUp();
    else current.stepDown();
    current.dispatchEvent(new Event('input', { bubbles: true }));
    return;
  }
  const all = choices();
  if (!current || !all.includes(current) || !onScreen(current)) {
    const start = closest(all);
    if (start) highlight(start);
    return;
  }
  const next = nearest(current, all, stepX, stepY);
  if (next) highlight(next);
  else if (stepY) current.ownerDocument.defaultView?.scrollBy({ top: stepY * 200, behavior: 'instant' });
}

/** LB and RB: the neighbouring window or app, or else the neighbouring page of the site's menu. */
function cycle(by: number) {
  clearHighlight();
  const phone = document.querySelector('.vy-phone');
  if (phone) {
    phone.dispatchEvent(new CustomEvent('vy-cycle', { detail: by }));
    return;
  }
  const wrap = (i: number, length: number) => (i + length) % length;
  if (document.querySelector('.os')) {
    const windows = [...document.querySelectorAll<HTMLElement>('.os-window:not([data-gone])')];
    if (!windows.length) return;
    const front = windows.findIndex((w) => w.hasAttribute('data-front') && !w.hidden);
    const next = windows[wrap(front < 0 ? 0 : front + by, windows.length)];
    // A press on a window brings it to the front.
    sendPointer(next, 'pointerdown', 0, 0);
    next.focus({ preventScroll: true });
    return;
  }
  const links = [...(document.querySelector('header nav')?.querySelectorAll<HTMLAnchorElement>('a[href]') ?? [])];
  if (!links.length) return;
  const path = (address: string) => new URL(address).pathname.replace(/\/$/, '');
  const here = links.findIndex((link) => path(link.href) === path(location.href));
  const start = by > 0 ? 0 : links.length - 1;
  links[here < 0 ? start : wrap(here + by, links.length)].click();
}

// ---------------------------------------------------------------------------------------------------------------------
// What the sticks and buttons do
// ---------------------------------------------------------------------------------------------------------------------

/** Moves the pointer for one frame. Returns how far it went. */
function movePointer(stickX: number, stickY: number, frames: number) {
  const push = Math.hypot(stickX, stickY);
  if (push === 0) return { dx: 0, dy: 0 };

  const fullSpeed = innerWidth / (SECONDS_TO_CROSS * 60); // pixels for each sixtieth of a second
  const chosen = speed / MIDDLE_SPEED;
  const overButton = dot.style.scale !== '';
  const slowing = overButton ? SPEED_OVER_BUTTONS : 1;
  const distance = fullSpeed * strength(push) * chosen * slowing * frames;

  const dx = (stickX / push) * distance;
  const dy = (stickY / push) * distance;
  x = Math.min(innerWidth - 1, Math.max(0, x + dx));
  y = Math.min(innerHeight - 1, Math.max(0, y + dy));
  placeDot();
  // The pointer grows when A would press something.
  if (dx || dy) dot.style.scale = aim().pressable ? '1.6' : '';
  return { dx, dy };
}

function pressA() {
  if (current?.isConnected) {
    held = current;
    heldDistance = 0;
    return;
  }
  const { element, innerX, innerY } = aim();
  held = element;
  heldDistance = 0;
  if (element) sendPointer(element, 'pointerdown', innerX, innerY);
}

/** While A is held, what it holds follows the pointer. */
function drag(dx: number, dy: number) {
  if (!held || current) return;
  heldDistance += Math.abs(dx) + Math.abs(dy);
  sendPointer(window, 'pointermove', x, y);

  // A slider follows too.
  if (held instanceof HTMLInputElement && held.type === 'range') {
    const box = held.getBoundingClientRect();
    const along = (x - box.left) / box.width;
    const lowest = Number(held.min);
    const highest = Number(held.max);
    held.value = String(lowest + (highest - lowest) * along);
    held.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

function releaseA() {
  sendPointer(window, 'pointerup', x, y);
  const element = held as HTMLElement | null;
  held = null;
  if (!element || heldDistance >= CLICK_SLACK) return;

  element.focus?.();
  // A film's own controls cannot be pressed one by one, so A on the film plays and pauses it.
  if (element.tagName === 'VIDEO' && (element as HTMLVideoElement).controls) {
    const video = element as HTMLVideoElement;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
    return;
  }
  const link = element.closest('a');
  if (link?.href) follow(link);
  else element.click?.();
}

/** Presses a link, unless that would end somewhere the controller does not work. */
function follow(link: HTMLAnchorElement) {
  // The promo video's link is turned into a player on the page by the page itself.
  if (link.hasAttribute('data-promo')) {
    link.click();
    return;
  }
  const to = new URL(link.href);
  const here = to.origin === location.origin;
  if (here && (PICTURE.test(to.pathname) || FILM.test(to.pathname))) {
    view(to.href);
    return;
  }
  // Another site, a new tab, or Viamere, which is its own app.
  if (!here || link.target || to.pathname.startsWith('/viamere/')) {
    say(CANNOT_RETURN);
    return;
  }
  link.click();
}

function pressB() {
  const closed = closeWhatIsOpen();
  clearHighlight();
  if (closed) return;
  const desktop = document.querySelector('.os');
  if (!desktop) {
    history.back();
    return;
  }
  const closeFront = desktop.querySelector<HTMLElement>('.os-window[data-front]:not([hidden]) [data-do="close"]');
  const leaveDesktop = desktop.querySelector<HTMLElement>('[data-out]');
  (closeFront ?? leaveDesktop)?.click();
}

/** Leaves the desktop or phone view, or opens it from the website with the switch in the header. */
function pressMenu() {
  const leaveView = document.querySelector<HTMLElement>('.os [data-out], .vy-phone [data-out]');
  const openView = document.querySelector<HTMLElement>('header [data-os-switch]');
  (leaveView ?? openView)?.click();
}

/** Scrolls whatever is under the pointer that can scroll, or else the page. */
function scroll(amount: number) {
  let element = under().element;
  while (element) {
    const hasMore = element.scrollHeight > element.clientHeight;
    const scrolls = /auto|scroll/.test(getComputedStyle(element).overflowY);
    if (hasMore && scrolls) break;
    element = element.parentElement;
  }
  const target = element ?? under().element?.ownerDocument.defaultView;
  target?.scrollBy({ top: amount, behavior: 'instant' });
}

// ---------------------------------------------------------------------------------------------------------------------
// The loop: runs once for every frame the screen draws
// ---------------------------------------------------------------------------------------------------------------------

function tick(time: number) {
  const controller = findController();
  if (!controller || off) {
    running = false;
    held = null;
    closeViewer();
    showMousePointer();
    showStatus();
    return;
  }
  // 1 on a 60 Hz screen. It keeps the speed the same on faster screens.
  const frames = Math.min(3, (time - lastTime) / 16.7);
  lastTime = time;

  const stickX = controller.axes[LEFT_STICK_X] ?? 0;
  const stickY = controller.axes[LEFT_STICK_Y] ?? 0;
  const scrollStick = controller.axes[RIGHT_STICK_Y] ?? 0;
  const down = buttonsDown(controller);
  keepPointerOnTop();

  // Any real input brings out the controller's pointer.
  const moving = strength(Math.hypot(stickX, stickY)) > 0;
  const scrolling = strength(Math.abs(scrollStick)) > 0;
  const pressing = Object.values(down).some(Boolean);
  if (moving || down.up || down.down || down.left || down.right) resting = false;
  // The stick takes over from the highlight.
  if (moving) clearHighlight();
  if (moving || scrolling || pressing) showControllerPointer();

  const { dx, dy } = movePointer(stickX, stickY, frames);
  drag(dx, dy);

  const directions = [['up', 0, -1], ['down', 0, 1], ['left', -1, 0], ['right', 1, 0]] as const;
  for (const [name, stepX, stepY] of directions) {
    if (!down[name]) continue;
    const fresh = !wasDown[name];
    if (!fresh && time < repeatAt) continue;
    repeatAt = time + (fresh ? REPEAT_AFTER : REPEAT_EVERY);
    moveHighlight(stepX, stepY);
  }
  if (down.lb && !wasDown.lb) cycle(-1);
  if (down.rb && !wasDown.rb) cycle(1);
  if (down.a && !wasDown.a) pressA();
  if (!down.a && wasDown.a && held) releaseA();
  if (down.b && !wasDown.b) pressB();
  if (down.menu && !wasDown.menu) pressMenu();

  const scrollBy = Math.sign(scrollStick) * strength(Math.abs(scrollStick)) * SCROLL_SPEED * frames;
  if (scrollBy) scroll(scrollBy);

  // The rows of the controller's window light up, in the order of HELP.
  const pad = down.up || down.down || down.left || down.right;
  const lit = [dx || dy, pad, down.a, down.b, down.lb || down.rb, scrollBy, down.menu];
  const rows = [...(panel?.children ?? [])].slice(1, 1 + HELP.length);
  rows.forEach((row, i) => row.toggleAttribute('data-lit', Boolean(lit[i])));

  wasDown = down;
  requestAnimationFrame(tick);
}

function start() {
  showStatus();
  const controller = findController();
  if (running || !controller || off) return;
  running = true;
  lastTime = performance.now();
  // The press that turns the controller on only does that: it is not also a click.
  wasDown = buttonsDown(controller);
  if (Object.values(wasDown).some(Boolean)) showControllerPointer();
  requestAnimationFrame(tick);
}

// ---------------------------------------------------------------------------------------------------------------------
// The controller's window in the desktop view
// ---------------------------------------------------------------------------------------------------------------------

function showStatus() {
  if (!panel) return;
  const name = findController()?.id.split('(')[0].trim();
  let text = 'No controller found. Press a button on it.';
  if (name) text = `Found: ${name}`;
  if (off) text = 'The controller is off.';

  const line = panel.firstElementChild!;
  if (line.textContent !== text) line.textContent = text;
}

/** Adds the controller's button and window to the desktop view's bar. */
function addPanel(desktop: HTMLElement) {
  const button = make(`
    <button type="button" class="os-padbtn" title="Controller" aria-label="Controller" aria-expanded="false">
      <svg width="22" height="16" viewBox="0 0 22 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
        <path d="M6 2h10c4 0 7 12 3 12-2 0-3-3-5-3H8c-2 0-3 3-5 3C-1 14 2 2 6 2zM7 5v4M5 7h4M15 7h.1"/>
      </svg>
    </button>`);
  const box = make(`
    <div class="os-padbox" hidden>
      <b role="status"></b>
      ${HELP.map((line) => `<div>${line}</div>`).join('')}
      <label>Pointer speed<input type="range" min="1" max="10"></label>
      <label><input type="checkbox"> Use the controller</label>
    </div>`);
  const [slider, onSwitch] = box.querySelectorAll('input');

  slider.value = String(speed);
  slider.oninput = () => {
    speed = Number(slider.value);
    remember(SPEED_KEY, slider.value);
  };

  onSwitch.checked = !off;
  onSwitch.onchange = () => {
    off = !onSwitch.checked;
    remember(USE_KEY, off ? 'off' : 'on');
    start();
  };

  button.onclick = () => {
    box.hidden = !box.hidden;
    button.setAttribute('aria-expanded', String(!box.hidden));
    showStatus();
  };

  panel = box;
  desktop.querySelector('.os-bar .os-switch')!.before(button);
  desktop.append(box);
  showHintOnce(desktop, button);
}

/** A short note under the controller button, the first time a visitor opens the desktop. */
function showHintOnce(desktop: HTMLElement, button: HTMLElement) {
  if (off || findController() || read(HINT_KEY)) return;
  // Screen readers only announce text that is put into a region that is already there.
  const hint = make('<div class="os-padhint" role="status"></div>');
  const close = () => hint.remove();
  desktop.append(hint);
  hint.addEventListener('click', close);
  button.addEventListener('click', close);
  window.addEventListener('gamepadconnected', close, { once: true });
  // It waits for the desktop to finish appearing, and leaves by itself.
  setTimeout(() => {
    if (!hint.isConnected) return;
    hint.textContent = 'Works with a controller. Press any button.';
    remember(HINT_KEY, 'shown');
    setTimeout(close, 7000);
  }, 1800);
}

// ---------------------------------------------------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------------------------------------------------

let ready = false;

/** Call with the desktop view to add its controller button, or with nothing on any other page. */
export function pad(desktop?: HTMLElement) {
  if (!ready) {
    ready = true;
    document.documentElement.append(sheet, dot, make(`<style>${css}</style>`));

    // A real mouse press, or a real move of more than a few pixels, brings the mouse's pointer back.
    sheet.addEventListener('pointerdown', (event) => {
      if (event.isTrusted) showMousePointer();
    });
    sheet.addEventListener('pointermove', (event) => {
      if (!event.isTrusted) return;
      mouseStart ??= event;
      const moved = Math.hypot(event.clientX - mouseStart.clientX, event.clientY - mouseStart.clientY);
      if (moved > 3) showMousePointer();
    });

    addEventListener('gamepadconnected', start);
    // Switching the view, however it is done.
    document.addEventListener('os-switching', restPointer);
    document.addEventListener('click', (e) => (e.target as Element).closest?.('[data-os-switch], [data-out]') && restPointer(), true);
    // Esc closes an open picture, and only that.
    addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !viewer) return;
      event.stopImmediatePropagation();
      closeViewer();
    }, true);
    document.addEventListener('astro:before-swap', closeViewer);
  }
  if (desktop) addPanel(desktop);
  start();
}
