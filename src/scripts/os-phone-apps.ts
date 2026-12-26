// The phone's own app screens. Their words and pictures are read from the site's pages, so there is one place to write
// them; the whole page is one tap further in.
import { about } from './os-apps';

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  el.textContent = text;
  return el;
};
const words = (el?: Element | null) => (el?.textContent ?? '').replace(/[→↗]/g, '').replace(/\s+/g, ' ').trim();
const read = async (path: string) => {
  const response = await fetch(path.replace(/\/?$/, '/'));
  if (!response.ok) throw new Error(`${response.status}`);
  return new DOMParser().parseFromString(await response.text(), 'text/html');
};
const link = (className: string, text: string, href: string) =>
  Object.assign(make('a', className, text), { href, target: '_blank', rel: 'noopener noreferrer' });
/** A row that stays inside the phone: `data-page` shows a page of the site, `data-app` opens another app. */
const row = (title: string, line = '', data: Record<string, string> = {}) => {
  const button = make('button', 'vy-row');
  button.type = 'button';
  Object.assign(button.dataset, data);
  button.append(make('b', '', title));
  if (line) button.append(make('span', '', line));
  return button;
};
const card = (...items: (Node | string)[]) => {
  const el = make('div', 'vy-card');
  el.append(...items);
  return el;
};

/** A scrolling app screen with a large title, filled once what it shows has arrived. */
function screen(into: HTMLElement, title: string, fill: (body: HTMLElement) => Promise<void>) {
  const el = make('div', 'vy-native');
  el.dataset.lenisPrevent = '';
  el.tabIndex = 0;
  el.setAttribute('role', 'region');
  el.setAttribute('aria-label', title);
  const body = make('div', 'vy-body');
  body.append(make('p', 'vy-wait', 'Loading…'));
  el.append(body);
  into.append(el);
  fill(body).then(() => body.querySelector('.vy-wait')?.remove())
    .catch(() => body.replaceChildren(make('p', '', 'This did not load. Go back and open it again.')));
}

const labels = /^(hand-crafted|mostly hand-crafted|built with ai agents|early build|experimental)/i;

/** A project: picture, what it is, how it was made, its links and what the page covers. */
export function project(into: HTMLElement, name: string, path: string) {
  screen(into, name, async (body) => {
    const main = (await read(path)).querySelector('main')!;
    // Line breaks and lines set apart by the page's layout still need a space between them as plain text.
    main.querySelectorAll('br, p span').forEach((el) => el.after(' '));
    const h1 = main.querySelector('h1');
    const picture = main.querySelector('video[poster]')?.getAttribute('poster') ?? main.querySelector('img[src^="/"]')?.getAttribute('src');
    body.append(make('h2', 'vy-title', name));
    if (picture) body.append(Object.assign(make('img', 'vy-picture'), { src: picture, alt: '' }));
    const chips = make('ul', 'vy-chips');
    const seen = new Set<string>();
    main.querySelectorAll('span, p').forEach((el) => {
      const text = words(el);
      if (el.children.length || text.length > 60 || !labels.test(text.replace(/^.*?· /, '')) || seen.has(text.toLowerCase())) return;
      seen.add(text.toLowerCase());
      chips.append(make('li', '', text));
    });
    if (seen.size) body.append(chips);
    body.append(make('h3', '', words(h1)));
    const lead = h1?.parentElement?.querySelector('h1 ~ p');
    if (lead) body.append(make('p', '', words(lead)));
    const links = make('p', 'vy-actions');
    const hrefs = new Set<string>();
    main.querySelectorAll<HTMLAnchorElement>('a[href^="https://"]').forEach((a) => {
      const href = a.getAttribute('href')!;
      if (hrefs.has(href) || hrefs.size === 2) return;
      hrefs.add(href);
      links.append(link('vy-action', words(a), href));
    });
    if (hrefs.size) body.append(links);
    const parts = [...main.querySelectorAll('h2')].map((h2) => {
      let line = h2.nextElementSibling;
      while (line && line.tagName !== 'P') line = line.nextElementSibling;
      return [words(h2), words(line)] as const;
    }).filter(([title]) => title).slice(0, 5);
    if (parts.length) {
      body.append(make('h4', 'vy-head', 'On the full page'));
      body.append(card(...parts.map(([title, line]) => row(title, line.length > 90 ? `${line.slice(0, line.lastIndexOf(' ', 90))}…` : line, { page: path }))));
    }
    body.append(card(row('Open the full page', '', { page: path })));
  });
}

/** Every project, as a list. */
export function projects(into: HTMLElement, open: Record<string, string>) {
  screen(into, 'Projects', async (body) => {
    const main = (await read('/projects')).querySelector('main')!;
    body.append(make('h2', 'vy-title', 'Projects'));
    const list = card();
    main.querySelectorAll('h2').forEach((h2) => {
      const name = words(h2);
      const line = words(h2.parentElement?.querySelector('h2 ~ p'));
      if (open[name]) list.append(row(name, line, { app: open[name] }));
    });
    body.append(list, card(row('Open the full page', '', { page: '/projects' })));
  });
}

/** Brian, as a contact card. */
export function contact(into: HTMLElement) {
  screen(into, 'About Brian', async (body) => {
    const me = await about();
    const top = make('div', 'vy-who');
    const face = make('span', 'vy-face', 'BA');
    face.setAttribute('aria-hidden', 'true');
    top.append(face, make('h2', '', 'Brian Ashman'), make('p', '', 'Cybersecurity graduate'));
    const actions = make('p', 'vy-actions');
    me.links.forEach(([name, href]) => actions.append(link('vy-action', name, href)));
    const notes = card(make('p', '', me.lead), ...me.path.map((line) => make('p', '', line)));
    const made = card(...me.projects.flatMap(([name, line]) => [make('h4', '', name), make('p', '', line)]));
    const certs = make('ul', 'vy-card vy-list');
    me.certs.forEach((name) => certs.append(make('li', '', name)));
    body.append(top, actions, make('h3', 'vy-head', 'About'), notes, make('h3', 'vy-head', 'Projects'), made,
      make('h3', 'vy-head', 'Certifications'), certs, make('p', 'vy-note', me.degree), make('h3', 'vy-head', 'Contact'), card(make('p', '', me.contact)),
      card(row('Open the About page', '', { page: '/about' })));
  });
}
