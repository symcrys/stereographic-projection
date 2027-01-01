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

/** The zones to show for “all zones of a face”: those with ZONE_MIN_FACES faces or more, as in the list of the zones
 * of a crystal; a face without such a zone gets those of two faces. */
export function allZonesOf(face: Vec3, faces: readonly Vec3[]): string[] {
  const all = zonesThrough(face, faces);
  const listed = all.filter((z) => z.faces.length >= ZONE_MIN_FACES);
  return (listed.length ? listed : all).map((z) => z.axis.join(','));
}

/** 'u,v,w' of the zone that two faces fix; '': they are parallel. */
function axisOf(a: Vec3, b: Vec3): string {
  const axis = zoneAxisOf(a, b);
  return axis ? canonicalAxis(axis).join(',') : '';
}
const indicesOf = (face: string) => face.split(',').map(Number) as Vec3;

/**
 * The zones that the chosen faces fix: every two of them that are not parallel fix one. Each is given with the first
 * two faces that do so, in the order of choosing.
 */
export function zonesOfFaces(chosen: readonly Vec3[]): Map<string, [Vec3, Vec3]> {
  const zones = new Map<string, [Vec3, Vec3]>();
  chosen.forEach((b, j) => chosen.slice(0, j).forEach((a) => {
    const axis = axisOf(a, b);
    if (axis && !zones.has(axis)) zones.set(axis, [a, b]);
  }));
  return zones;
}
const fixedBy = (chosen: readonly string[]) => zonesOfFaces(chosen.map(indicesOf));

/** The zones of a chosen face with the other chosen ones, in the order of these. */
const zonesOfFace = (chosen: readonly string[], face: string): string[] =>
  chosen.map((other) => (other === face ? '' : axisOf(indicesOf(other), indicesOf(face)))).filter(Boolean);

/** 'u,v,w' of the zone of the faces chosen, given as 'h,k,l': that of the face chosen last that fixes one; '': none. */
export function zoneOfChosen(chosen: readonly string[]): string {
  for (let i = chosen.length - 1; i > 0; i--) {
    const [axis] = zonesOfFace(chosen.slice(0, i + 1), chosen[i]);
    if (axis) return axis;
  }
  return '';
}

/**
 * The zones taken out of the picture (`hidden`) that stay so: only zones that the chosen faces fix. A face just added
 * brings back all zones that it fixes with the others.
 */
export function hiddenAfter(chosen: readonly string[], hidden: readonly string[], added?: string): string[] {
  const fixed = fixedBy(chosen);
  const back = added && chosen.includes(added) ? new Set(chosen.map((other) => axisOf(indicesOf(other), indicesOf(added)))) : null;
  return hidden.filter((axis) => fixed.has(axis) && !back?.has(axis));
}

/**
 * The current zone after the choice has changed: that of a face just added, if possible one that it brings into the
 * picture; else the one marked before, as long as it
 * is still shown (picked by its axis, `direct`, or fixed by chosen faces and not `hidden`); else that of the last face,
 * else the last one picked by its axis.
 */
export function zoneAfter(chosen: readonly string[], marked: string, added?: string, direct: readonly string[] = [], hidden: readonly string[] = []): string {
  const fixed = [...fixedBy(chosen).keys()].filter((axis) => !hidden.includes(axis));
  const shown = (axis: string) => axis !== '' && (direct.includes(axis) || fixed.includes(axis));
  const own = added ? zonesOfFace(chosen, added).filter(shown) : [];
  if (own.length) {
    const before = fixedBy(chosen.filter((face) => face !== added));
    return own.find((axis) => !before.has(axis) && !direct.includes(axis)) ?? own[0];
  }
  if (shown(marked)) return marked;
  const last = zoneOfChosen(chosen);
  return shown(last) ? last : (direct[direct.length - 1] ?? fixed[fixed.length - 1] ?? '');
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
