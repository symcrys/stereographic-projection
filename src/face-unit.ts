// The asymmetric face unit of a point group: a part of the sphere that the operations map onto the whole sphere without
// overlap. Every form has a pole in it or on its boundary; one in a general position exactly one, or equivalent ones on
// sides that are not mirror planes.
//
// One rule for all groups: the region around +c is the upper hemisphere where an operation turns c around, both
// hemispheres where none does, and with the cubic groups the face (001) of the cube projected onto the sphere, since the
// operations map its six faces onto one another. The operations that keep +c divide this region into equal sectors, of
// which one is the unit. Mirror planes through c must be its sides; without them the sector may start anywhere, here at
// a twofold axis in the plane or at a, with the cubic groups at the diagonal.

import { HEX_A, pointGroup } from './core.ts';
import { dot, mulVec, normalize } from './vectors.ts';

import type { GroupId } from './core.ts';
import type { Vec3 } from './vectors.ts';

const DEG = 180 / Math.PI;
const C: Vec3 = [0, 0, 1];
/** Azimuth of the starting pole at the start of the app (from a towards b): the unit is the sector around it. */
const PREFERRED = 14.5;

const azimuth = (v: Vec3) => Math.atan2(v[1], v[0]) * DEG;
const along = (deg: number): Vec3 => [Math.cos(deg / DEG), Math.sin(deg / DEG), 0];

export type FaceUnit = {
  /** corners of the parts, each within one hemisphere; two parts with the same outline where c is not turned around */
  parts: Vec3[][];
  /** the same as triangles with a corner at +c or −c, for the sphere */
  triangles: [Vec3, Vec3, Vec3][];
  /** the unit lies on both hemispheres */
  both: boolean;
};

const units = new Map<GroupId, FaceUnit>();

export function faceUnit(id: GroupId): FaceUnit {
  let unit = units.get(id);
  if (unit) return unit;
  const g = pointGroup(id);
  const cubic = g.system === 'cubic';
  const keeping = g.operations.filter((m) => dot(mulVec(m, C), C) > 1 - 1e-6);
  const both = !cubic && g.operations.every((m) => dot(mulVec(m, C), C) > 0);
  const width = 360 / keeping.length;
  // a side of the sectors: a mirror plane through c, otherwise a twofold axis in the plane, otherwise a
  const mirror = g.mirrors.find((m) => Math.abs(m.normal[2]) < 1e-6);
  const twofold = g.axes.find((a) => Math.abs(a.dir[2]) < 1e-6);
  const side = mirror ? azimuth(mirror.normal) + 90 : cubic ? 45 : azimuth(twofold?.dir ?? (g.hexagonalAxes ? HEX_A : [1, 0, 0]));
  const start = side + Math.floor((PREFERRED - side) / width + 1e-9) * width;
  // the edge: with the cubic groups through the corners of the cube face, otherwise on the primitive circle
  const inner = [];
  for (let a = Math.ceil(start / 45 + 1e-6) * 45; a < start + width - 1e-6; a += 45) inner.push(a);
  const edge = [start, ...inner, ...(width < 360 ? [start + width] : [])].map((deg): Vec3 => {
    const [x, y] = along(deg);
    const reach = Math.max(Math.abs(x), Math.abs(y));
    return cubic ? normalize([x / reach, y / reach, 1]) : [x, y, 0];
  });
  const upper = width < 360 ? [C, ...edge] : edge;
  const triangles = (width < 360 ? edge.slice(1) : edge).map((b, i): [Vec3, Vec3, Vec3] => [C, width < 360 ? edge[i] : edge.at(i - 1)!, b]);
  const below = ([x, y, z]: Vec3): Vec3 => [x, y, -z];
  unit = {
    both, parts: both ? [upper, upper.map(below)] : [upper],
    triangles: both ? [...triangles, ...triangles.map(([a, b, c]): [Vec3, Vec3, Vec3] => [below(a), below(b), below(c)])] : triangles,
  };
  units.set(id, unit);
  return unit;
}
