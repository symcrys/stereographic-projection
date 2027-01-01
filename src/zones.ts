// Zones of a crystal: the faces whose intersection edges are parallel, and the direction of these edges, the zone
// axis [uvw] (Borchardt-Ott & Sowa, Kristallographie, 9th ed., 2018, 5.2). A face (hkl) belongs to the zone [uvw] if
// hu + kv + lw = 0 (zone law, 3.5). Without DOM.

import { zoneAxisOf } from './core.ts';

import type { Vec3 } from './vectors.ts';

/**
 * The zones listed for a crystal have at least this many faces, which keeps the list short: zones of only two faces
 * occur in crystals without an inversion centre only (with one, the two opposite faces belong to the zone too). Two
 * faces that are not parallel fix a zone already (Borchardt-Ott & Sowa 2018, 5.2).
 */
export const ZONE_MIN_FACES = 3;

// the zone law is computed here until symcrys offers the test (manganite/symcrys#451)
export const inZone = (hkl: Vec3, uvw: Vec3) => hkl[0] * uvw[0] + hkl[1] * uvw[1] + hkl[2] * uvw[2] === 0;

/** [uvw] and its opposite are one axis: written with the last index that is not zero positive. */
export function canonicalAxis(uvw: Vec3): Vec3 {
  const last = [...uvw].reverse().find((x) => x !== 0) ?? 1;
  return uvw.map((x) => (x === 0 ? 0 : last < 0 ? -x : x)) as Vec3;
}

export type Zone = { axis: Vec3, faces: Vec3[] };

/** The zones of a crystal with these faces. */
export function zonesOf(faces: readonly Vec3[]): Zone[] {
  const zones = new Map<string, Zone>();
  faces.forEach((a, i) => faces.slice(i + 1).forEach((b) => {
    const axis = zoneAxisOf(a, b);
    if (!axis) return;
    const uvw = canonicalAxis(axis), key = uvw.join(',');
    if (!zones.has(key)) zones.set(key, { axis: uvw, faces: faces.filter((f) => inZone(f, uvw)) });
  }));
  return [...zones.values()].filter((z) => z.faces.length >= ZONE_MIN_FACES);
}

export type ZoneFamily = { name: Vec3, zones: Zone[] };

const size = (v: Vec3) => v.reduce((sum, x) => sum + Math.abs(x), 0);
/** The order of the directions of a family: few negative indices first, then large leading ones. */
const naming = (a: Vec3, b: Vec3) => a.filter((x) => x < 0).length - b.filter((x) => x < 0).length || b[0] - a[0] || b[1] - a[1] || b[2] - a[2];

/**
 * The zones in families of equivalent axes, named by one of them; `equivalents` gives the directions equivalent to an
 * axis. Families with more faces first, then those with smaller indices.
 */
export function zoneFamilies(zones: readonly Zone[], equivalents: (axis: Vec3) => readonly Vec3[]): ZoneFamily[] {
  const families: ZoneFamily[] = [];
  const done = new Set<string>();
  for (const zone of zones) {
    if (done.has(zone.axis.join(','))) continue;
    const members = new Set(equivalents(zone.axis).map((d) => canonicalAxis(d).join(',')));
    const own = zones.filter((z) => members.has(z.axis.join(',')));
    own.forEach((z) => done.add(z.axis.join(',')));
    own.sort((a, b) => naming(a.axis, b.axis));
    families.push({ name: own[0].axis, zones: own });
  }
  return families.sort((a, b) => b.zones[0].faces.length - a.zones[0].faces.length || size(a.name) - size(b.name) || naming(a.name, b.name));
}
