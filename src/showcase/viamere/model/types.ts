/** Types for the Viamere infrastructure model. The JSON contract is src/data/infrastructure.schema.json. */

export type District = "network" | "compute" | "data" | "security";

export type ResourceType =
  | "external-network"
  | "vpc"
  | "subnet"
  | "internet-gateway"
  | "route-table"
  | "nat-gateway"
  | "network-acl"
  | "vpc-endpoint"
  | "vpn-gateway"
  | "load-balancer"
  | "workstations"
  | "virtual-machine"
  | "container-service"
  | "database"
  | "cache"
  | "block-volume"
  | "object-storage"
  | "backup-vault"
  | "security-group"
  | "identity-role"
  | "encryption-key"
  | "content-delivery"
  | "function"
  | "queue"
  | "event-bus"
  | "table"
  | "name-service";

export type Protocol = "tcp" | "all";

/** A network attachment: one address inside one subnet, optionally with a public address. */
export interface NetworkInterface {
  subnet: string;
  privateIp: string;
  publicIp?: string;
}

export interface Listener {
  protocol: "tcp";
  port: number;
  label: string;
}

export interface Route {
  id: string;
  /** CIDR, or "prefix:<service>" for a managed service prefix list. */
  destination: string;
  /** "local" or the id of a gateway resource. */
  target: string;
  note?: string;
  /** false = present in the dataset as a what-if, not in force by default. */
  enabled?: boolean;
}

export interface SecurityRule {
  id: string;
  protocol: Protocol;
  /** [from, to], inclusive. */
  ports: [number, number];
  /** CIDR or "sg:<resource id>". */
  peer: string;
  note?: string;
  enabled?: boolean;
}

export interface AclRule {
  id: string;
  /** Evaluated in ascending order; the first match decides. */
  number: number;
  action: "allow" | "deny";
  protocol: Protocol;
  ports: [number, number];
  cidr: string;
  note?: string;
  enabled?: boolean;
}

/**
 * One thing that is allowed at a service the provider runs. On a role it says
 * what whoever has the role may do, and names the service in `on`. On a service
 * it says who may use it, and names them in `from`. Whatever nobody allowed is
 * refused.
 */
export interface Permission {
  id: string;
  /** What may be done, as it stands in a sentence after "may": "add photos". */
  action: string;
  on?: string;
  from?: string;
  /** Whether it is enough to change or delete what is already there. */
  changes?: boolean;
  note?: string;
  enabled?: boolean;
}

/**
 * Something a table, list or group holds in reality that this format has no
 * words for, such as a route to another network. It is never evaluated as if it
 * were known: wherever it could change an answer, the answer is that nobody can tell.
 */
export interface Unread {
  /** What it is, in a sentence. */
  note: string;
  /** For rules: which way they apply. Without it, both. */
  direction?: "inbound" | "outbound";
  /** For routes: the range it is for, if that is known. Without it, it may be for anywhere but the network's own range. */
  destination?: string;
  /** For the rules of a network ACL: its place in the order. Without it, it may stand anywhere. */
  number?: number;
}

export interface ResourceConfig {
  cidr?: string;
  vpc?: string;
  /** For a VPN gateway: the gateway at the other end of its tunnel. */
  tunnelTo?: string;
  /** Where in the world it is, for networks and for what stands in none, when there is more than one such place. */
  region?: string;
  zone?: string;
  routeTable?: string;
  networkAcl?: string;
  routes?: Route[];
  inbound?: AclRule[];
  outbound?: AclRule[];
  ingress?: SecurityRule[];
  egress?: SecurityRule[];
  permissions?: Permission[];
  service?: string;
  servicePrefix?: string;
  internetFacing?: boolean;
  interfaces?: NetworkInterface[];
  securityGroups?: string[];
  listeners?: Listener[];
  /** What a route table, network ACL, security group or workload holds that could not be expressed here. */
  unread?: Unread[];
  /** True when nobody knows whether `listeners` is all of it. A port that is not in the list is then undetermined and not closed. */
  portsUnknown?: boolean;
  /** A group of like machines that grows and shrinks. Descriptive only: every one of them is judged by the same rules. */
  capacity?: { min: number; desired: number; max: number };
  /** Descriptive facts shown in the inspector; never used by the evaluator. */
  facts?: Record<string, string>;
  /** How many units (tasks, shards, drawers...) the architecture should show. */
  units?: number;
}

export type RelationshipKind =
  | "attached-to"
  | "assumes"
  | "encrypted-by"
  | "backed-up-to"
  | "mounts"
  | "leads-to";

/** A non-network relationship. Network traffic is described by Flow instead. */
export interface Relationship {
  kind: RelationshipKind;
  target: string;
  note: string;
}

export interface Resource {
  id: string;
  type: ResourceType;
  name: string;
  district: District;
  /** Containing resource: subnet for workloads, VPC for subnets. */
  parent?: string;
  /**
   * Architectural variant, for types that cover several kinds of building. Two of them also say what a thing is:
   * a `vpc` that is "premises" is a company's own network in its own building, and a `security-group` that is a
   * "firewall" is the part of an office firewall's rules that is about one group of machines.
   */
  form?: string;
  /** Preferred lot within its subnet or yard. Without it, the layout derives one from the id. */
  lot?: number;
  config: ResourceConfig;
  relationships?: Relationship[];
  /** One or two sentences on why this exists. */
  purpose: string;
  /** What to notice, in teaching terms. */
  lesson: string;
  /** How Viamere simplifies the real thing. */
  simplification?: string;
}

/** A declared application dependency that uses the network. Its state is always evaluated, never declared. */
export interface Flow {
  id: string;
  from: string;
  to: string;
  port: number;
  kind: FlowKind;
  purpose: string;
  /** Data moved in a day, both ways together, if it is known. Descriptive only: it sizes the vessel and is never evaluated. */
  bytesPerDay?: number;
}

/** The sort of communication a flow is. Descriptive only. */
export type FlowKind = "request" | "bulk" | "background" | "admin";

/** Typical times in milliseconds, as whoever wrote the file knows them. Whatever is left out is filled in with an example. */
export interface Timings {
  outside?: number;
  zones?: number;
  near?: number;
  patience?: number;
  work?: Partial<Record<ResourceType, number>>;
}

export interface Infrastructure {
  $schema?: string;
  id: string;
  company: string;
  environment: string;
  description: string;
  region: string;
  resources: Resource[];
  flows: Flow[];
  /** For the latency budget only. Neither the evaluator nor the timetable looks at them. */
  timings?: Timings;
}
