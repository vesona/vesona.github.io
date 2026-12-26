import type { Model } from "./model";
import type { Resource, ResourceType } from "./types";

/** Whether requests begin here: with people, on the internet or at the company's own desks. */
export const isOrigin = (r: Resource) => r.type === "external-network" || r.type === "workstations";

/** Services the provider runs for everybody. They stand in no network of the customer's, and permissions decide who may use them. */
const MANAGED = new Set<ResourceType>(["content-delivery", "function", "queue", "event-bus", "table", "name-service"]);
export const isManaged = (r: Resource) => MANAGED.has(r.type);

/** Whether it only passes a request on to one of those behind it. */
export const passesOn = (r: Resource) => r.type === "load-balancer" || r.type === "content-delivery";

/** Whether it hands things on and is done. It goes on taking them in when nobody comes to fetch them. */
export const handsOn = (r: Resource) => r.type === "queue" || r.type === "event-bus";

/** The private network something stands in, if it stands in one. */
export function networkOf(model: Model, id: string): Resource | undefined {
  const r = model.get(id);
  if (r.type === "vpc") return r;
  const at = r.config.vpc ?? r.parent ?? r.config.interfaces?.[0]?.subnet;
  return at !== undefined && at !== id && model.byId.has(at) ? networkOf(model, at) : undefined;
}

/** Where in the world something is, if the document tells such places apart. */
export const regionOf = (model: Model, id: string) => model.get(id).config.region ?? networkOf(model, id)?.config.region;

/** Every region the document names, in order. Empty or one entry when there is nothing to choose between. */
export const regions = (model: Model) => [...new Set(model.doc.resources.flatMap((r) => r.config.region ?? []))].sort();

/** Whether a copy is one of those the provider makes with its own systems, and that can be shown: not in a company's own building, and not across an ocean. */
export const providerCopies = (model: Model, from: string, to: string) => !onPremises(model, from) && regionOf(model, from) === regionOf(model, to);

/** The doors that a name service can send somebody to instead of this one. */
export const otherDoors = (model: Model, id: string) => model.ofType("name-service").flatMap((n) => {
  const doors = (n.relationships ?? []).filter((x) => x.kind === "leads-to").map((x) => x.target);
  return doors.includes(id) ? doors.filter((d) => d !== id).map((door) => ({ door, by: n.id })) : [];
});

/** Whether it stands in the company's own building and not with the provider. */
export const onPremises = (model: Model, id: string) => networkOf(model, id)?.form === "premises";
