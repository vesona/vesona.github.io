// The switchboard on the Viamere page. Every answer comes from Viamere's own evaluator in src/showcase/viamere; this file
// only passes on what is switched off, and draws what comes back.
import doc from '../showcase/viamere/harrow-vale.json';
import { evaluate, type Evaluation } from '../showcase/viamere/model/evaluate';
import { Model } from '../showcase/viamere/model/model';
import type { Infrastructure } from '../showcase/viamere/model/types';
import { loseZone, type FlowState, type ZoneLoss } from '../showcase/viamere/sim/zones';

const shop = new Model(doc as unknown as Infrastructure);

export interface Answer {
  flows: Map<string, { state: FlowState; reason: string; evaluation: Evaluation }>;
  lost: Set<string>;
  /** Still standing, but unable to finish an order. */
  stuck: Set<string>;
  browse: boolean;
  order: boolean;
  findings: string[];
  unknown: string[];
}

export function ask(zone: string | undefined, off: string[]): Answer {
  const model = shop.withOverrides(new Map(off.map((id) => [id, false])));
  const evaluations = new Map(model.doc.flows.map((f) => [f.id, evaluate(model, f.from, f.to, f.port)]));
  const loss: ZoneLoss | undefined = zone ? loseZone(model, evaluations, zone) : undefined;
  const STATE = { permitted: 'works', blocked: 'blocked', undetermined: 'undetermined' } as const;
  const flows: Answer['flows'] = new Map(
    model.doc.flows.map((f) => {
      const evaluation = evaluations.get(f.id)!;
      const judged = loss?.flows.find((x) => x.id === f.id);
      return [f.id, { state: judged?.state ?? STATE[evaluation.verdict], reason: judged?.reason ?? evaluation.summary, evaluation }];
    }),
  );
  const works = (id: string) => flows.get(id)!.state === 'works';
  const lost = new Set(loss?.lost);
  const stuck = new Set(['a', 'b'].filter((s) => !works(`flow-orders-${s}-db`) || !works(`flow-orders-${s}-cache`)).map((s) => `orders-${s}`).filter((id) => !lost.has(id)));
  const door = works('flow-shop');
  const browse = door && ['a', 'b'].some((s) => works(`flow-alb-catalog-${s}`));
  const order = door && ['a', 'b'].some((s) => works(`flow-alb-orders-${s}`) && !stuck.has(`orders-${s}`));

  // Without a lost zone, what there is to say is why something is blocked: the step where the evaluator stopped.
  const blocked = [...flows.values()].filter((f) => f.state === 'blocked').map((f) => f.evaluation.steps.find((s) => s.result === 'block')!);
  // Two servers stopped by the same rule are one thing to say.
  const findings = loss?.findings ?? [...new Map(blocked.map((s) => [s.title, `${s.title}. ${s.detail}`])).values()];
  return { flows, lost, stuck, browse, order, findings, unknown: loss?.unknown ?? [] };
}

const MARK = { pass: '✓', block: '✕', unknown: '?', info: '·' } as const;
const WORD: Record<FlowState, string> = { works: 'Works', lost: 'Lost with the zone', blocked: 'Blocked by a rule', undetermined: 'Cannot be determined' };

const el = (tag: string, className: string, text = '') => {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
};

let seen: IntersectionObserver | undefined;
document.addEventListener('astro:before-swap', () => seen?.disconnect());

document.addEventListener('astro:page-load', () => {
  const root = document.querySelector<HTMLElement>('[data-switchboard]');
  if (!root || root.dataset.bound) return;
  root.dataset.bound = '1';
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const $$ = <T extends Element = HTMLElement>(s: string) => [...root.querySelectorAll<T>(s)];
  const map = $<SVGSVGElement>('svg[data-map]');
  const pick = $<HTMLSelectElement>('[data-connection]');
  const rules = $$<HTMLInputElement>('[data-rule]');
  const zones = $$<HTMLButtonElement>('[data-zone]');
  let zone: string | undefined;

  // The requests on the lines move only while the map is on screen, and not at all with reduced motion.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) $$('[data-dot]').forEach((d) => d.remove());
  else {
    map.pauseAnimations();
    seen = new IntersectionObserver(([e]) => (e.isIntersecting ? map.unpauseAnimations() : map.pauseAnimations()), { threshold: 0.2 });
    seen.observe(map);
  }

  const show = () => {
    const off = rules.filter((r) => !r.checked).map((r) => r.dataset.rule!);
    const a = ask(zone, off);
    zones.forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.zone || undefined) === zone)));
    $$<SVGElement>('[data-flow]').forEach((g) => {
      g.dataset.state = a.flows.get(g.dataset.flow!)!.state;
      g.toggleAttribute('data-picked', g.dataset.flow === pick.value);
    });
    $$<SVGElement>('[data-node]').forEach((g) => (g.dataset.state = a.lost.has(g.dataset.node!) ? 'lost' : a.stuck.has(g.dataset.node!) ? 'stuck' : 'works'));
    $$<SVGElement>('[data-half]').forEach((g) => (g.dataset.state = g.dataset.half === zone ? 'lost' : 'works'));
    for (const key of ['browse', 'order'] as const) {
      const box = $(`[data-answer="${key}"]`);
      box.dataset.state = a[key] ? 'works' : 'blocked';
      box.querySelector('[data-word]')!.textContent = a[key] ? 'Works' : 'Fails';
    }

    const why = $('[data-why]');
    why.replaceChildren(...(a.findings.length ? a.findings : ['Everything is on. A request can go through either half of the shop.']).map((t) => el('p', '', t)));
    const unknown = $<HTMLDetailsElement>('[data-unknown]');
    unknown.hidden = !a.unknown.length;
    unknown.querySelector('ul')!.replaceChildren(...a.unknown.map((t) => el('li', '', t)));

    const f = a.flows.get(pick.value)!;
    const verdict = $('[data-verdict]');
    verdict.dataset.state = f.state;
    verdict.textContent = WORD[f.state];
    $('[data-reason]').textContent = f.reason;
    $('[data-steps]').replaceChildren(
      ...(f.state === 'lost' ? [] : f.evaluation.steps).map((s) => {
        const li = el('li', 'sw-step');
        li.dataset.result = s.result;
        const text = el('span', '');
        text.append(el('strong', 'block font-semibold text-ink', s.title), s.detail);
        const mark = el('span', 'sw-mark', MARK[s.result]);
        mark.setAttribute('aria-hidden', 'true');
        li.append(mark, text);
        return li;
      }),
    );

    const done: Record<string, boolean> = { orders: a.browse && !a.order, half: !!zone && a.order, whole: !zone && off.length === 1 && !a.browse && !a.order };
    $$('[data-task]').forEach((t) => {
      if (!done[t.dataset.task!] || t.dataset.done) return;
      t.dataset.done = '1';
      t.querySelector('[data-tick]')!.textContent = '✓';
      t.append(el('span', 'sr-only', ' (done)'));
    });
  };

  zones.forEach((b) => b.addEventListener('click', () => { zone = b.dataset.zone || undefined; show(); }));
  rules.forEach((r) => r.addEventListener('change', show));
  pick.addEventListener('change', show);
  $$<SVGElement>('[data-flow]').forEach((g) => g.addEventListener('click', () => { pick.value = g.dataset.flow!; show(); }));
  $('[data-reset]').addEventListener('click', () => { zone = undefined; rules.forEach((r) => (r.checked = true)); show(); });
  show();
});
