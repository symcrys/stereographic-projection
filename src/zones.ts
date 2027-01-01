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

/** Is [uvw] a zone of a crystal with these faces: do two of them that are not parallel lie in it? */
export function isZoneOf(uvw: Vec3, faces: readonly Vec3[]): boolean {
  const own = faces.filter((f) => inZone(f, uvw));
  return own.some((f) => zoneAxisOf(own[0], f) !== null);
}

/** The zones that a face has with the other faces of a crystal. */
export function zonesThrough(face: Vec3, faces: readonly Vec3[]): Zone[] {
  const zones = new Map<string, Zone>();
  for (const other of faces) {
    const axis = zoneAxisOf(face, other);
    if (!axis) continue;
    const uvw = canonicalAxis(axis), key = uvw.join(',');
    if (!zones.has(key)) zones.set(key, { axis: uvw, faces: faces.filter((f) => inZone(f, uvw)) });
  }
  return [...zones.values()];
}

/**
 * The faces to choose so that all zones of the first chosen face are shown: one more face for each of its zones that
 * no chosen face fixes yet, so that taking that face back takes back just that zone. As in the list of the zones of a
 * crystal these are the zones with ZONE_MIN_FACES faces or more; a face without such a zone gets those of two faces.
 * `distance` says how far a face is from the first one: of a zone the nearest face is taken. The faces of larger zones
 * come last.
 */
export function withAllZones(chosen: readonly Vec3[], faces: readonly Vec3[], distance: (hkl: Vec3) => number): Vec3[] {
  const [first, ...rest] = chosen;
  if (!first) return [];
  const all = zonesThrough(first, faces);
  const listed = all.filter((z) => z.faces.length >= ZONE_MIN_FACES);
  const added = (listed.length ? listed : all)
    .filter((z) => !rest.some((f) => zoneAxisOf(first, f) && inZone(f, z.axis)))
    .sort((a, b) => a.faces.length - b.faces.length)
    .map((z) => z.faces.filter((f) => zoneAxisOf(first, f)).reduce((best, f) => (distance(f) < distance(best) - 1e-9 ? f : best)));
  // the zone chosen last stays the last
  return rest.length ? [first, ...added, ...rest] : [first, ...added];
}

/** 'u,v,w' of the zone of the faces chosen, given as 'h,k,l': that of the last one with the first; '': none. */
export function zoneOfChosen(chosen: readonly string[]): string {
  const [first, ...rest] = chosen.map((f) => f.split(',').map(Number) as Vec3);
  let axis: Vec3 | undefined;
  for (const face of rest) axis = zoneAxisOf(first, face) ?? axis;
  return axis ? canonicalAxis(axis).join(',') : '';
}

/**
 * The current zone after the choice has changed: that of a face just added; else the one marked before, as long as it
 * is still shown (picked by its axis, `direct`, or fixed by a chosen face); else that of the last face, else the last
 * one picked by its axis.
 */
export function zoneAfter(chosen: readonly string[], marked: string, added?: string, direct: readonly string[] = []): string {
  const [first, ...rest] = chosen;
  const own = added && added !== first ? zoneOfChosen([first, added]) : '';
  if (own) return own;
  if (marked && (direct.includes(marked) || rest.some((f) => zoneOfChosen([first, f]) === marked))) return marked;
  return zoneOfChosen(chosen) || (direct[direct.length - 1] ?? '');
}

/** The chosen faces without those that fix the zone `axis` with the first one, which stays. */
export function withoutZone(chosen: readonly string[], axis: string): string[] {
  const [first, ...rest] = chosen;
  return first === undefined ? [] : [first, ...rest.filter((f) => zoneOfChosen([first, f]) !== axis)];
}

/**
 * The faces chosen after a face is tapped or picked: a chosen one is taken back, another one is added; for an angle a
 * third face starts anew.
 */
export function toggled(chosen: readonly string[], face: string, angle: boolean): string[] {
  if (chosen.includes(face)) return chosen.filter((f) => f !== face);
  return angle && chosen.length >= 2 ? [face] : [...chosen, face];
}

/**
 * The face that a tap means where two poles lie on top of each other (upper one first): the first that is not chosen,
 * and of two chosen the upper one. With `takingBack` a lower one chosen alone is taken back, so that the taps go
 * upper, both, lower, none.
 */
export function tappedPole(there: readonly string[], chosen: readonly string[], takingBack: boolean): string {
  const [upper, lower] = there;
  if (takingBack && lower && chosen.includes(lower) && !chosen.includes(upper)) return lower;
  return there.find((f) => !chosen.includes(f)) ?? upper;
}

export type ZoneFamily = { name: Vec3, zones: Zone[] };

const size = (v: Vec3) => v.reduce((sum, x) => sum + Math.abs(x), 0);
/** The order of the directions of a family: few negative indices first, then large leading ones. */
export const naming = (a: Vec3, b: Vec3) => a.filter((x) => x < 0).length - b.filter((x) => x < 0).length || b[0] - a[0] || b[1] - a[1] || b[2] - a[2];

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
