import type { Model } from "../model/model";

/** The zones something has an address in, or stands in. The one part of Viamere's src/sim/compare.ts that is needed here. */
export function zonesOf(model: Model, id: string): string[] {
  const { interfaces, zone } = model.get(id).config;
  const found = (interfaces ?? []).map((n) => model.get(n.subnet).config.zone).filter((z): z is string => !!z);
  return [...new Set(found.length ? found : zone ? [zone] : [])].sort();
}
