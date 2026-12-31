// The direction along which the stereogram of a crystal form projects: the crystal is turned inside the sphere, with
// its axes and symmetry elements, so that this direction points to the viewer. Without DOM.

import { canonicalDir } from './core.ts';
import { cross, dot, mulMat, mulVec, normalize, scale, sub, transpose } from './vectors.ts';

import type { Lattice, PointGroup, System } from './core.ts';
import type { Crystal } from './crystal.ts';
import type { Mat3, Vec3 } from './vectors.ts';

export type Projection = {
  id: string,
  /** [uvw] that points to the viewer */
  z: Vec3,
  /** [uvw] that points down, made perpendicular to z */
  x: Vec3,
};

/**
 * The directions offered besides c, the frame of the drawing itself (ids ''): the cubic body and face diagonals; else
 * a and b, with c upwards. As in the app before.
 */
export function projectionsOf(system: System): readonly Projection[] {
  return system === 'cubic'
    ? [{ id: '111', z: [1, 1, 1], x: [1, 1, -2] }, { id: '110', z: [1, 1, 0], x: [0, 0, -1] }]
    : [{ id: 'a', z: [1, 0, 0], x: [0, 0, -1] }, { id: 'b', z: [0, 1, 0], x: [0, 0, -1] }];
}

/** The turn from the frame of the drawing to that of a projection; null: none, or no projection of the system. */
export function projectionMatrix(system: System, id: string, { basis }: Lattice): Mat3 | null {
  const projection = projectionsOf(system).find((p) => p.id === id);
  if (!projection) return null;
  const direction = (uvw: Vec3) => [0, 1, 2].map((k) => uvw[0] * basis[0][k] + uvw[1] * basis[1][k] + uvw[2] * basis[2][k]) as Vec3;
  const z = normalize(direction(projection.z));
  const down = direction(projection.x);
  const x = normalize(sub(down, scale(z, dot(down, z))));
  // the rows are the axes of the screen: down, right, towards the viewer
  return [x, cross(z, x), z];
}

/** A point group with its elements, directions and operations turned. */
export function turnedGroup(group: PointGroup, turn: Mat3): PointGroup {
  const v = (w: Vec3) => mulVec(turn, w);
  const axes = (list: PointGroup['axes']) => list.map((a) => ({ ...a, dir: canonicalDir(v(a.dir)) }));
  const mirrors = (list: PointGroup['mirrors']) => list.map((m) => ({ ...m, normal: canonicalDir(v(m.normal)) }));
  return {
    ...group,
    operations: group.operations.map((m) => mulMat(mulMat(turn, m), transpose(turn))),
    axes: axes(group.axes),
    mirrors: mirrors(group.mirrors),
    directions: group.directions.map((d) => ({ ...d, dirs: d.dirs.map(v), axes: axes(d.axes), mirrors: mirrors(d.mirrors) })),
  };
}

/** A body turned; a copy, the body itself stays as it is. */
export function turnedBody<T extends Crystal>(body: T, turn: Mat3): T {
  const v = (w: Vec3) => mulVec(turn, w);
  return {
    ...body,
    form: body.form.map((f) => ({ ...f, normal: v(f.normal) })),
    faces: body.faces.map((f) => ({ ...f, normal: v(f.normal), verts: f.verts.map(v) })),
    axes: body.axes.map(v),
  };
}
