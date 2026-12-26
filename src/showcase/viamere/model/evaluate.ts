import { contains, isPrivateRange, parseCidr, parseIp } from "./cidr";
import type { Model } from "./model";
import { isManaged, networkOf, onPremises } from "./places";
import type { AclRule, NetworkInterface, Resource, Route, SecurityRule, Unread } from "./types";

/**
 * Connectivity evaluation for the supported subset of the network model:
 * IPv4, TCP, route tables, stateful security groups, stateless network ACLs,
 * internet gateways, NAT gateways, gateway endpoints, and a VPN tunnel between
 * two networks. A company's own network is judged by the same questions, with
 * its firewall in place of the security groups. That firewall stands between
 * its segments, so it never sees what stays within one.
 *
 * Services the provider runs are in no network of the customer's. For them the
 * question is not which way leads there but who may: `evaluateService`.
 *
 * The evaluator never guesses. Anything that depends on information the model
 * does not hold becomes "undetermined", with the reason attached.
 */

export type Verdict = "permitted" | "blocked" | "undetermined";
export type StepResult = "pass" | "block" | "unknown" | "info";
export type Stage = "endpoint" | "security-group" | "network-acl" | "route" | "gateway" | "listener" | "authorization";

export interface Step {
  stage: Stage;
  result: StepResult;
  /** The resource that made the decision. */
  resource: string;
  title: string;
  detail: string;
  /** Id of the route or rule that decided, when there is one. */
  rule?: string;
  /** Where on the journey the decision is made. */
  where: "source" | "gateway" | "destination";
}

export interface Evaluation {
  from: string;
  to: string;
  port: number;
  /** The caller's address, when a specific one was asked about. */
  address?: string;
  verdict: Verdict;
  summary: string;
  /** Resources the traffic physically passes through, in order, up to the deciding point. */
  path: string[];
  steps: Step[];
}

type Match = "yes" | "no" | "maybe";
type Range = [number, number];

/** A concrete address, any public address, or a managed service's address range. */
type Address = { kind: "ip"; ip: string } | { kind: "any-public" } | { kind: "service"; service: string; prefix: string };

const EPHEMERAL: Range = [1024, 65535];

const describe = (a: Address) => (a.kind === "ip" ? a.ip : a.kind === "any-public" ? "a public address" : `${a.service} (${a.prefix})`);
const portText = ([from, to]: Range) => (from === 0 && to === 65535 ? "all ports" : from === to ? `port ${from}` : `ports ${from}-${to}`);

function matchCidr(cidrText: string, address: Address): Match {
  const cidr = parseCidr(cidrText);
  if (cidr.bits === 0) return "yes";
  if (address.kind === "ip") return contains(cidr, parseIp(address.ip)) ? "yes" : "no";
  if (address.kind === "service") {
    return contains(cidr, parseCidr(address.prefix).base) ? "yes" : "no";
  }
  // An unspecified public address can never sit in a private range, but may sit in a narrower public one.
  return isPrivateRange(cidr) ? "no" : "maybe";
}

function matchPorts(rule: Range, wanted: Range): Match {
  if (rule[0] <= wanted[0] && rule[1] >= wanted[1]) return "yes";
  return rule[1] < wanted[0] || rule[0] > wanted[1] ? "no" : "maybe";
}

const isFirewall = (sg: Resource) => sg.form === "firewall";

const both = (a: Match, b: Match): Match => (a === "no" || b === "no" ? "no" : a === "maybe" || b === "maybe" ? "maybe" : "yes");

class Trace {
  readonly steps: Step[] = [];
  readonly path: string[] = [];
  where: Step["where"] = "source";

  constructor(readonly model: Model) {}

  /** Records a step; returns false when evaluation must stop. */
  add(step: Omit<Step, "where">): boolean {
    this.steps.push({ ...step, where: this.where });
    return step.result !== "block";
  }

  hop(id: string) {
    if (this.path[this.path.length - 1] !== id) this.path.push(id);
  }

  groups(owner: Resource, direction: "ingress" | "egress", peer: Address, other: Resource | undefined, port: number): boolean {
    const peerGroups = other?.config.securityGroups ?? [];
    /** The other end may belong to groups nobody could read. */
    const hidden = other?.config.unread?.[0];
    const ids = owner.config.securityGroups ?? [];
    const word = direction === "ingress" ? "inbound" : "outbound";
    if (!ids.length) {
      const unread = owner.config.unread?.find((u) => !u.direction || u.direction === word);
      if (unread) return this.unsure("security-group", owner, unread, `So ${word} filtering cannot be evaluated.`);
      return this.add({ stage: "security-group", result: "unknown", resource: owner.id, title: "No security group in the model", detail: `${owner.name} declares no security group, so ${word} filtering cannot be evaluated.` });
    }
    let possible: { sg: Resource; rule: SecurityRule } | undefined;
    for (const id of ids) {
      const sg = this.model.get(id);
      for (const rule of sg.config[direction] ?? []) {
        if (!this.model.inForce(rule)) continue;
        const who: Match = rule.peer.startsWith("sg:") ? (peerGroups.includes(rule.peer.slice(3)) ? "yes" : hidden ? "maybe" : "no") : matchCidr(rule.peer, peer);
        const match = both(who, matchPorts(rule.ports, [port, port]));
        if (match === "yes") {
          const from = rule.peer.startsWith("sg:") ? `members of ${this.model.get(rule.peer.slice(3)).name}` : rule.peer;
          return this.add({ stage: "security-group", result: "pass", resource: id, rule: rule.id, title: `${sg.name} allows ${word} ${port}`, detail: `A rule allows ${portText(rule.ports)} ${direction === "ingress" ? "from" : "to"} ${from}. Replies are allowed automatically because ${isFirewall(sg) ? "the firewall remembers the connection" : "security groups are stateful"}.` });
        }
        if (match === "maybe") possible ??= { sg, rule };
      }
    }
    if (possible?.rule.peer.startsWith("sg:")) return this.unsure("security-group", other!, hidden!, `${possible.sg.name} allows members of ${this.model.get(possible.rule.peer.slice(3)).name}, and ${other!.name} may be one.`);
    if (possible) {
      return this.add({ stage: "security-group", result: "unknown", resource: possible.sg.id, rule: possible.rule.id, title: `${possible.sg.name} depends on the address`, detail: `Only ${possible.rule.peer} may use port ${port}. "Public Internet" stands for any address, so the answer depends on which one is calling.` });
    }
    // Groups only ever allow, so a rule nobody could read can turn a refusal into a yes, and never the other way round.
    for (const r of [...ids.map((id) => this.model.get(id)), owner]) {
      const unread = r.config.unread?.find((u) => !u.direction || u.direction === word);
      if (unread) return this.unsure("security-group", r, unread, `Nothing that is known allows ${word} port ${port}, but this could.`);
    }
    const sg = this.model.get(ids[0]!);
    return this.add({ stage: "security-group", result: "block", resource: sg.id, title: `${sg.name} has no matching ${word} rule`, detail: `${isFirewall(sg) ? "The office firewall refuses whatever it has no rule for." : "Security groups only hold allow rules."} Nothing allows port ${port} ${direction === "ingress" ? "from" : "to"} ${describe(peer)}, so the traffic is dropped.` });
  }

  /** Records that something nobody could read may decide this. */
  private unsure(stage: Stage, holder: Resource, unread: Unread, why: string): boolean {
    return this.add({ stage, result: "unknown", resource: holder.id, title: `${holder.name} holds more than is known here`, detail: `${/[.!?]$/.test(unread.note) ? unread.note : `${unread.note}.`} ${why}` });
  }

  acl(subnetId: string, direction: "inbound" | "outbound", peer: Address, ports: Range, reply = false): boolean {
    const subnet = this.model.get(subnetId);
    const aclId = subnet.config.networkAcl;
    const verb = direction === "inbound" ? "entering" : "leaving";
    const what = reply ? `the reply ${verb} ${subnet.name}` : `traffic ${verb} ${subnet.name}`;
    if (!aclId) return true; // The default ACL allows everything; not worth a step.
    const acl = this.model.get(aclId);
    const rules = [...(acl.config[direction] ?? [])].filter((r) => this.model.inForce(r)).sort((a, b) => a.number - b.number);
    // Rules are read in order, so one that could not be read matters only to what comes after it.
    const unread = (acl.config.unread ?? []).filter((u) => !u.direction || u.direction === direction).sort((a, b) => (a.number ?? 0) - (b.number ?? 0))[0];
    for (const rule of rules as AclRule[]) {
      const match = both(matchCidr(rule.cidr, peer), matchPorts(rule.ports, ports));
      if (match === "no") continue;
      if (unread && (unread.number ?? 0) < rule.number) break;
      if (match === "maybe") {
        return this.add({ stage: "network-acl", result: "unknown", resource: aclId, rule: rule.id, title: `${acl.name} rule ${rule.number} may apply`, detail: `Rule ${rule.number} covers ${rule.cidr}, ${portText(rule.ports)}. Whether ${what} matches depends on the exact address or port.` });
      }
      const allowed = rule.action === "allow";
      return this.add({ stage: "network-acl", result: allowed ? "pass" : "block", resource: aclId, rule: rule.id, title: `${acl.name} rule ${rule.number} ${allowed ? "allows" : "denies"} ${reply ? "the reply" : "it"}`, detail: `First match for ${what}: ${rule.action} ${portText(rule.ports)} ${direction === "inbound" ? "from" : "to"} ${rule.cidr}.${reply ? " Network ACLs are stateless, so replies are checked too." : ""}` });
    }
    if (unread) return this.unsure("network-acl", acl, unread, `It may decide on ${what} before any rule that is known does.`);
    return this.add({ stage: "network-acl", result: "block", resource: aclId, title: `${acl.name} has no matching rule`, detail: `No rule matches ${what} on ${portText(ports)}, so the implicit final deny applies.` });
  }

  route(subnetId: string, to: Address): Route | undefined {
    const subnet = this.model.get(subnetId);
    const table = this.model.get(subnet.config.routeTable!);
    let best: Route | undefined;
    let bestBits = -1;
    for (const route of table.config.routes ?? []) {
      if (!this.model.inForce(route)) continue;
      let bits = -1;
      if (route.destination.startsWith("prefix:")) {
        if (to.kind === "service" && route.destination === `prefix:${to.service}`) bits = parseCidr(to.prefix).bits;
      } else if (matchCidr(route.destination, to) === "yes") {
        bits = parseCidr(route.destination).bits;
      }
      if (bits > bestBits) [best, bestBits] = [route, bits];
    }
    // The most specific route wins. One that could not be read counts wherever it might be more specific than the best that is known.
    const unread = table.config.unread?.find((u) => (u.destination ? matchCidr(u.destination, to) !== "no" && parseCidr(u.destination).bits > bestBits : best?.target !== "local"));
    if (unread) {
      this.unsure("route", table, unread, `Traffic from ${subnet.name} to ${describe(to)} may go that way.`);
      return undefined;
    }
    if (!best) {
      this.add({ stage: "route", result: "block", resource: table.id, title: `${table.name} has no route`, detail: `Nothing in the table for ${subnet.name} covers ${describe(to)}, so the packet has nowhere to go.` });
      return undefined;
    }
    const target = best.target === "local" ? onPremises(this.model, subnetId) ? "delivery inside the company's own network" : "delivery inside the VPC" : this.model.get(best.target).name;
    this.add({ stage: "route", result: "pass", resource: table.id, rule: best.id, title: `${table.name} sends it to ${best.target === "local" ? "local" : target}`, detail: `Most specific match for ${describe(to)} is ${best.destination}, which leads to ${target}.` });
    return best;
  }
}

const isEndpoint = (r: Resource) => r.type === "external-network" || r.type === "object-storage" || !!r.config.listeners || !!r.config.portsUnknown;

/** The port a connection to `to` would normally use. */
export function defaultPort(to: Resource): number {
  return to.config.listeners?.[0]?.port ?? 443;
}

function evaluatePair(model: Model, src: Resource, srcNic: NetworkInterface | undefined, dst: Resource, dstNic: NetworkInterface | undefined, port: number, address?: string): Trace {
  const t = new Trace(model);
  const ports: Range = [port, port];
  t.hop(src.id);
  if (!srcNic) t.where = "gateway";

  // Which address does the source actually dial?
  /** Between two machines in one segment of an office, no firewall is asked. */
  const besides = !!srcNic && srcNic.subnet === dstNic?.subnet && onPremises(model, srcNic.subnet);
  const viaPublic = !srcNic || dst.type === "external-network" || dst.type === "object-storage" || !!dst.config.internetFacing;
  let target: Address;
  if (dst.type === "external-network") target = { kind: "any-public" };
  else if (dst.type === "object-storage") target = { kind: "service", service: dst.config.service!, prefix: dst.config.servicePrefix! };
  else if (!viaPublic) target = { kind: "ip", ip: dstNic!.privateIp };
  else if (dstNic!.publicIp) target = { kind: "ip", ip: dstNic!.publicIp };
  else {
    const front = model.doc.flows.find((f) => f.to === dst.id && model.get(f.from).config.internetFacing);
    t.add({ stage: "endpoint", result: "block", resource: dst.id, title: `${dst.name} has no public address`, detail: `It only has ${dstNic!.privateIp}, which is not reachable from the internet.${front ? ` Clients reach it indirectly, through ${model.get(front.from).name}.` : ""}` });
    return t;
  }

  /** The address the destination sees; NAT rewrites it. */
  let seen: Address = srcNic ? { kind: "ip", ip: srcNic.privateIp } : address ? { kind: "ip", ip: address } : { kind: "any-public" };

  // Leaving the source.
  if (srcNic) {
    // A rule cannot name a group in a network at the other end of a tunnel, only its addresses.
    const near = !viaPublic && networkOf(model, src.id) === networkOf(model, dst.id) ? dst : undefined;
    if (!besides && !t.groups(src, "egress", target, near, port)) return t;
    if (!viaPublic && dstNic!.subnet === srcNic.subnet) {
      t.add({ stage: "route", result: "info", resource: srcNic.subnet, title: "Same subnet", detail: besides ? "Traffic inside one segment is delivered directly. The office firewall stands between the segments and never sees it, so none of its rules apply." : "Traffic inside one subnet is delivered directly. No route or network ACL is consulted." });
    } else {
      if (!t.acl(srcNic.subnet, "outbound", target, ports)) return t;
      const route = t.route(srcNic.subnet, target);
      if (!route) return t;
      const gateway = route.target === "local" ? undefined : model.get(route.target);
      // Without a tunnel, a private address in another network leads nowhere: the internet does not carry such addresses.
      if (target.kind === "ip" && !viaPublic && gateway && gateway.type !== "vpn-gateway") {
        t.add({ stage: "gateway", result: "block", resource: gateway.id, title: "A private address leads nowhere out there", detail: `${target.ip} is a private address in another network. The internet does not carry such addresses, so the traffic is dropped once it leaves through ${gateway.name}.` });
        return t;
      }
      if (gateway?.type === "vpn-gateway") {
        const far = model.get(gateway.config.tunnelTo!);
        t.hop(gateway.id);
        t.where = "gateway";
        if (gateway.form === "peering") t.add({ stage: "gateway", result: "pass", resource: gateway.id, title: `${gateway.name} carries it across`, detail: `It goes to ${far.name} over the provider's own lines, encrypted, and never crosses the public internet. The private addresses stay as they are.` });
        else t.add({ stage: "gateway", result: "pass", resource: gateway.id, title: `${gateway.name} encrypts it`, detail: `It travels through the tunnel to ${far.name}. The tunnel crosses the internet, but nobody on the way can read it, and the private addresses stay as they are.` });
        t.hop(far.id);
        if (viaPublic || far.config.vpc !== networkOf(model, dst.id)?.id) {
          t.add({ stage: "gateway", result: "block", resource: far.id, title: `${far.name} leads to another network`, detail: `${dst.name} does not stand in the network at the other end of the tunnel.` });
          return t;
        }
        // A tunnel carries both ways, but each side needs a route that points into it.
        t.where = "destination";
        if (dstNic) {
          const back = t.route(dstNic.subnet, seen);
          if (!back) return t;
          if (back.target !== far.id) {
            t.add({ stage: "route", result: "block", resource: model.get(dstNic.subnet).config.routeTable!, title: "The answer would go another way", detail: `Replies to ${srcNic.privateIp} are not sent back into the tunnel, so they never arrive.` });
            return t;
          }
        }
      } else if (gateway?.type === "vpc-endpoint") {
        t.hop(gateway.id);
        t.where = "gateway";
        t.add({ stage: "gateway", result: "pass", resource: gateway.id, title: `${gateway.name} keeps it private`, detail: "The endpoint carries this traffic to the storage service without crossing the public internet." });
      } else if (gateway?.type === "nat-gateway") {
        const nat = gateway.config.interfaces![0]!;
        const crosses = nat.subnet !== srcNic.subnet;
        if (crosses && !t.acl(nat.subnet, "inbound", seen, ports)) return t;
        t.hop(gateway.id);
        t.where = "gateway";
        t.add({ stage: "gateway", result: "pass", resource: gateway.id, title: `${gateway.name} rewrites the source`, detail: `${srcNic.privateIp} becomes ${nat.publicIp}. Replies can return, but nothing outside can start a connection through it.` });
        if (!t.acl(nat.subnet, "outbound", target, ports)) return t;
        const onward = t.route(nat.subnet, target);
        if (!onward) return t;
        const igw = onward.target === "local" ? undefined : model.get(onward.target);
        if (igw?.type !== "internet-gateway") {
          t.add({ stage: "gateway", result: "block", resource: gateway.id, title: "NAT gateway has no internet route", detail: "A NAT gateway must sit in a subnet whose route table leads to an internet gateway." });
          return t;
        }
        t.hop(igw.id);
        if (!t.acl(nat.subnet, "inbound", target, EPHEMERAL, true)) return t;
        if (crosses && !t.acl(nat.subnet, "outbound", seen, EPHEMERAL, true)) return t;
        seen = { kind: "ip", ip: nat.publicIp! };
      } else if (gateway?.type === "internet-gateway") {
        if (!srcNic.publicIp) {
          t.add({ stage: "gateway", result: "block", resource: gateway.id, title: "No public address to send from", detail: `${src.name} only has ${srcNic.privateIp}. An internet gateway cannot forward traffic from a private address without NAT.` });
          return t;
        }
        t.hop(gateway.id);
        t.where = "gateway";
        t.add({ stage: "gateway", result: "pass", resource: gateway.id, title: `${gateway.name} forwards it`, detail: `${src.name} leaves as ${srcNic.publicIp}.` });
        seen = { kind: "ip", ip: srcNic.publicIp };
      }
    }
  }

  // Destinations outside the VPC.
  if (dst.type === "external-network" || dst.type === "object-storage") {
    if (srcNic && !t.acl(srcNic.subnet, "inbound", target, EPHEMERAL, true)) return t;
    t.hop(dst.id);
    t.where = "destination";
    if (dst.type === "external-network") {
      t.add({ stage: "endpoint", result: "info", resource: dst.id, title: "Reaches the public internet", detail: "The path out of the network is evaluated. What the remote host does with the request is outside the model." });
    } else {
      t.add({ stage: "authorization", result: "unknown", resource: dst.id, title: "Authorization is not modeled", detail: "A network path exists, but object storage also checks identity and bucket policies on every request. Those are not evaluated here." });
    }
    return t;
  }

  // Arriving at the destination.
  const nic = dstNic!;
  if (viaPublic) {
    const back = t.route(nic.subnet, seen);
    if (!back) return t;
    const igw = back.target === "local" ? undefined : model.get(back.target);
    if (igw?.type !== "internet-gateway") {
      t.add({ stage: "gateway", result: "block", resource: nic.subnet, title: "Not a public subnet", detail: "The subnet's route table does not lead to an internet gateway, so its public address cannot be used." });
      return t;
    }
    t.hop(igw.id);
    t.add({ stage: "gateway", result: "pass", resource: igw.id, title: `${igw.name} admits it to the ${onPremises(model, nic.subnet) ? "office" : "VPC"}`, detail: `It maps ${nic.publicIp} to ${nic.privateIp}. ${onPremises(model, nic.subnet) ? "It forwards what arrives. The firewall decides." : "The gateway itself filters nothing."}` });
  }
  t.where = "destination";
  const crossesSubnet = viaPublic || nic.subnet !== srcNic!.subnet;
  if (crossesSubnet && !t.acl(nic.subnet, "inbound", seen, ports)) return t;
  if (!besides && !t.groups(dst, "ingress", seen, !viaPublic && networkOf(model, src.id) === networkOf(model, dst.id) ? src : undefined, port)) return t;
  t.hop(dst.id);
  const listener = dst.config.listeners?.find((l) => l.port === port);
  if (!listener && dst.config.portsUnknown) t.add({ stage: "listener", result: "unknown", resource: dst.id, title: `Nobody knows what ${dst.name} listens on`, detail: `The network rules allow it. Whether a program answers on ${port} is not stated${dst.config.listeners?.length ? `, only that one does on ${dst.config.listeners.map((l) => l.port).join(", ")}` : ""}.` });
  else if (!listener) {
    t.add({ stage: "listener", result: "block", resource: dst.id, title: `Nothing listens on ${port}`, detail: `The network rules allow it, but ${dst.name} only accepts ${(dst.config.listeners ?? []).map((l) => l.port).join(", ") || "no inbound connections"}.` });
    return t;
  }
  else t.add({ stage: "listener", result: "pass", resource: dst.id, title: `${dst.name} accepts ${port}`, detail: listener.label });
  if (crossesSubnet) {
    if (!t.acl(nic.subnet, "outbound", seen, EPHEMERAL, true)) return t;
    if (srcNic && !t.acl(srcNic.subnet, "inbound", target, EPHEMERAL, true)) return t;
  }
  return t;
}

/** Whether a permission decides about a service: the provider runs it, or it says for itself who may use it. */
const byPermission = (r: Resource) => isManaged(r) || (r.type === "object-storage" && !!r.config.permissions);

/**
 * Whether one service may use another. Everybody can call the provider's
 * address, so no route and no firewall is asked. Each request is signed, and
 * refused unless a role of the caller's or the service itself allows it.
 */
function evaluateService(model: Model, src: Resource, dst: Resource, port: number): Trace {
  const t = new Trace(model);
  t.hop(src.id);
  if (src.type === "function" && dst.type === "external-network") {
    t.where = "gateway";
    t.hop(dst.id);
    t.add({ stage: "endpoint", result: "pass", resource: dst.id, title: "Reaches the public internet", detail: `A function that stands in no private network can call the internet as it likes. What the remote host does with the request is outside the model.` });
    return t;
  }
  t.where = "destination";
  if (dst.type === "external-network") {
    t.add({ stage: "authorization", result: "block", resource: src.id, title: `${src.name} calls nobody outside`, detail: "It keeps things or hands them on within the provider's cloud. It has no way to call an address on the internet." });
    return t;
  }
  const listens = () => {
    const listener = dst.config.listeners?.find((l) => l.port === port);
    // Storage is reached over HTTPS, whether the document says so or not.
    if (!listener && dst.type === "object-storage" && port === 443) return true;
    if (!listener) return t.add({ stage: "listener", result: "block", resource: dst.id, title: `Nothing listens on ${port}`, detail: `The provider answers for ${dst.name} on ${(dst.config.listeners ?? []).map((l) => l.port).join(", ") || "no port"} only.` });
    return t.add({ stage: "listener", result: "pass", resource: dst.id, title: `${dst.name} accepts ${port}`, detail: listener.label });
  };
  if (dst.type === "content-delivery") {
    t.hop(dst.id);
    if (listens()) t.add({ stage: "authorization", result: "pass", resource: dst.id, title: "Open to everybody", detail: `${dst.name} is there to answer anyone who asks. What stands behind it is another matter.` });
    return t;
  }
  const known = src.type === "external-network" || byPermission(src);
  if (!known) {
    t.add({ stage: "authorization", result: "unknown", resource: dst.id, title: "Authorization is not modeled", detail: `${src.name} stands in a private network. What it may do with the provider's services is not stated here.` });
    return t;
  }
  const name = (id: string) => model.get(id).name;
  /** A queue calls nobody. The provider fetches from it on behalf of the function, with the function's own role. */
  const fetched = src.type === "queue" && dst.type === "function";
  const [holder, about] = fetched ? [dst, src] : [src, dst];
  const roles = (holder.relationships ?? []).filter((x) => x.kind === "assumes" && model.get(x.target).type === "identity-role").map((x) => model.get(x.target));
  for (const role of roles) for (const p of role.config.permissions ?? []) {
    if (p.on !== about.id || !model.inForce(p)) continue;
    t.hop(dst.id);
    t.add({ stage: "authorization", result: "pass", resource: role.id, rule: p.id, title: `${role.name} allows it`, detail: `${holder.name} has this role, and whoever has it may ${p.action}.${fetched ? ` The provider takes messages out of ${src.name} on its behalf, so it is the function that needs the permission.` : ""}` });
    listens();
    return t;
  }
  if (!fetched) for (const p of dst.config.permissions ?? []) {
    // A permission for the whole internet is one for everybody.
    if (!model.inForce(p) || (p.from !== src.id && model.get(p.from!).type !== "external-network")) continue;
    t.hop(dst.id);
    t.add({ stage: "authorization", result: "pass", resource: dst.id, rule: p.id, title: `${dst.name} lets ${name(p.from!)} in`, detail: `It says for itself that ${name(p.from!)} may ${p.action}.` });
    listens();
    return t;
  }
  const [first] = roles;
  t.add(src.type === "external-network"
    ? { stage: "authorization", result: "block", resource: dst.id, title: `${dst.name} answers no strangers`, detail: "The provider's address can be called from anywhere, but every request has to be signed by somebody who is allowed to make it. A stranger's is refused." }
    : { stage: "authorization", result: "block", resource: first?.id ?? dst.id, title: first ? `${first.name} does not allow it` : `${dst.name} does not allow it`, detail: `Nothing says that ${holder.name} may use ${about.name}, and whatever is not allowed is refused. No network rule is involved.` });
  return t;
}

function verdictOf(steps: Step[]): Verdict {
  if (steps.some((s) => s.result === "block")) return "blocked";
  return steps.some((s) => s.result === "unknown") ? "undetermined" : "permitted";
}

export function evaluate(model: Model, fromId: string, toId: string, port?: number, options: { address?: string } = {}): Evaluation {
  // Only an external network stands for many callers; everything else already has an address.
  const address = model.get(fromId).type === "external-network" ? options.address : undefined;
  const from = model.get(fromId);
  const to = model.get(toId);
  const wanted = port ?? defaultPort(to);
  const finish = (verdict: Verdict, summary: string, path: string[], steps: Step[]): Evaluation => ({ from: fromId, to: toId, port: wanted, address, verdict, summary, path, steps });

  for (const r of [from, to]) {
    if (!isEndpoint(r)) {
      const title = `${r.name} is not a network endpoint`;
      return finish("undetermined", `${title}.`, [], [{ where: "source", stage: "endpoint", result: "unknown", resource: r.id, title, detail: "It shapes, stores or governs traffic but does not open or accept connections in this model. Pick a workload, a data store or the internet." }]);
    }
  }
  if (from === to) {
    return finish("undetermined", "Choose two different resources.", [], [{ where: "source", stage: "endpoint", result: "unknown", resource: from.id, title: "Same resource", detail: "Traffic within one resource never reaches the network model." }]);
  }
  if (from.type === "table") {
    return finish("undetermined", `${from.name} does not open connections.`, [], [{ where: "source", stage: "endpoint", result: "unknown", resource: from.id, title: "A table does not dial out", detail: "It answers questions. This model does not include any behavior where it starts one." }]);
  }
  if (from.type === "object-storage") {
    return finish("undetermined", `${from.name} does not open connections.`, [], [{ where: "source", stage: "endpoint", result: "unknown", resource: from.id, title: "Storage does not dial out", detail: "Object storage answers requests. This model does not include any behavior where it starts one." }]);
  }

  if (byPermission(from) || byPermission(to)) {
    const t = evaluateService(model, from, to, wanted);
    const verdict = verdictOf(t.steps);
    const decisive = t.steps.find((s) => s.result === (verdict === "blocked" ? "block" : "unknown"));
    return finish(verdict, verdict === "permitted" ? `${from.name} can reach ${to.name} on port ${wanted}.` : `${decisive!.title}.`, t.path, t.steps);
  }

  // A resource with several interfaces is evaluated on every pair; disagreement is reported, not hidden.
  const nics = (r: Resource) => (r.config.interfaces?.length ? r.config.interfaces : [undefined]);
  const traces = nics(from).flatMap((a) => nics(to).map((b) => evaluatePair(model, from, a, to, b, wanted, address)));
  const verdicts = new Set(traces.map((t) => verdictOf(t.steps)));
  const zoneOf = (id: string) => (id ? model.get(id).config.zone : undefined);
  const sameZone = nics(from).flatMap((a) => nics(to).map((b) => !!a && !!b && zoneOf(a.subnet) === zoneOf(b.subnet)));
  const chosen = traces[Math.max(0, sameZone.indexOf(true))]!;

  if (verdicts.size > 1) {
    const step: Step = { where: "source", stage: "endpoint", result: "unknown", resource: from.id, title: "Differs between zones", detail: "This resource has an interface in more than one subnet, and they do not all get the same answer." };
    return finish("undetermined", "The answer depends on which availability zone handles the request.", chosen.path, [...chosen.steps, step]);
  }
  const verdict = verdictOf(chosen.steps);
  const decisive = chosen.steps.find((s) => s.result === (verdict === "blocked" ? "block" : "unknown"));
  const summary = verdict === "permitted" ? `${from.name} can reach ${to.name} on port ${wanted}.` : `${decisive!.title}.`;
  return finish(verdict, summary, chosen.path, chosen.steps);
}
