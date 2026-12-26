/** Minimal IPv4 helpers. All values are unsigned 32-bit. */

export interface Cidr {
  base: number;
  bits: number;
}

export function parseIp(text: string): number {
  const parts = text.split(".");
  if (parts.length !== 4) throw new Error(`Invalid IPv4 address "${text}"`);
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part) || Number(part) > 255) throw new Error(`Invalid IPv4 address "${text}"`);
    value = value * 256 + Number(part);
  }
  return value;
}

const size = (bits: number) => 2 ** (32 - bits);

export function parseCidr(text: string): Cidr {
  const [address, prefix, extra] = text.split("/");
  if (extra !== undefined || prefix === undefined || !/^\d{1,2}$/.test(prefix) || Number(prefix) > 32) {
    throw new Error(`Invalid CIDR "${text}"`);
  }
  const bits = Number(prefix);
  const base = parseIp(address!);
  if (base % size(bits) !== 0) throw new Error(`CIDR "${text}" has host bits set`);
  return { base, bits };
}

export function contains(cidr: Cidr, ip: number): boolean {
  return ip >= cidr.base && ip < cidr.base + size(cidr.bits);
}

export function cidrContains(outer: Cidr, inner: Cidr): boolean {
  return outer.bits <= inner.bits && contains(outer, inner.base);
}

export function overlaps(a: Cidr, b: Cidr): boolean {
  return cidrContains(a, b) || cidrContains(b, a);
}

const PRIVATE_RANGES = ["10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16"].map(parseCidr);

export function isPrivateRange(cidr: Cidr): boolean {
  return PRIVATE_RANGES.some((range) => cidrContains(range, cidr));
}
