// The crystal of one form (the planes of its faces, closed by further forms of the same point group where the form is
// open) or of a combination of forms, and the polyhedron that the planes cut out. Indices and orbits come from
// core.ts; here is only the geometry of the drawing. Without DOM.

import { crystalForms, faceNormalOf, faceOrbit, formOfFace, latticeOf } from './core.ts';
import { add, cross, dot, length, mulVec, normalize, scale, solve, sub } from './vectors.ts';

import type { CrystalFormKind, GroupId, Lattice } from './core.ts';
import type { Mat3, Vec3 } from './vectors.ts';

type Plane = { n: Vec3, t: number, hkl: Vec3, closing: boolean };
export type Face = {
  hkl: Vec3,
  /** of a form that only closes the body */
  closing: boolean,
  /** in a combination and in a distorted crystal whose form falls apart: the index of the form of this face */
  form?: number,
  normal: Vec3,
  verts: Vec3[],
};

/**
 * The polyhedron n·r ≤ t: every point where three planes meet and no plane cuts it off is a corner; the corners of one
 * plane are ordered around its normal.
 */
export function intersect<P extends { n: Vec3, t: number }>(planes: P[]): { verts: Vec3[], faces: (P & { normal: Vec3, verts: Vec3[] })[], volume: number } {
  const unit = planes.map((p) => ({ u: normalize(p.n), d: p.t / length(p.n) }));
  const verts: Vec3[] = [];
  for (let i = 0; i < unit.length; i++) {
    for (let j = i + 1; j < unit.length; j++) {
      for (let k = j + 1; k < unit.length; k++) {
        const x = solve([unit[i].u, unit[j].u, unit[k].u], [unit[i].d, unit[j].d, unit[k].d]);
        if (!x || !unit.every((p) => dot(p.u, x) <= p.d + 1e-7)) continue;
        if (!verts.some((v) => length(sub(v, x)) < 1e-6)) verts.push(x);
      }
    }
  }
  const faces: (P & { normal: Vec3, verts: Vec3[] })[] = [];
  let volume = 0;
  planes.forEach((plane, i) => {
    const { u, d } = unit[i];
    const on = verts.filter((v) => Math.abs(dot(u, v) - d) < 1e-6);
    if (on.length < 3) return;
    const c = scale(on.reduce(add, [0, 0, 0]), 1 / on.length);
    const e1 = normalize(sub(on[0], c)), e2 = cross(u, e1);
    const angle = (v: Vec3) => Math.atan2(dot(sub(v, c), e2), dot(sub(v, c), e1));
    on.sort((a, b) => angle(a) - angle(b));
    let area = 0;
    on.forEach((v, k) => { area += dot(cross(sub(v, c), sub(on[(k + 1) % on.length], c)), u) / 2; });
    if (area < 1e-9) return;
    volume += (area * d) / 3;
    faces.push({ ...plane, normal: u, verts: on });
  });
  return { verts, faces, volume };
}

/** Half edge of a helper cube that bounds an open form. */
const BOX = 40;
const BOX_PLANES = ([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]] as Vec3[]).map((n) => ({ n, t: BOX }));

/** Simple faces, from which the closing forms are chosen: those with fewer non-zero indices first. */
const CANDIDATES: Vec3[] = [];
for (let h = -1; h <= 1; h++) for (let k = -1; k <= 1; k++) for (let l = -1; l <= 1; l++) if (h || k || l) CANDIDATES.push([h, k, l]);
CANDIDATES.sort((a, b) => a.filter(Boolean).length - b.filter(Boolean).length);

/** The faces of the first form of the kind {100}, {010} or {001} that the body does not have yet. */
function basicOrbit(id: GroupId, used: Set<string>): Vec3[] | null {
  for (const c of CANDIDATES) {
    if (c.filter(Boolean).length > 1) break;
    const orbit = faceOrbit(id, c);
    if (!orbit.some((h) => used.has(h.join(',')))) return orbit;
  }
  return null;
}

/**
 * Further forms of the same point group, until the body is closed: always the one that looks most towards the open
 * side, as in the app before. All planes cut the axes at the same intercepts. In a very oblique cell no face may look
 * far enough towards the open side; then any face that cuts it is taken, and last one of (±1,0,0), (0,±1,0), (0,0,±1):
 * these six close a body in every lattice, so the search ends with a closed body.
 */
function close(id: GroupId, lattice: Lattice, planes: Plane[]): Plane[] {
  const used = new Set(planes.map((p) => p.hkl.join(',')));
  const closing: Plane[] = [];
  for (;;) {
    const body = intersect([...planes, ...closing, ...BOX_PLANES]);
    const far = body.verts.filter((v) => Math.max(...v.map(Math.abs)) > BOX * 0.9);
    if (!far.length) return closing;
    const sum = far.reduce<Vec3>((s, v) => add(s, normalize(v)), [0, 0, 0]);
    const open = length(sum) < 0.3 * far.length ? normalize(far.reduce((b, v) => (length(v) > length(b) ? v : b))) : normalize(sum);
    let best: Vec3[] | null = null, score = 0.2;
    let cutting: Vec3[] | null = null, cuttingScore = -Infinity;
    for (const c of CANDIDATES) {
      if (used.has(c.join(','))) continue;
      const orbit = faceOrbit(id, c);
      if (orbit.some((h) => used.has(h.join(',')))) continue;
      const towards = Math.max(...orbit.map((h) => dot(normalize(faceNormalOf(id, h, lattice)), open)));
      const s = towards - 0.08 * (c.filter(Boolean).length - 1) - 0.01 * orbit.length;
      if (s > score + 1e-6) { score = s; best = orbit; }
      if (towards > 1e-6 && s > cuttingScore + 1e-6) { cuttingScore = s; cutting = orbit; }
    }
    best ??= cutting ?? basicOrbit(id, used);
    if (!best) return closing;
    for (const hkl of best) {
      used.add(hkl.join(','));
      closing.push({ hkl, n: faceNormalOf(id, hkl, lattice), t: 1, closing: true });
    }
  }
}

/** The face written for a form: the one with the most positive indices. */
export function faceWritten(faces: readonly (readonly number[])[]): Vec3 {
  return [...faces].sort((a, b) => b.filter((x) => x > 0).length - a.filter((x) => x > 0).length
    || a.filter((x) => x < 0).length - b.filter((x) => x < 0).length || b[0] - a[0] || b[1] - a[1] || b[2] - a[2])[0] as Vec3;
}

export type Crystal = {
  /**
   * The face poles: indices and unit normal. Of one form every face, also one that the drawing would not show; of a
   * combination the faces that the body has, with the index of their form.
   */
  form: { hkl: Vec3, normal: Vec3, group?: number }[],
  faces: Face[],
  /** the closing forms, one face each, with their names */
  closing: { hkl: Vec3, name: string, type: CrystalFormKind['type'], dome: boolean }[],
  /** whether the distance of the closing faces changes the shape: a pyramid only grows with it, and the body is drawn at a fixed size */
  adjustable: boolean,
  /** crystal axes (unit vectors) */
  axes: Vec3[],
};

/**
 * Centre and scale of a body in the drawing: the mean of the corners in the middle; the size follows the volume, and
 * very long bodies must not reach far out of the sphere.
 */
function placement(body: { verts: Vec3[], volume: number }, wanted: number): (v: Vec3) => Vec3 {
  const centre = scale(body.verts.reduce<Vec3>(add, [0, 0, 0]), 1 / body.verts.length);
  const reach = Math.max(...body.verts.map((v) => length(sub(v, centre))));
  const size = wanted * Math.min(1 / Math.cbrt(body.volume), 1.3 / reach);
  return (v) => scale(sub(v, centre), size);
}

type Solid = ReturnType<typeof intersect<Plane>>;
/** Whether two bodies with the same faces have the same shape, whatever their size. */
function sameShape(a: Solid, b: Solid): boolean {
  const [ofA, ofB] = [a, b].map((body) => placement(body, 1));
  return a.faces.length === b.faces.length && a.faces.every((f) => {
    const verts = b.faces.find((g) => g.hkl.join() === f.hkl.join())?.verts.map(ofB);
    return verts?.length === f.verts.length && f.verts.map(ofA).every((v) => verts.some((w) => length(sub(v, w)) < 1e-6));
  });
}

/** Half of the diameter of the body in the 3D construction, inside the sphere of radius 1. */
export const SIZE = 0.75;

export type Shape = {
  /** the lattice of the crystal (latticeOf) */
  lattice?: Lattice,
  /** half of the diameter of the body */
  size?: number,
  /** distance of the faces that only close the body, as a multiple of that of the faces of the form */
  distance?: number,
  /** the faces of the form as separate forms, as a distorted crystal has them (see distorted in core.ts) */
  parts?: readonly (readonly Vec3[])[],
  /**
   * the lattice in which the faces that close the body are chosen: for a distorted crystal the undistorted one, so
   * that the body is that of the undistorted crystal, distorted, and no face of the form is lost
   */
  closingLattice?: Lattice,
};

export function crystalOf(id: GroupId, face: string, { lattice = latticeOf(id), size: wanted = SIZE, distance = 1, parts = [], closingLattice = lattice }: Shape = {}): Crystal {
  // the number of the part of a face of the form, where the form has more than one
  const part = new Map(parts.length > 1 ? parts.flatMap((faces, i) => faces.map((h) => [h.join(','), i] as const)) : []);
  // a face that is none of the listed forms (a figure of the notes) is taken by its indices
  const listed = crystalForms(id).find((f) => f.face === face), indices = face.split(',').map(Number);
  const hkl = listed?.hkl ?? (indices.length === 3 && indices.every(Number.isInteger) ? indices as Vec3 : crystalForms(id)[0].hkl);
  const orbit = faceOrbit(id, hkl);
  const planes = (of: Lattice): Plane[] => orbit.map((hkl) => ({ hkl, n: faceNormalOf(id, hkl, of), t: 1, closing: false }));
  const own = planes(lattice);
  // chosen at equal distances; a positive distance does not open the body again. The planes n·r = 1 are fixed by their
  // indices, so a body closed in one lattice is closed in every other
  const chosen = close(id, closingLattice, planes(closingLattice)).map((p) => ({ ...p, n: faceNormalOf(id, p.hkl, lattice) }));
  const at = (t: number) => {
    const closing = chosen.map((p) => ({ ...p, t }));
    return { closing, body: intersect([...own, ...closing]) };
  };
  // in a very oblique cell near closing faces can cut away the whole form: then they move out until it shows. At the
  // distance 1 all planes touch one sphere, so every face of the form is there
  let t = distance, { closing, body } = at(t);
  while (t < 1 && !body.faces.some((f) => !f.closing)) ({ closing, body } = at((t = Math.min(1, t + 0.05))));
  const placed = placement(body, wanted);
  const reps: Crystal['closing'] = [];
  const seen = new Set<string>();
  for (const p of closing) {
    if (seen.has(p.hkl.join(','))) continue;
    const all = faceOrbit(id, p.hkl);
    all.forEach((h) => seen.add(h.join(',')));
    // a form whose faces are all cut away is not named
    const keys = new Set(all.map((h) => h.join(',')));
    if (!body.faces.some((f) => f.closing && keys.has(f.hkl.join(',')))) continue;
    const rep = faceWritten(all);
    reps.push({ hkl: rep, ...formOfFace(id, rep) });
  }
  return {
    form: orbit.map((hkl) => ({ hkl, normal: normalize(faceNormalOf(id, hkl, lattice)), group: part.get(hkl.join(',')) })),
    faces: body.faces.map((f) => ({ hkl: f.hkl, closing: f.closing, form: f.closing ? undefined : part.get(f.hkl.join(',')), normal: f.normal, verts: f.verts.map(placed) })),
    closing: reps,
    // from the distance 1 on every face of the form is there
    adjustable: !!reps.length && !sameShape(at(1).body, at(2).body),
    axes: lattice.basis.map(normalize),
  };
}

export type Combination = Crystal & {
  /** the forms of the combination, in their order: the indices as given, the faces of the form and those the body has */
  forms: { hkl: Vec3, faces: number, present: number }[],
};

/**
 * The body of several forms of a point group. Each form lies at its central distance `r` or at the intercepts `t`,
 * times its factor. With positive distances the body contains the origin; the forms have to close it.
 */
export function combinationOf(id: GroupId, forms: readonly { hkl: Vec3, r?: number, t?: number }[], factors: readonly number[] = [], { lattice = latticeOf(id), size: wanted = SIZE }: Omit<Shape, 'distance'> = {}): Combination {
  const planes = forms.flatMap((f, i) => faceOrbit(id, f.hkl).map((hkl) => {
    const n = faceNormalOf(id, hkl, lattice);
    return { hkl, n, t: (f.t ?? (f.r ?? 1) * length(n)) * (factors[i] ?? 1), closing: false, form: i };
  }));
  const body = intersect(planes);
  const placed = placement(body, wanted);
  return {
    form: body.faces.map((f) => ({ hkl: f.hkl, normal: f.normal, group: f.form })),
    faces: body.faces.map((f) => ({ hkl: f.hkl, closing: false, form: f.form, normal: f.normal, verts: f.verts.map(placed) })),
    closing: [],
    adjustable: false,
    forms: forms.map((f, i) => ({ hkl: f.hkl, faces: planes.filter((p) => p.form === i).length, present: body.faces.filter((p) => p.form === i).length })),
    axes: lattice.basis.map(normalize),
  };
}

/** The habit is planar or prismatic where the body is more than this much shorter in one direction than in another. */
export const HABIT_LIMIT = 2 / 3;
export type Habit = { type: 'isometric' | 'prismatic' | 'planar', ratios: [number, number] };

/**
 * The habit of a convex body after the three basic types of Borchardt-Ott & Sowa, Kristallographie, 2018, Sec. 5.2.
 * The measure is that of the drawing: the principal extents L₁ ≥ L₂ ≥ L₃ from the second moments of the body.
 * Isometric if L₃/L₁ is at least HABIT_LIMIT, else prismatic (one direction long) or planar (one direction short);
 * where neither ratio decides, the smaller of the two.
 */
export function habitOf(faces: { verts: Vec3[] }[]): Habit {
  const all = faces.flatMap((f) => f.verts);
  const o = scale(all.reduce<Vec3>(add, [0, 0, 0]), 1 / all.length);
  let volume = 0;
  const first: Vec3 = [0, 0, 0];
  const second = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  // tetrahedra from a point inside over the triangles of the faces
  for (const f of faces) {
    const p = f.verts.map((v) => sub(v, o));
    for (let j = 1; j < p.length - 1; j++) {
      const a = p[0], b = p[j], c = p[j + 1];
      const v = Math.abs(dot(a, cross(b, c))) / 6;
      const sum = add(add(a, b), c);
      volume += v;
      for (let i = 0; i < 3; i++) {
        first[i] += (v * sum[i]) / 4;
        for (let k = 0; k < 3; k++) second[i][k] += (v * (a[i] * a[k] + b[i] * b[k] + c[i] * c[k] + sum[i] * sum[k])) / 20;
      }
    }
  }
  const mean = first.map((x) => x / volume);
  const cov = second.map((row, i) => row.map((x, k) => x / volume - mean[i] * mean[k]));
  // principal values by the Jacobi method; the extents are their roots
  for (let step = 0; step < 50; step++) {
    let i = 0, j = 1;
    for (const [a, b] of [[0, 2], [1, 2]]) if (Math.abs(cov[a][b]) > Math.abs(cov[i][j])) [i, j] = [a, b];
    if (Math.abs(cov[i][j]) < 1e-15) break;
    const theta = 0.5 * Math.atan2(2 * cov[i][j], cov[j][j] - cov[i][i]), c = Math.cos(theta), s = Math.sin(theta);
    for (let k = 0; k < 3; k++) {
      const x = cov[k][i], y = cov[k][j];
      cov[k][i] = c * x - s * y;
      cov[k][j] = s * x + c * y;
    }
    for (let k = 0; k < 3; k++) {
      const x = cov[i][k], y = cov[j][k];
      cov[i][k] = c * x - s * y;
      cov[j][k] = s * x + c * y;
    }
  }
  const l = [0, 1, 2].map((i) => Math.sqrt(Math.max(cov[i][i], 0))).sort((a, b) => b - a);
  const middle = l[1] / l[0], short = l[2] / l[1];
  let type: Habit['type'];
  if (l[2] / l[0] >= HABIT_LIMIT) type = 'isometric';
  else if (short < HABIT_LIMIT && middle >= HABIT_LIMIT) type = 'planar';
  else if (short >= HABIT_LIMIT && middle < HABIT_LIMIT) type = 'prismatic';
  else type = short <= middle ? 'planar' : 'prismatic';
  return { type, ratios: [l[1] / l[0], l[2] / l[0]] };
}

/** The distance of a point of a convex face from the nearest of its edges, negative outside; as a function of the point. */
function clearanceOf(verts: readonly Vec3[], normal: Vec3, centre: Vec3): (p: Vec3) => number {
  // per edge its unit normal into the face and its place, once for the many points asked
  const edges = verts.map((a, i) => {
    const across = normalize(cross(normal, sub(verts[(i + 1) % verts.length], a)));
    const inward = scale(across, Math.sign(dot(across, sub(centre, a))));
    return { inward, at: dot(inward, a) };
  });
  return (p) => {
    let least = Infinity;
    for (const { inward, at } of edges) least = Math.min(least, dot(inward, p) - at);
    return least;
  };
}

/**
 * The centre of area of a face. Unlike the mean of the corners it moves little when a short edge appears, which happens
 * where another face begins to cut this one.
 */
function centroid(verts: readonly Vec3[]): Vec3 {
  let area = 0, sum: Vec3 = [0, 0, 0];
  for (let i = 1; i + 1 < verts.length; i++) {
    const part = length(cross(sub(verts[i], verts[0]), sub(verts[i + 1], verts[0])));
    area += part;
    sum = add(sum, scale(add(add(verts[0], verts[i]), verts[i + 1]), part / 3));
  }
  return scale(sum, 1 / area);
}

/** The frame of the crystal in the drawing: c and a, as the projection direction turns them. */
export type PatternFrame = { up: Vec3, side: Vec3 };

/**
 * A triangle without symmetry of its own on a face, small and placed such that its images by the operations that keep
 * the face do not touch it: inside one of the sectors into which these operations cut the face around its centre.
 * Everything is measured from the frame of the crystal, not from the corners of the face, so that the triangle does not
 * jump when the lattice or the distances change.
 */
function patternTriangle({ verts, normal }: Face, operations: readonly Mat3[], { up, side }: PatternFrame): [Vec3, Vec3, Vec3] {
  const centre = centroid(verts);
  // c as seen in the face; a where the face is perpendicular to c
  const from = length(cross(normal, up)) > 1e-6 ? up : side;
  const e1 = normalize(sub(from, scale(normal, dot(from, normal)))), e2 = cross(normal, e1);
  const towards = (angle: number) => add(scale(e1, Math.cos(angle)), scale(e2, Math.sin(angle)));
  const own = operations.filter((m) => length(sub(mulVec(m, normal), normal)) < 1e-6);
  const mirrors = own.filter((m) => dot(cross(mulVec(m, e1), mulVec(m, e2)), normal) < 0);
  const clearance = clearanceOf(verts, normal, centre);
  const inradius = clearance(centre);
  // without any symmetry the whole face is free: the middle of it
  let best = { room: inradius, angle: 0, at: centre };
  if (own.length > 1) {
    // half the angle of one sector
    const half = Math.PI / own.length;
    let angle = 0.31;
    if (mirrors.length) {
      // the directions of the mirror lines from e1, in [0, π); the sector starts at the first of them
      const lines = mirrors.map((m) => {
        // e + m·e lies on the line of m
        const onLine = [e1, e2].map((e) => add(e, mulVec(m, e))).sort((a, b) => length(b) - length(a))[0];
        const at = (Math.atan2(dot(onLine, e2), dot(onLine, e1)) + 2 * Math.PI) % Math.PI;
        return at > Math.PI - 1e-6 ? 0 : at;
      });
      angle = Math.min(...lines) + half;
    }
    // the place on this ray with the most room
    const reach = Math.max(...verts.map((v) => length(sub(v, centre))));
    best = { room: 0, angle, at: centre };
    for (let i = 0; i <= 60; i++) {
      const r = (i / 60) * reach;
      const at = add(centre, scale(towards(angle), r));
      // outside the face the room is negative
      const room = Math.min(clearance(at), r * Math.sin(Math.min(half, Math.PI / 2)));
      // the nearest such place: along a long face the room stays the same, and noise would pick one at random
      if (room > best.room + 1e-4) best = { room, angle, at };
    }
  }
  // inside the circle of this radius, with sides 1 : √3 : 2, just above the face
  const size = Math.min(0.85 * best.room, 0.45 * inradius);
  const at = add(best.at, scale(normal, 0.004));
  const corner = (turn: number) => add(at, scale(towards(best.angle + 0.4 + turn), size));
  return [corner(0), corner(Math.PI), corner(Math.PI / 3)];
}

/**
 * The pattern that shows the face symmetry: a triangle on one face of each form, mapped by every operation of the
 * group. Forms are told apart by `form`.
 */
export function facePattern(faces: readonly Face[], operations: readonly Mat3[], frame: PatternFrame): [Vec3, Vec3, Vec3][] {
  // the search is repeated only for another body: every redraw asks, whatever has changed
  const key = JSON.stringify([faces.map((f) => [f.closing, f.form, f.verts]), operations, frame]);
  if (lastPattern?.key !== key) lastPattern = { key, triangles: patternOf(faces, operations, frame) };
  return lastPattern.triangles;
}

let lastPattern: { key: string, triangles: [Vec3, Vec3, Vec3][] } | null = null;

function patternOf(faces: readonly Face[], operations: readonly Mat3[], frame: PatternFrame): [Vec3, Vec3, Vec3][] {
  const seeds = new Map<number, Face>();
  for (const face of faces) if (!face.closing && !seeds.has(face.form ?? 0)) seeds.set(face.form ?? 0, face);
  return [...seeds.values()].flatMap((face) => {
    const triangle = patternTriangle(face, operations, frame);
    return operations.map((m) => triangle.map((v) => mulVec(m, v)) as [Vec3, Vec3, Vec3]);
  });
}
