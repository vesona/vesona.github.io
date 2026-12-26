import { cidrContains, contains, overlaps, parseCidr, parseIp } from "./cidr";
import type { Flow, Infrastructure, Resource, ResourceType } from "./types";

/** Indexed, read-only view of an infrastructure document with what-if overrides applied. */
export class Model {
  readonly byId: ReadonlyMap<string, Resource>;

  constructor(
    readonly doc: Infrastructure,
    /** Rule or route id -> whether it is in force. Missing means "as declared". */
    readonly overrides: ReadonlyMap<string, boolean> = new Map(),
  ) {
    this.byId = new Map(doc.resources.map((r) => [r.id, r]));
    this.flowIndex = { from: Map.groupBy(doc.flows, (f) => f.from), to: Map.groupBy(doc.flows, (f) => f.to) };
  }

  get(id: string): Resource {
    const found = this.byId.get(id);
    if (!found) throw new Error(`Unknown resource "${id}"`);
    return found;
  }

  ofType(type: ResourceType): Resource[] {
    return this.doc.resources.filter((r) => r.type === type);
  }

  inForce(item: { id: string; enabled?: boolean }): boolean {
    return this.overrides.get(item.id) ?? item.enabled !== false;
  }

  withOverrides(overrides: ReadonlyMap<string, boolean>): Model {
    return new Model(this.doc, overrides);
  }

  /** Every resource directly related to `id`: containment, attachments, associations and flows. */
  neighbours(id: string): ReadonlySet<string> {
    if (!this.adjacency) {
      this.adjacency = new Map(this.doc.resources.map((r) => [r.id, new Set<string>()]));
      for (const [a, b] of this.links()) {
        if (a === b) continue;
        this.adjacency.get(a)?.add(b);
        this.adjacency.get(b)?.add(a);
      }
    }
    return this.adjacency.get(id) ?? new Set();
  }

  private adjacency?: Map<string, Set<string>>;
  private linkCache?: [string, string][];
  private readonly flowIndex: { from: Map<string, Flow[]>; to: Map<string, Flow[]> };

  /** All structural links, as unordered pairs. */
  links(): [string, string][] {
    if (this.linkCache) return this.linkCache;
    const links: [string, string][] = [];
    for (const r of this.doc.resources) {
      const c = r.config;
      if (r.parent) links.push([r.id, r.parent]);
      if (c.routeTable) links.push([r.id, c.routeTable]);
      if (c.networkAcl) links.push([r.id, c.networkAcl]);
      if (c.vpc) links.push([r.id, c.vpc]);
      for (const p of c.permissions ?? []) if (this.inForce(p)) for (const id of [p.on, p.from]) if (id !== undefined) links.push([r.id, id]);
      if (c.tunnelTo) links.push([r.id, c.tunnelTo]);
      for (const sg of c.securityGroups ?? []) links.push([r.id, sg]);
      for (const nic of c.interfaces ?? []) if (nic.subnet !== r.parent) links.push([r.id, nic.subnet]);
      for (const route of c.routes ?? []) if (route.target !== "local" && this.inForce(route)) links.push([r.id, route.target]);
      for (const rel of r.relationships ?? []) links.push([r.id, rel.target]);
    }
    for (const f of this.doc.flows) links.push([f.from, f.to]);
    return (this.linkCache = links);
  }

  flowsFrom(id: string): Flow[] {
    return this.flowIndex.from.get(id) ?? [];
  }

  flowsTo(id: string): Flow[] {
    return this.flowIndex.to.get(id) ?? [];
  }

  flowsOf(id: string): Flow[] {
    return [...this.flowsFrom(id), ...this.flowsTo(id)];
  }

  /** Upstream and downstream flows reachable from `id`, each with its distance in hops. */
  dependencyChain(id: string): { resources: Map<string, number>; flows: Map<string, number> } {
    const resources = new Map([[id, 0]]);
    const flows = new Map<string, number>();
    for (const direction of ["down", "up"] as const) {
      let frontier = [id];
      for (let depth = 1; frontier.length; depth++) {
        const next: string[] = [];
        // Nothing is inferred beyond the internet: a call out to a partner is not the cause of a visit coming in.
        const from = frontier.filter((x) => x === id || this.get(x).type !== "external-network");
        for (const near of from) for (const f of direction === "down" ? this.flowsFrom(near) : this.flowsTo(near)) {
          const far = direction === "down" ? f.to : f.from;
          if (!flows.has(f.id)) flows.set(f.id, depth);
          if (!resources.has(far)) {
            resources.set(far, depth);
            next.push(far);
          }
        }
        frontier = next;
      }
    }
    return { resources, flows };
  }
}

/** Checks references and address plan. Returns human-readable problems; empty means valid. */
export function validate(doc: Infrastructure): string[] {
  const problems: string[] = [];
  const ids = new Map<string, Resource>();
  const itemIds = new Set<string>();
  const fail = (r: { id: string }, text: string) => problems.push(`${r.id}: ${text}`);

  for (const r of doc.resources) {
    if (ids.has(r.id)) fail(r, "duplicate resource id");
    ids.set(r.id, r);
  }
  const expect = (r: Resource, id: string | undefined, types: ResourceType[], label: string) => {
    if (id === undefined) return;
    const target = ids.get(id);
    if (!target) fail(r, `${label} refers to unknown resource "${id}"`);
    else if (!types.includes(target.type)) fail(r, `${label} "${id}" is a ${target.type}, expected ${types.join(" or ")}`);
  };
  const cidrOf = (r: Resource, text: string | undefined) => {
    if (text === undefined) return undefined;
    try {
      return parseCidr(text);
    } catch (error) {
      fail(r, (error as Error).message);
      return undefined;
    }
  };
  /** The same, for ranges that are reported where they belong. */
  const quietly = <T>(read: () => T): T | undefined => {
    try {
      return read();
    } catch {
      return undefined;
    }
  };
  const unique = (r: Resource, id: string) => {
    if (itemIds.has(id)) fail(r, `duplicate rule or route id "${id}"`);
    itemIds.add(id);
  };

  for (const r of doc.resources) {
    const c = r.config;
    expect(r, r.parent, ["vpc", "subnet"], "parent");
    expect(r, c.vpc, ["vpc"], "vpc");
    expect(r, c.tunnelTo, ["vpn-gateway"], "tunnelTo");
    expect(r, c.routeTable, ["route-table"], "routeTable");
    expect(r, c.networkAcl, ["network-acl"], "networkAcl");
    for (const sg of c.securityGroups ?? []) expect(r, sg, ["security-group"], "securityGroups");
    for (const rel of r.relationships ?? []) {
      if (!ids.has(rel.target)) fail(r, `relationship refers to unknown resource "${rel.target}"`);
    }
    for (const route of c.routes ?? []) {
      unique(r, route.id);
      if (route.target !== "local") {
        expect(r, route.target, ["internet-gateway", "nat-gateway", "vpc-endpoint", "vpn-gateway"], `route ${route.id}`);
      }
      if (!route.destination.startsWith("prefix:")) cidrOf(r, route.destination);
    }
    for (const p of c.permissions ?? []) {
      unique(r, p.id);
      const [need, not] = r.type === "identity-role" ? (["on", "from"] as const) : (["from", "on"] as const);
      if (p[need] === undefined || p[not] !== undefined) fail(r, `permission ${p.id} must name a resource in "${need}", and none in "${not}"`);
      else if (!ids.has(p[need]!)) fail(r, `permission ${p.id} refers to unknown resource "${p[need]}"`);
    }
    for (const rule of [...(c.ingress ?? []), ...(c.egress ?? [])]) {
      unique(r, rule.id);
      if (rule.peer.startsWith("sg:")) expect(r, rule.peer.slice(3), ["security-group"], `rule ${rule.id}`);
      else cidrOf(r, rule.peer);
      if (rule.ports[0] > rule.ports[1]) fail(r, `rule ${rule.id} has an inverted port range`);
    }
    for (const list of [c.inbound ?? [], c.outbound ?? []]) {
      const numbers = new Set<number>();
      for (const rule of list) {
        unique(r, rule.id);
        cidrOf(r, rule.cidr);
        if (numbers.has(rule.number)) fail(r, `duplicate ACL rule number ${rule.number}`);
        numbers.add(rule.number);
      }
    }
    if (r.type === "vpc") cidrOf(r, c.cidr);
    if (r.type === "subnet") {
      const own = cidrOf(r, c.cidr);
      const vpc = ids.get(r.parent ?? "");
      if (vpc?.type !== "vpc") fail(r, "a subnet must have a VPC parent");
      else {
        const whole = vpc.config.cidr ? quietly(() => parseCidr(vpc.config.cidr!)) : undefined;
        if (own && whole && !cidrContains(whole, own)) fail(r, "CIDR is outside its VPC");
      }
      if (!c.routeTable) fail(r, "a subnet must name its route table");
    }
    for (const nic of c.interfaces ?? []) {
      expect(r, nic.subnet, ["subnet"], "interface");
      const subnet = ids.get(nic.subnet)?.config.cidr;
      const [block, address] = [subnet ? quietly(() => parseCidr(subnet)) : undefined, quietly(() => parseIp(nic.privateIp))];
      if (address === undefined) fail(r, `"${nic.privateIp}" is not an address`);
      else if (block && !contains(block, address)) fail(r, `address ${nic.privateIp} is outside ${nic.subnet} (${subnet})`);
    }
  }
  const subnets = doc.resources.flatMap((r) => {
    const block = r.type === "subnet" && r.config.cidr ? quietly(() => parseCidr(r.config.cidr!)) : undefined;
    return block ? [{ r, block }] : [];
  });
  subnets.forEach((a, i) =>
    subnets.slice(i + 1).forEach((b) => {
      if (overlaps(a.block, b.block)) fail(a.r, `CIDR overlaps ${b.r.id}`);
    }),
  );
  const addresses = new Set<string>();
  for (const r of doc.resources)
    for (const nic of r.config.interfaces ?? []) {
      if (addresses.has(nic.privateIp)) fail(r, `address ${nic.privateIp} is used twice`);
      addresses.add(nic.privateIp);
    }
  for (const f of doc.flows) {
    if (!ids.has(f.from)) problems.push(`flow ${f.id}: unknown source "${f.from}"`);
    if (!ids.has(f.to)) problems.push(`flow ${f.id}: unknown destination "${f.to}"`);
  }
  return problems;
}
