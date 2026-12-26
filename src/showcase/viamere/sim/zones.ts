import { evaluate, type Evaluation } from "../model/evaluate";
import { Model } from "../model/model";
import type { Flow, NetworkInterface } from "../model/types";
import { regionOf, regions } from "../model/places";
import { zonesOf } from "./compare";

export type FlowState = "works" | "lost" | "blocked" | "undetermined";

export interface FlowLoss {
  id: string;
  state: FlowState;
  reason: string;
  /** The lost resource that takes this connection with it. */
  because?: string;
}

/** What the model can and cannot say about losing one availability zone. */
export interface ZoneLoss {
  zone: string;
  /** Everything it has is in the zone. */
  lost: string[];
  /** Some of its addresses are in the zone, and some are not. */
  reduced: string[];
  /** The model gives it no zone. That is all this says: not that it would survive. */
  unplaced: string[];
  flows: FlowLoss[];
  /** What follows, in sentences. Each follows from the model alone. */
  findings: string[];
  /** Questions the model cannot answer, each with the reason. */
  unknown: string[];
}

type Answer = "yes" | "maybe" | "no";
type Judged = Omit<FlowLoss, "id">;

const STORES = new Set(["database", "cache", "object-storage"]);
const COUNT = ["none", "one", "two", "three", "four", "five", "six"];
const count = (n: number) => COUNT[n] ?? `${n}`;

function list(names: string[], most = 8): string {
  const shown = names.length > most ? [...names.slice(0, most - 1), `${names.length - most + 1} others`] : names;
  return shown.length < 2 ? shown.join("") : `${shown.slice(0, -1).join(", ")} and ${shown[shown.length - 1]}`;
}

function group<T>(items: Iterable<T>, key: (item: T) => string): T[][] {
  return [...Map.groupBy(items, key).values()];
}

/** Where a resource stands. One without an address or a zone of its own is where its subnet is. */
function placesOf(model: Model, id: string): string[] {
  const found = zonesOf(model, id);
  const { parent } = model.get(id);
  return found.length || !parent ? found : zonesOf(model, parent);
}

/** Every zone the model names, in order. */
export function zones(model: Model): string[] {
  return [...new Set(model.doc.resources.map((r) => r.config.zone).filter((z): z is string => !!z))].sort();
}

/** The same document with a whole region as one single zone, also for what usually belongs to none. */
function asOneZone(model: Model, region: string): Model {
  const resources = model.doc.resources.map((r) => (regionOf(model, r.id) === region ? { ...r, config: { ...r.config, zone: region } } : r));
  return new Model({ ...model.doc, resources }, model.overrides);
}

/** Takes one zone away, or a whole region by its name, and works out what is left. The model itself is not altered. */
export function loseZone(given: Model, evaluations: ReadonlyMap<string, Evaluation>, zone: string): ZoneLoss {
  const region = regions(given).includes(zone);
  const model = region ? asOneZone(given, zone) : given;
  if (!zones(model).includes(zone)) throw new Error(`Unknown zone "${zone}"`);
  const name = (id: string) => model.get(id).name;
  const zoneOf = (n: NetworkInterface) => model.get(n.subnet).config.zone;

  const [lost, reduced, unplaced]: [string[], string[], string[]] = [[], [], []];
  /** The addresses that are left to each reduced resource. */
  const left = new Map<string, NetworkInterface[]>();
  for (const { id, config } of model.doc.resources) {
    const places = placesOf(model, id);
    if (!places.length) unplaced.push(id);
    if (!places.includes(zone)) continue;
    const nics = config.interfaces ?? [];
    const rest = nics.filter((n) => zoneOf(n) !== zone);
    // An address in a subnet without a zone is not known to be lost.
    if (rest.length && rest.length < nics.length) {
      reduced.push(id);
      left.set(id, rest);
    } else lost.push(id);
  }
  const gone = new Set(lost);
  const interfacesOf = (id: string) => left.get(id) ?? model.get(id).config.interfaces ?? [];

  /** The same document with fewer addresses, so that the evaluator can be asked about those that are left. */
  const copies = new Map<string, Model>();
  const only = (chosen: ReadonlyMap<string, NetworkInterface>): Model => {
    const key = [...chosen].map(([id, n]) => `${id}@${n.privateIp}`).join();
    let copy = copies.get(key);
    if (!copy) {
      const resources = model.doc.resources.map((r) => {
        const one = chosen.get(r.id);
        const interfaces = one ? [one] : left.get(r.id);
        return interfaces ? { ...r, config: { ...r.config, interfaces } } : r;
      });
      copies.set(key, (copy = new Model({ ...model.doc, resources }, model.overrides)));
    }
    return copy;
  };

  const judge = (f: Flow): Judged => {
    const before = evaluations.get(f.id) ?? evaluate(model, f.from, f.to, f.port);
    if (before.verdict === "blocked") return { state: "blocked", reason: before.summary };
    const ends = [...new Set([f.from, f.to])].filter((id) => gone.has(id));
    if (ends.length) return { state: "lost", because: ends[0], reason: `${list(ends.map(name))} ${ends.length > 1 ? "are both" : "is"} in ${zone}.` };

    // The evaluator reports one path even for a resource with several addresses, so each remaining pair is asked about by itself.
    const options = (id: string) => (interfacesOf(id).length > 1 ? interfacesOf(id) : [undefined]);
    const pairs = options(f.from).flatMap((a) => options(f.to).map((b) => [a, b] as const));
    const untouched = pairs.length === 1 && ![f.from, f.to, ...before.path].some((id) => left.has(id));
    const answers = pairs.map(([a, b]): Judged => {
      const chosen = new Map<string, NetworkInterface>();
      if (a) chosen.set(f.from, a);
      if (b) chosen.set(f.to, b);
      const e = untouched ? before : evaluate(only(chosen), f.from, f.to, f.port);
      const spared = [f.from, f.to].filter((id) => left.has(id)).map((id) => {
        const at = (id === f.from ? a : b) ?? left.get(id)![0]!;
        return `${name(id)} is left with its address in ${zoneOf(at) ?? name(at.subnet)}.`;
      });
      if (e.verdict === "blocked") return { state: "blocked", reason: [...spared, e.summary].join(" ") };
      const through = e.path.find((id) => gone.has(id));
      if (through) return { state: "lost", because: through, reason: `It goes through ${name(through)}, which is in ${zone}.` };
      return { state: e.verdict === "permitted" ? "works" : "undetermined", reason: [e.summary, ...spared].join(" ") };
    });
    const states = new Set(answers.map((x) => x.state));
    if (states.size === 1) {
      const reason = [...new Set(answers.map((x) => x.reason))];
      return { ...answers[0]!, reason: reason.length > 1 && pairs.length > 1 && !states.has("lost") ? `Every remaining address gets the same answer. ${reason[0]}` : reason[0]! };
    }
    if (!states.has("works") && !states.has("undetermined")) return answers.find((x) => x.state === "lost")!;
    return { state: "undetermined", reason: "The answer depends on which of the remaining addresses handles it." };
  };
  const flows = model.doc.flows.map((f): FlowLoss => ({ id: f.id, ...judge(f) }));
  const judged = new Map(flows.map((f) => [f.id, f]));

  const passes = (f: Flow): Answer => ({ works: "yes", undetermined: "maybe", lost: "no", blocked: "no" } as const)[judged.get(f.id)!.state];
  const asks = (id: string) => model.flowsFrom(id).filter((f) => f.kind === "request");
  const asked = (id: string) => model.flowsTo(id).filter((f) => f.kind === "request");
  const worst = (all: Answer[]): Answer => (all.includes("no") ? "no" : all.includes("maybe") ? "maybe" : "yes");
  const best = (all: Answer[]): Answer => (all.includes("yes") ? "yes" : all.includes("maybe") ? "maybe" : "no");

  /** Improves a first guess about every resource until nothing changes, so that services which ask each other are judged fairly. */
  const settle = (first: (id: string) => Answer, next: (id: string, known: (id: string) => Answer) => Answer) => {
    const answers = new Map(model.doc.resources.map((r) => [r.id, first(r.id)]));
    for (let changed = true; changed; ) {
      changed = false;
      for (const [id, old] of answers) {
        const answer = next(id, (x) => answers.get(x)!);
        if (answer === old) continue;
        answers.set(id, answer);
        changed = true;
      }
    }
    return (id: string) => answers.get(id)!;
  };
  /** Whether everything a request to this resource sets off can still be done. A balancer needs one target; anything else needs all it asks. */
  const finishes = settle(() => "yes", (id, known) => {
    const each = STORES.has(model.get(id).type) ? [] : asks(id).map((f) => worst([passes(f), known(f.to)]));
    return !each.length ? "yes" : model.get(id).type === "load-balancer" ? best(each) : worst(each);
  });
  /** Whether requests still find their way to this resource. */
  const reached = settle((id) => (asked(id).length ? "no" : "yes"), (id, known) => (asked(id).length ? best(asked(id).map((f) => worst([passes(f), known(f.from)]))) : "yes"));
  /** What stands in the way of finishing, down to where it began. */
  const obstacles = (id: string, seen = new Set<string>()): { because?: string; flow: Flow }[] => {
    if (seen.has(id)) return [];
    seen.add(id);
    return asks(id).flatMap((f) => (passes(f) === "no" ? [{ because: judged.get(f.id)!.because, flow: f }] : finishes(f.to) === "no" ? obstacles(f.to, seen) : []));
  };

  const findings: string[] = [];
  const present = model.doc.resources.filter((r) => !gone.has(r.id));
  const taken = lost.filter((id) => model.get(id).type !== "subnet");
  if (taken.length) findings.push(`Losing ${zone} takes ${list(taken.map(name))} with it.`);
  for (const id of reduced) findings.push(`${name(id)} keeps ${count(left.get(id)!.length)} of its ${count(model.get(id).config.interfaces!.length)} addresses.`);

  const services = present.filter((r) => !STORES.has(r.type) && !["load-balancer", "external-network"].includes(r.type) && asked(r.id).length);
  const stuck = services.filter((r) => finishes(r.id) === "no").map((r) => {
    const all = obstacles(r.id);
    const needs = [...new Set(all.flatMap((o) => o.because ?? []))];
    const refused = [...new Set(all.filter((o) => !o.because).map((o) => `${name(o.flow.from)} cannot reach ${name(o.flow.to)}`))];
    const why = [
      ...(needs.length ? [`it depends on ${list(needs.map(name))}, in ${zone}`] : []),
      ...(refused.length ? [`the rules mean that ${list(refused)}`] : []),
    ].join(", and ");
    return { id: r.id, name: r.name, why, caches: needs.filter((id) => model.get(id).type === "cache") };
  });
  for (const alike of group(stuck, (s) => s.why)) {
    const many = alike.length > 1;
    findings.push(`${list(alike.map((s) => s.name))} ${many ? "survive" : "survives"} but cannot finish a request: ${many ? alike[0]!.why.replace(/^it depends/, "they depend") : alike[0]!.why}.`);
  }
  const able = services.filter((r) => finishes(r.id) !== "no");
  const cutOff = able.filter((r) => reached(r.id) === "no").map((r) => r.name);
  if (cutOff.length) findings.push(`${list(cutOff)} ${cutOff.length > 1 ? "survive" : "survives"}, but no request can get there.`);
  const sure = (r: { id: string }) => worst([finishes(r.id), reached(r.id)]);
  const answering = able.filter((r) => sure(r) === "yes").map((r) => r.name);
  if (answering.length) findings.push(`${list(answering)} can still answer requests.`);

  for (const r of present) {
    if (r.type !== "load-balancer" || !asks(r.id).length) continue;
    const open = asks(r.id).filter((f) => passes(f) !== "no");
    findings.push(open.length ? `${r.name} can still send requests to ${count(open.length)} of its ${count(asks(r.id).length)} targets.` : `${r.name} survives but has nowhere to send a request.`);
  }

  // A bulk connection from one database to another is a copy being kept.
  const copiesKept = model.doc.flows.filter((f) => f.kind === "bulk" && model.get(f.from).type === "database" && model.get(f.to).type === "database");
  const promotions = copiesKept.filter((f) => gone.has(f.from) && !gone.has(f.to));
  // Whoever asks for an address is given one that answers.
  for (const n of present.filter((r) => r.type === "name-service")) {
    const doors = (n.relationships ?? []).filter((x) => x.kind === "leads-to").map((x) => x.target);
    const open = doors.filter((d) => !gone.has(d) && finishes(d) !== "no");
    if (doors.length > open.length) findings.push(open.length ? `${n.name} sends everybody to ${list(open.map(name))}, because ${list(doors.filter((d) => !open.includes(d)).map(name))} no longer ${doors.length - open.length > 1 ? "answer" : "answers"}.` : `${n.name} still answers, but has no door left to send anybody to.`);
  }
  for (const f of copiesKept) if (gone.has(f.to) && !gone.has(f.from)) findings.push(`${name(f.from)} carries on without its copy, ${name(f.to)}.`);
  for (const f of promotions) findings.push(`${name(f.to)}, which ${name(f.from)} copies to, is not in ${zone}${judged.get(f.id)!.state === "blocked" ? ", but the rules stop the copying" : ""}.`);

  const unknown: string[] = [];
  if (promotions.length) unknown.push(`Whether ${list([...new Set(promotions.map((f) => name(f.to)))])} can take over from ${list([...new Set(promotions.map((f) => name(f.from)))])}: the model shows where changes are copied, not how a replica is promoted or whether it is up to date.`);
  const caches = [...new Set(stuck.flatMap((s) => s.caches))];
  if (caches.length) unknown.push(`Whether a service could manage without ${list(caches.map(name))}: a request is taken to need everything its service asks for.`);
  const misled = stuck.filter((s) => asked(s.id).some((f) => model.get(f.from).type === "load-balancer" && passes(f) !== "no"));
  if (misled.length) unknown.push(`Whether requests are still sent to ${list(misled.map((s) => s.name))}: health checks are described in the model but not evaluated.`);
  unknown.push("How long failover takes: this compares before and after, and the model says nothing about the time between.");
  unknown.push(`Whether what is left has spare capacity for the work ${zone} was doing: the model holds no measure of load.`);
  if (unplaced.length) {
    // Those that carry traffic matter most here, so they are named first.
    const order = [...unplaced].sort((a, b) => Number(model.flowsOf(b).length > 0) - Number(model.flowsOf(a).length > 0));
    unknown.push(`Whether losing ${zone} affects ${list(order.map(name), 5)}: the model places ${unplaced.length > 1 ? "them" : "it"} in no zone.`);
  }
  const unsure = model.doc.flows.filter((f) => judged.get(f.id)!.state === "undetermined");
  for (const alike of group(unsure, (f) => judged.get(f.id)!.reason)) unknown.push(`Whether ${list(alike.map((f) => `${name(f.from)} can use ${name(f.to)}`), 4)}: ${judged.get(alike[0]!.id)!.reason}`);

  return { zone, lost, reduced, unplaced, flows, findings, unknown };
}
