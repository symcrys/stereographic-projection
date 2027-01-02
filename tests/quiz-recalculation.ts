// The answers of questions written by hand, calculated again: from the operations of the groups, from the lattices and
// from the drawings of the answers. Shared by quiz.test.ts (German) and quiz-english.test.ts, as quiz-checks.ts.
// Most checks read every answer and expect exactly the correct ones to hold; where an answer is a sentence, the
// calculated facts are asserted and the sentence is matched in both languages. What a question gives (groups, indices,
// angles, numbers) stands once more in GIVEN and is compared with its text: a check calculates from these values.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crystalForms, elementsOf, formOfFace, GROUP_IDS, latticeOf, pointGroup } from '../src/core.ts';
import { crystalOf, habitOf, intersect } from '../src/crystal.ts';
import { exampleById } from '../src/examples.ts';
import { figureView } from '../src/figures.ts';
import { projectionMatrix } from '../src/projection.ts';
import { imageContent, imageScene } from '../src/quiz-image.ts';
import { stateOfHash } from '../src/state.ts';
import { CENTRE, project, RADIUS } from '../src/stereogram.ts';
import { add, angleBetween, cross, det, dot, length, mulMat, mulVec, normalize, sameLine, scale, solve, sub } from '../src/vectors.ts';
import { COL } from './quiz-checks.ts';

import type { Question } from '@symcrys/app-kit/js/quiz-core.js';
import type { GroupId } from '../src/core.ts';
import type { Mat3, Vec3 } from '../src/vectors.ts';

type Check = (q: Question) => void;

// ------------------------------------------------------------------ reading the answers
/** A text without markup; an overline becomes a minus sign before the digit. */
const plain = (html: string) => html.replace(/<span class="ov">(\d)<\/span>/g, '-$1').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
/** The answers as texts; of an image answer its link. */
const answersOf = (q: Question) => q.answers.map((a) => (typeof a === 'string' ? plain(a) : a.app));
const right = (q: Question) => answersOf(q)[q.correct[0]];
/** Exactly the correct answers hold. */
function only(q: Question, holds: (answer: string, i: number) => boolean) {
  answersOf(q).forEach((a, i) => assert.equal(holds(a, i), q.correct.includes(i), `${q.id}: ${a}`));
}
const triples = (s: string, pattern: RegExp) => [...s.matchAll(pattern)].map((m) => [1, 2, 3].map((k) => Number(m[k])) as Vec3);
const directionsIn = (s: string) => triples(s, /[[⟨](-?\d)(-?\d)(-?\d)[\]⟩]/g);
const facesIn = (s: string) => triples(s, /\((-?\d)(-?\d)(-?\d)\)/g);
const number = (s: string) => Number(s.replace('−', '-').replace(',', '.'));
const numberIn = (s: string) => { const m = s.match(/−?\d+(?:[.,]\d+)?/); return m ? number(m[0]) : NaN; };
/** The groups, indices, angles and numbers that a question gives, sorted; the same in both languages. */
const givenIn = (q: Question) => (plain(q.question).replace(/−/g, '-').replace(/(\d),(\d)/g, '$1.$2').replace(/(\d)rd\b/g, '$1')
  .match(/[[({⟨]-?[\dhkluvw-]+[\])}⟩]|(?<![\p{L}\d])-?(?:\d+(?:\.\d+)?°|\d+[a-k]|\.?[m\d](?:[./]?-?[m\d])*)(?![\p{L}\d])/gu) ?? []).sort().join(' ');
/** A written sum like 1·1 + 1·(−1) + 2·0 multiplies these numbers. */
const sumOf = (text: string, a: Vec3, b: Vec3) => [...text.matchAll(/\(?([−-]?\d)\)?·\(?([−-]?\d)\)?/g)].map((m) => [number(m[1]), number(m[2])].join()).join(' ') === a.map((x, i) => [x, b[i]].join()).join(' ');
/** The point group with this symbol. */
function groupOf(symbol: string): GroupId {
  const id = GROUP_IDS.find((g) => pointGroup(g).symbol === symbol);
  assert.ok(id, `no point group ${symbol}`);
  return id;
}

// ------------------------------------------------------------------ geometry
const near = (a: Vec3, b: Vec3) => length(sub(a, b)) < 1e-6;
const parallel = (a: Vec3, b: Vec3) => length(a) > 0 && length(cross(a, b)) === 0;
const degrees = (a: Vec3, b: Vec3) => (angleBetween(a, b) * 180) / Math.PI;
const same = (a: number, b: number, tolerance = 1e-6) => Math.abs(a - b) < tolerance;
const combine = ([a, b, c]: readonly Vec3[], [u, v, w]: Vec3) => normalize(add(add(scale(a, u), scale(b, v)), scale(c, w)));
/** Unit vectors of a direction [uvw] and of the normal of a face (hkl) in the lattice that a group starts with. */
const direction = (id: GroupId, uvw: Vec3) => combine(latticeOf(id).basis, uvw);
const normal = (id: GroupId, hkl: Vec3) => combine(latticeOf(id).reciprocal, hkl);
const distinct = (list: readonly Vec3[]) => list.filter((v, i) => list.findIndex((w) => near(v, w)) === i);
const imagesOf = (operations: readonly Mat3[], p: Vec3) => distinct(operations.map((m) => mulVec(m, p)));
const ops = (id: GroupId) => pointGroup(id).operations;
/** The operations that keep a direction; with `line` also those that turn it round. */
const keeping = (id: GroupId, p: Vec3, line = false) => ops(id).filter((m) => near(mulVec(m, p), p) || (line && near(mulVec(m, p), scale(p, -1))));
const onMirror = (id: GroupId, p: Vec3) => pointGroup(id).mirrors.filter((m) => same(dot(m.normal, p), 0));
const onAxis = (id: GroupId, p: Vec3) => pointGroup(id).axes.filter((a) => sameLine(a.dir, p));
const equivalent = (id: GroupId, a: Vec3, b: Vec3) => imagesOf(ops(id), direction(id, a)).some((p) => near(p, direction(id, b)));
/** A pole in general position. */
const GENERAL = normalize([0.31, 0.52, 0.79]);
const E: Mat3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const INVERSION: Mat3 = [[-1, 0, 0], [0, -1, 0], [0, 0, -1]];
const equal = (a: Mat3, b: Mat3) => a.every((row, i) => near(row, b[i]));
/** All products of the operations. */
function generated(generators: readonly Mat3[]): Mat3[] {
  const all = [E];
  for (const m of all) for (const g of generators) { const p = mulMat(g, m); if (!all.some((x) => equal(x, p))) all.push(p); }
  return all;
}
/** What tells the 32 point groups apart in any orientation: order, axes and number of mirror planes. */
function kind(operations: readonly Mat3[]): string {
  const { axes, mirrors } = elementsOf(operations);
  return [operations.length, ...axes.map((a) => a.symbol).sort(), `${mirrors.length}m`, operations.some((m) => equal(m, INVERSION)) ? 'centre' : ''].join(' ');
}
const kindOf = (symbol: string) => kind(ops(groupOf(symbol)));
/** All operations that map a set of poles onto itself, in any orientation. */
function symmetryOf(poles: readonly Vec3[]): Mat3[] {
  const base = poles.flatMap((a, i) => poles.slice(i + 1).flatMap((b, j) => poles.slice(i + j + 2).map((c): Mat3 => [a, b, c]))).find((t) => Math.abs(det(t)) > 1e-3);
  assert.ok(base, 'the poles lie in one plane');
  const angles = (t: Mat3) => [dot(t[0], t[1]), dot(t[0], t[2]), dot(t[1], t[2])] as Vec3;
  return poles.flatMap((a) => poles.flatMap((b) => poles.flatMap((c) => {
    if (!near(angles([a, b, c]), angles(base))) return [];
    const m = [0, 1, 2].map((k) => solve(base, [a[k], b[k], c[k]])!) as Mat3;
    return poles.every((p) => poles.some((o) => near(mulVec(m, p), o))) ? [m] : [];
  })));
}
/** The forms into which a set of poles splits under operations, each with its poles, the smallest first. */
function split(poles: readonly Vec3[], operations: readonly Mat3[]): Vec3[][] {
  const parts: Vec3[][] = [];
  for (const p of poles) if (!parts.some((part) => part.some((o) => near(o, p)))) parts.push(imagesOf(operations, p));
  return parts.sort((a, b) => a.length - b.length);
}
const area = (verts: readonly Vec3[]) => length(verts.slice(2).reduce<Vec3>((sum, v, i) => add(sum, cross(sub(verts[i + 1], verts[0]), sub(v, verts[0]))), [0, 0, 0])) / 2;

// ------------------------------------------------------------------ places in the stereogram
/** φ (clockwise from the right) and ρ (negative: lower hemisphere) read from the image point. */
function angles(p: Vec3): { phi: number, rho: number } {
  const { x, y, upper } = project(p), dx = (x - CENTRE) / RADIUS, dy = (y - CENTRE) / RADIUS;
  return { phi: ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360, rho: ((2 * Math.atan(Math.hypot(dx, dy)) * 180) / Math.PI) * (upper ? 1 : -1) };
}
/** The unit vector with these angles. */
function pole(phi: number, rho: number): Vec3 {
  const t = ((rho < 0 ? 180 + rho : rho) * Math.PI) / 180, f = (phi * Math.PI) / 180;
  return [Math.sin(t) * Math.sin(f), Math.sin(t) * Math.cos(f), Math.cos(t)];
}
const at = (a: { phi: number, rho: number }, b: { phi: number, rho: number }) => same(a.phi, b.phi, 0.01) && same(a.rho, b.rho, 0.01);
const samePlace = (a: Vec3, b: Vec3) => same(project(a).x, project(b).x) && same(project(a).y, project(b).y);
const polesOf = (link: string) => imageScene(link, COL)!.poles;
const upper = (p: Vec3) => p[2] > 1e-6;
const lower = (p: Vec3) => p[2] < -1e-6;

// ------------------------------------------------------------------ kinds of checks
const GALENA = 'm-3m';
/** The image answers show the pole with these angles. */
const drawnPole = (wanted: { phi: number, rho: number }): Check => (q) => only(q, (link) => {
  const poles = polesOf(link);
  assert.equal(poles.length, 1, link);
  return at(angles(poles[0].p), wanted);
});
const writtenAngles = (wanted: { phi: number, rho: number }): Check => (q) => only(q, (a) => {
  const m = a.match(/φ = (−?[\d.,]+)°, ρ = (−?[\d.,]+)°/);
  assert.ok(m, `${q.id}: ${a}`);
  return at({ phi: number(m[1]), rho: number(m[2]) }, wanted);
});
/** The angle between two directions or normals, to the two decimals written. */
const angle = (a: Vec3, b: Vec3): Check => (q) => only(q, (x) => same(numberIn(x), degrees(a, b), 0.005));
/** The zone axis of two faces; a link or an image of the question shows that zone. */
const zoneAxis = (a: Vec3, b: Vec3): Check => (q) => {
  const axis = cross(a, b);
  only(q, (x) => parallel(directionsIn(x)[0], axis));
  for (const link of [q.image, q.app]) if (link) assert.ok(zonesIn(link).some((z) => parallel(z, axis)), `${q.id}: ${link}`);
};
const zonesIn = (link: string) => figureView({ app: link }, COL).view.zones?.shown.map((z) => z.axis) ?? [];
/** The answer is this number (of faces, directions, …). */
const count = (n: number): Check => (q) => only(q, (a) => numberIn(a) === n);
const faces = (id: GroupId, hkl: Vec3) => imagesOf(ops(id), normal(id, hkl)).length;
/** The image answers show the orbit under this group of the starting pole that their links name. */
const orbit = (id: GroupId): Check => (q) => {
  const start = stateOfHash(right(q))!;
  const wanted = imagesOf(ops(id), pole(start.az, start.theta > 90 ? start.theta - 180 : start.theta));
  only(q, (link) => {
    const drawn = polesOf(link).map((p) => p.p);
    return drawn.length === wanted.length && wanted.every((p) => drawn.some((o) => near(o, p)));
  });
};
/** The answer names where an operation takes a pole: the place, and ● or ○. */
const image = (id: GroupId, place: 'same' | 'reflected'): Check => (q) => {
  const [p] = imagesOf(ops(id), GENERAL).filter((o) => !near(o, GENERAL));
  const a = project(GENERAL), b = project(p), places = { same: [1, 1], reflected: [1, -1] };
  // reflected: in the line to the right, along which the axis of the question lies
  const [sx, sy] = places[place];
  assert.ok(same(b.x - CENTRE, sx * (a.x - CENTRE)) && same(b.y - CENTRE, sy * (a.y - CENTRE)), q.id);
  const words = { same: /derselben|dieselbe|same/, reflected: /gespiegelt|reflected/i }[place];
  only(q, (x) => words.test(x) && x.includes(b.upper ? '●' : '○'));
};
/** The answers are symbols of point groups; the correct one names the symmetry of these operations. */
const symmetry = (operations: () => readonly Mat3[]): Check => (q) => only(q, (a) => kindOf(a) === kind(operations()));
/** The point group that a crystal m3̄m keeps when this direction is distinguished, as a line or as an arrow. */
const kept = (uvw: Vec3, line: boolean) => () => keeping(GALENA, normalize(uvw), line);
/** The labels of the viewing directions that carry symmetry elements; every label is checked with its directions. */
function viewingDirections(id: GroupId): string[] {
  return pointGroup(id).directions.filter((d) => d.symbol && d.symbol !== '1').map((d) => {
    const [uvw] = directionsIn(d.label);
    assert.ok(d.dirs.some((v) => sameLine(v, direction(id, uvw))), `${id}: ${d.label}`);
    for (const m of d.mirrors) assert.ok(d.dirs.some((v) => sameLine(v, m.normal)), `${id}: ${d.label}`);
    return d.label;
  });
}
/** A position of the full symbol: its viewing direction and its symbol. */
function position(id: GroupId, nr: number, label: string, symbol: string) {
  const d = pointGroup(id).directions[nr - 1];
  assert.deepEqual([d.label, d.symbol], [label, symbol], id);
  return d;
}
/** Hexagonal: the directions of the answers, in Cartesian coordinates. */
const hexagonal = (holds: (d: Vec3) => boolean): Check => (q) => only(q, (a) => holds(direction('6/mmm', directionsIn(a)[0])));
/** Hexagonal: the pole of a face lies on the primitive circle in the direction that the correct answer names. */
const hexagonalPole = (hkl: Vec3): Check => (q) => {
  const p = normal('6/mmm', hkl);
  assert.ok(same(p[2], 0), q.id);
  only(q, (a) => directionsIn(a).length > 0 && near(direction('6/mmm', directionsIn(a)[0]), p));
};
/** The stereogram of hexagonal prism and pinacoid is the same for both habits. */
function habits() {
  const link = '#m=forms&g=6/mmm&f=1,0,0&elements=0';
  assert.equal(imageContent(`${link}&aux=0.3`, COL), imageContent(`${link}&aux=2.5`, COL));
  const [tabular, acicular] = [0.3, 2.5].map((distance) => crystalOf('6/mmm', '1,0,0', { distance }).faces);
  assert.deepEqual([habitOf(tabular).type, habitOf(acicular).type], ['planar', 'prismatic']);
  const largest = (list: typeof tabular, closing: boolean) => Math.max(...list.filter((f) => f.closing === closing).map((f) => area(f.verts)));
  assert.ok(largest(tabular, true) > largest(tabular, false));
  assert.ok(largest(acicular, true) < largest(acicular, false));
}

// ------------------------------------------------------------------ the questions
/** What the questions give, see givenIn(); the others give no such value. Who changes one adapts the check too. */
const GIVEN: Record<string, string> = {
  'proj-1-06': '-30° 90°', 'proj-2-01': '(101) [001]', 'proj-2-02': '(1-1-1) [001]', 'proj-2-04': '30° 40°',
  'proj-2-05': '[001]', 'proj-2-06': '(100) (111) 45° 54.74° 90° 90° [001]', 'proj-2-07': '0°',
  'proj-3-01': '109.47°',
  'zon-1-05': '(112) [1-10]', 'zon-1-06': '(011) (100)', 'zon-1-07': '(100)', 'zon-2-01': '(011) (10-1) (110)',
  'zon-2-02': '[0-11] [101]', 'zon-2-03': '(uvw) [uvw]', 'zon-2-04': '(101) [-101]',
  'zon-2-05': '(110) 3 6 7.4 9 ⟨100⟩ ⟨110⟩', 'zon-2-06': '(011) (1-21)', 'zon-2-07': '[001] [100]',
  'zon-2-08': '[111]', 'zon-3-02': '(011) (100) [0-11]',
  'form-1-05': '16 4/mmm {hkl}', 'form-1-07': '4/mmm', 'form-2-01': '4/mmm {110}', 'form-2-02': '8',
  'form-2-03': '(111) [100]', 'form-2-04': '4/m 4/mmm 8 {111} {111}', 'form-3-01': '4 {hkl}', 'form-3-02': '4/mmm',
  'sym-1-04': '2', 'sym-1-06': '-4 4 4 4', 'sym-1-07': 'm-3m {111}', 'sym-2-01': '2/m', 'sym-2-02': '2',
  'sym-2-03': '-4 4', 'sym-2-04': 'mmm', 'sym-2-05': 'm-3m {112}', 'sym-3-01': '4', 'sym-3-02': '3',
  'sym-3-03': '{111}',
  'hab-2-02': '{001} {100}', 'hab-2-03': '{100} {110} {111} {421}',
  'blick-1-05': '2/m 2/m 4/m', 'blick-1-06': '2/m 2/m 2/m', 'blick-2-01': 'm-3m', 'blick-2-02': '2 4 m-3m m-3m',
  'blick-2-03': '4mm', 'blick-2-04': '2 2 mm2', 'blick-2-05': '-3 2/m', 'blick-3-01': '31m', 'blick-3-02': '3 ⟨-110⟩',
  'hex-1-04': '[010]', 'hex-1-06': '2/m 2/m 6/m ⟨110⟩ ⟨210⟩', 'hex-2-01': '(100)', 'hex-2-02': '6/mmm [100] ⟨100⟩',
  'hex-2-03': '[100] [210]', 'hex-2-04': '(110)', 'hex-3-01': '(112)',
  'lag-3-01': '(001) 4/mmm', 'lag-3-02': '-4 -4', 'lag-3-03': '-43m .3m 24 48 m-3m {111} {111}',
  'lag-3-04': '23 4m.m 6 m-3m {100}', 'lag-3-05': '23 [111]', 'lag-3-06': 'm-3m ⟨110⟩',
  'lag-3-07': '24 24d 24e m-3m {112} {210} {221}', 'lag-3-08': '23 {100}',
  'verz-3-02': '[110] m-3m', 'verz-3-04': '[111] {111}', 'verz-3-05': '[001] m-3m', 'verz-3-07': '4mm m-3m',
  'form-2-10': '[001]', 'form-2-08': 'm-3m {112}',
  'hex-2-06': '[111] m-3m',
  'proj-3-04': '20 50 mm mm', 'proj-3-05': '120°', 'proj-3-06': '0° 45° 90°', 'pg-2-03': '-4', 'pg-2-04': '-6',
  'pg-2-05': '2', 'pg-2-06': '4/mmm 90°', 'sym-2-07': '2', 'form-1-11': 'm-3 m-3m',
  'form-3-05': '(001) (001) (100) (110) (110) 4/mmm', 'zon-2-09': '(001) (100)', 'zon-3-03': '[001] [111]',
  'zon-3-04': '0° 30°', 'zon-3-05': '(010) (012) (100) (101)', 'zon-3-06': '(101) 2a [101]', 'hex-1-09': '32',
  'hex-2-07': '32', 'hex-3-06': '51.8° 54.74° [111] {101}', 'lag-3-09': 'm-3m', 'verz-3-09': '3 [001]',
  'verz-3-10': '[001] {111}',
};
const CHECKS: Record<string, Check> = {
  // projection
  'proj-1-06': drawnPole({ phi: 90, rho: -30 }),
  'proj-2-01': writtenAngles(angles(normal(GALENA, [1, 0, 1]))),
  'proj-2-02': drawnPole(angles(normal(GALENA, [1, -1, -1]))),
  'proj-2-03': (q) => {
    const rho = (2 * Math.atan(0.5) * 180) / Math.PI, { x, y } = project(pole(0, rho));
    assert.ok(same(Math.hypot(x - CENTRE, y - CENTRE), RADIUS / 2), q.id);
    only(q, (a) => numberIn(a) === Math.round(rho));
  },
  'proj-2-04': (q) => {
    const face = pole(30, 40);
    assert.ok(at(angles(face), { phi: 30, rho: 40 }), q.id);
    writtenAngles(angles(scale(face, -1)))(q);
  },
  'proj-2-05': (q) => {
    const drawn = polesOf(q.app!);
    only(q, (a) => {
      const p = drawn.find((x) => near(x.p, normal(GALENA, facesIn(a)[0])));
      assert.ok(p, `${q.id}: ${a} is no face of the crystal`);
      return drawn.some((o) => o !== p && samePlace(o.p, p.p));
    });
  },
  'proj-2-06': (q) => {
    const [a, b] = ([[1, 1, 1], [1, 0, 0]] as Vec3[]).map((hkl) => normal(GALENA, hkl));
    assert.ok(at(angles(a), { phi: 45, rho: 54.74 }) && at(angles(b), { phi: 90, rho: 90 }), q.id);
    angle(a, b)(q);
  },
  'proj-2-07': (q) => {
    const path = [20, 40, 60, 80].map((rho) => [pole(0, rho), pole(0, -rho)]);
    for (const [p, o] of path) assert.ok(samePlace(p, o) && project(p).upper && !project(o).upper && project(p).x > CENTRE && same(project(p).y, CENTRE), q.id);
    assert.ok(path.every(([p], i) => !i || project(p).x > project(path[i - 1][0]).x), q.id);
    only(q, (a) => /auf derselben Strecke zurück|back along the same/.test(a));
  },
  'proj-3-01': (q) => {
    const a = normal(GALENA, [1, 1, 1]), b = normal(GALENA, [1, 1, -1]);
    assert.ok(same(180 - degrees(a, b), 109.47, 0.005), q.id);
    angle(a, b)(q);
  },

  // zones
  'zon-1-04': zoneAxis([0, 1, 0], [1, 0, 1]),
  'zon-1-05': (q) => {
    const face: Vec3 = [1, 1, 2], axis: Vec3 = [1, -1, 0];
    assert.equal(dot(face, axis), 0);
    only(q, (a) => /^(Ja|Yes), .* = 0$/.test(a) && sumOf(a, face, axis));
  },
  'zon-1-06': zoneAxis([1, 0, 0], [0, 1, 1]),
  'zon-1-07': (q) => only(q, (a) => dot([1, 0, 0], directionsIn(a)[0]) === 0),
  'zon-2-01': (q) => {
    const axis = cross([1, 1, 0], [0, 1, 1]), face: Vec3 = [1, 0, -1], belongs = dot(face, axis) === 0;
    for (const a of answersOf(q)) assert.deepEqual(facesIn(a), [face], `${q.id}: ${a}`);
    only(q, (a) => parallel(directionsIn(a)[0], axis) && !/ nicht | not /.test(a) === belongs);
  },
  'zon-2-02': (q) => {
    const face = cross([1, 0, 1], [0, -1, 1]);
    only(q, (a) => { const f = facesIn(a); return f.length === 2 && f.every((x) => parallel(x, face)) && near(f[0], scale(f[1], -1)); });
  },
  'zon-2-03': (q) => {
    const groups: [RegExp, GroupId][] = [[/^(kubisch|cubic):/, GALENA], [/^tetragonal:/, '4/mmm'], [/^(orthorhombisch|orthorhombic):/, 'mmm']];
    const [a, b, c] = latticeOf('mmm').basis.map(length);
    assert.ok(!same(a, b) && !same(a, c) && !same(b, c) && !same(length(latticeOf('4/mmm').basis[2]), 1), 'the lattices of the question');
    only(q, (x) => {
      const [, id] = groups.find(([name]) => name.test(x))!, [uvw] = directionsIn(x);
      assert.deepEqual(facesIn(x), [uvw], `${q.id}: ${x}`);
      return near(direction(id, uvw), normal(id, uvw));
    });
  },
  'zon-2-04': (q) => {
    assert.equal(dot([1, 0, 1], [-1, 0, 1]), 0);
    assert.ok(same(dot(normal('4/mmm', [1, 0, 1]), direction('4/mmm', [-1, 0, 1])), 0), q.id);
    only(q, (a) => /^(Ja|Yes), .* = 0;/.test(a) && sumOf(a, [1, 0, 1], [-1, 0, 1]));
  },
  'zon-2-05': (q) => {
    const lines = ([[1, 0, 0], [1, 1, 0]] as Vec3[]).map((uvw) => imagesOf(ops(GALENA), direction(GALENA, uvw)));
    assert.deepEqual(lines.map((l) => l.length / 2), [3, 6]);
    count(lines.flat().filter((d) => same(dot(d, normal(GALENA, [1, 1, 0])), 0)).length / 2)(q);
  },
  'zon-2-06': (q) => only(q, (a) => parallel(directionsIn(a)[0], cross([1, -2, 1], [0, 1, 1]))),
  'zon-2-07': (q) => only(q, (link) => {
    const circles = imageScene(link, COL)!.zones!;
    assert.equal(circles.length, 1, link);
    return sameLine(circles[0].normal, direction(GALENA, [1, 0, 0]));
  }),
  'zon-2-08': (q) => {
    const { system, projection } = { ...pointGroup(GALENA), ...stateOfHash(q.app!)! }, turn = projectionMatrix(system, projection, latticeOf(GALENA))!;
    assert.ok(near(mulVec(turn, normalize([1, 1, 1])), [0, 0, 1]), q.id);
    const drawn = polesOf(q.app!);
    only(q, (a) => {
      const face = facesIn(a)[0], p = mulVec(turn, normal(GALENA, face));
      assert.ok(drawn.some((x) => near(x.p, p)), `${q.id}: ${a} is not drawn`);
      assert.equal(project(p).onPrimitive, dot(face, [1, 1, 1]) === 0, a);
      return project(p).onPrimitive;
    });
  },
  'zon-3-01': (q) => {
    // also without right angles between face and direction of the same indices
    for (const id of [GALENA, '4/mmm', '6/mmm'] as const) {
      for (const f of [[1, 1, 0], [0, 1, 1], [-1, 0, 1]] as Vec3[]) {
        assert.equal(dot(f, [1, -1, 1]), 0);
        assert.ok(same(degrees(direction(id, [1, -1, 1]), normal(id, f)), 90), id);
      }
    }
    count(90)(q);
  },
  'zon-3-02': (q) => {
    only(q, (a) => dot(facesIn(a)[0], [0, -1, 1]) === 0);
    assert.deepEqual(facesIn(right(q)), [add([1, 0, 0], [0, 1, 1])]);
  },

  // forms
  'form-1-05': count(faces('4/mmm', [2, 1, 1])),
  'form-1-07': (q) => {
    const poles = polesOf(q.image!).map((p) => p.p);
    assert.equal(poles.length, pointGroup('4/mmm').order);
    for (const p of poles) assert.equal(onMirror('4/mmm', p).length + onAxis('4/mmm', p).length, 0);
    only(q, (a) => /^(Allgemein, .* auf keinem Symmetrieelement|General, .* on no symmetry element)$/.test(a));
  },
  'form-2-01': count(faces('4/mmm', [1, 1, 0])),
  'form-2-02': (q) => only(q, (a) => imagesOf(ops(groupOf(a)), GENERAL).length === 8),
  'form-2-03': (q) => {
    const axis: Vec3 = [1, 0, 0], p = normal(GALENA, [1, 1, 1]), rho = degrees(axis, p);
    for (const t of [30, 77, 150, 260]) {
      const c = Math.cos((t * Math.PI) / 180), s = Math.sin((t * Math.PI) / 180);
      assert.ok(same(degrees(axis, mulVec([[1, 0, 0], [0, c, -s], [0, s, c]], p)), rho), q.id);
    }
    assert.ok(Math.abs(rho - 90) > 1, 'a great circle');
    assert.match(plain(q.explanation).replace(',', '.'), new RegExp(`${rho.toFixed(2)}°`));
    only(q, (a) => /Kleinkreis|small circle/.test(a));
  },
  'form-2-04': (q) => {
    const p = normal('4/m', [1, 1, 1]), general = keeping('4/m', p).length === 1;
    assert.equal(faces('4/mmm', [1, 1, 1]), 8);
    assert.ok(onMirror('4/mmm', p).length > 0 && onMirror('4/m', p).length === 0);
    only(q, (a) => /allgemein|general/.test(a) === general && numberIn(a) === faces('4/m', [1, 1, 1]));
  },
  'form-3-01': (q) => {
    const p = normal('4', [2, 1, 0]);
    assert.ok(same(p[2], 0) && keeping('4', p).length === 1 && onMirror('4', p).length === 0, q.id);
    assert.deepEqual(([[2, 1, 1], [2, 1, 0]] as Vec3[]).map((hkl) => formOfFace('4', hkl).name), ['tetragonal pyramid', 'tetragonal prism']);
    only(q, (a) => /^(Eine Grenzform: das tetragonale Prisma|A limiting form: the tetragonal prism)/.test(a));
  },
  'form-3-02': (q) => {
    const parts: [RegExp, number][] = [[/Sechzehntel|sixteenth/, 16], [/Achtundvierzigstel|forty-eighth/, 48], [/Achtel|eighth/, 8], [/Viertel|quarter/, 4]];
    only(q, (a) => parts.find(([word]) => word.test(a))![1] === imagesOf(ops('4/mmm'), GENERAL).length);
  },

  // symmetry elements
  'sym-1-03': image('mc', 'same'),
  'sym-1-04': image('2b', 'reflected'),
  'sym-1-06': (q) => {
    const quarter: Mat3 = [[0, -1, 0], [1, 0, 0], [0, 0, 1]];
    for (const [id, changes] of [['-4', true], ['4', false]] as const) {
      const poles = imagesOf(ops(id), GENERAL);
      assert.equal(poles.length, 4);
      for (const p of poles) { const [x, y, z] = mulVec(quarter, p); assert.ok(poles.some((o) => near(o, [x, y, changes ? -z : z])), id); }
    }
    only(q, (a) => /Vierteldrehung|quarter turn/.test(a));
  },
  'sym-1-07': (q) => {
    const symbols = onAxis(GALENA, normal(GALENA, [1, 1, 1])).map((a) => String(a.symbol));
    only(q, (a) => symbols.includes(a.match(/-?\d/)?.[0] ?? ''));
  },
  'sym-2-01': orbit('2/mb'),
  'sym-2-02': (q) => {
    const all = generated([ops('2c').find((m) => !equal(m, E))!, ops('mc').find((m) => !equal(m, E))!]), { axes, mirrors } = elementsOf(all);
    assert.ok(all.some((m) => equal(m, INVERSION)));
    assert.deepEqual([axes.map((a) => a.symbol), mirrors.length], [['2'], 1]);
    only(q, (a) => /Inversionszentrum|inversion centre/.test(a));
  },
  'sym-2-03': orbit('-4'),
  'sym-2-04': (q) => {
    const poles = polesOf(q.app!).map((p) => p.p), places = poles.filter((p, i) => poles.findIndex((o) => samePlace(o, p)) === i);
    assert.ok(imagesOf(ops('mmm'), poles[0]).every((p) => poles.some((o) => near(o, p))), q.id);
    assert.deepEqual([poles.filter(upper).length, poles.filter(lower).length, places.length], [4, 4, 4]);
    for (const p of places) assert.ok(poles.some((o) => samePlace(o, p) && upper(o)) && poles.some((o) => samePlace(o, p) && lower(o)));
    only(q, (a) => /^(Vier Stellen, an jeder ein Punkt im Kreis|Four places, each with a dot in a circle)$/.test(a));
  },
  'sym-2-05': (q) => {
    const p = normal(GALENA, [1, 1, 2]);
    assert.ok(onMirror(GALENA, p).length > 0 && onAxis(GALENA, p).length === 0);
    only(q, (a) => Number(a.match(/; (\d+)/)![1]) === faces(GALENA, [1, 1, 2]) && /Spiegelebenen|mirror planes/.test(a));
  },
  'sym-3-01': symmetry(() => symmetryOf(imagesOf(ops('4'), GENERAL))),
  'sym-3-02': symmetry(() => symmetryOf(imagesOf(ops('3'), GENERAL))),
  'sym-3-03': symmetry(() => symmetryOf(imagesOf(ops('-43m'), normal('-43m', [1, 1, 1])))),

  // habit
  'hab-1-07': (q) => { habits(); only(q, (a) => /^(Gar nicht|Not at all)/.test(a)); },
  'hab-2-01': (q) => {
    // cube and octahedron from equal distances on, the octahedron faces twice as fast: smaller in
    // relation to the whole surface, until they are gone
    const planes = ([[1, 0, 0], [1, 1, 1]] as Vec3[]).map((hkl) => imagesOf(ops(GALENA), normal(GALENA, hkl)));
    const share = (time: number) => {
      const body = intersect(planes.flatMap((list, form) => list.map((n) => ({ n, t: 1 + (form + 1) * time, form }))));
      const sum = (form: number) => body.faces.filter((f) => f.form === form).reduce((s, f) => s + area(f.verts), 0);
      return sum(1) / (sum(0) + sum(1));
    };
    const shares = [0, 0.5, 1, 2].map(share);
    assert.ok(shares[0] > 0 && shares[0] < 1 && shares.every((s, i) => !i || s < shares[i - 1]), shares.join(' '));
    assert.equal(share(4), 0);
    only(q, (a) => /kleiner|smaller/.test(a));
  },
  'hab-2-02': (q) => {
    // habits(): the pinacoid, at the smaller distance (it grew more slowly), has the larger faces; same forms and poles
    habits();
    only(q, (a) => /^(Die Pinakoidflächen sind grösser|The pinacoid faces are larger)|Pinakoid langsamer|pinacoid grows more slowly|dieselbe Tracht|same combination of forms/.test(a));
  },
  'hab-2-03': (q) => {
    assert.equal(faces(GALENA, [4, 2, 1]), 48);
    assert.deepEqual(exampleById('galena')!.forms.map((f) => faces(GALENA, f.hkl)).sort((a, b) => a - b), [6, 8, 12]);
    only(q, (a) => /^(Langsam wachsende, meist niedrig indizierte|Slowly growing faces, mostly with low indices)/.test(a));
  },

  // viewing directions
  'blick-1-01': (q) => only(q, (a) => a === viewingDirections('4/mmm').join(', ')),
  'blick-1-02': (q) => only(q, (a) => a === viewingDirections(GALENA).join(', ')),
  'blick-1-03': (q) => {
    assert.deepEqual(viewingDirections('2/mb'), ['[010]']);
    only(q, (a) => /^(Eine|One):.*\[010\]/.test(a));
  },
  'blick-1-05': (q) => {
    const { axes, mirrors } = position('4/mmm', 2, '⟨100⟩', '2/m');
    for (const uvw of [[1, 0, 0], [0, 1, 0]] as Vec3[]) {
      const d = direction('4/mmm', uvw);
      assert.ok(axes.some((a) => a.symbol === '2' && sameLine(a.dir, d)) && mirrors.some((m) => sameLine(m.normal, d)), uvw.join());
    }
    only(q, (a) => /^2.*(entlang a und b|along a and b)/.test(a));
  },
  'blick-1-06': (q) => only(q, (a) => pointGroup(groupOf(a)).full === '2/m 2/m 2/m'),
  'blick-1-07': (q) => {
    // every answer as a criterion: does it pick out exactly the cubic groups?
    const criteria: [RegExp, (s: string[]) => boolean][] = [
      [/^(An einer 3 oder -3 an zweiter|By a 3 or -3 in the second)/, (s) => /^-?3$/.test(s[1])],
      [/^(An einer 4 an erster|By a 4 in the first)/, (s) => s[0].startsWith('4')],
      [/drei Positionen|three positions/, (s) => s.length === 3],
      [/^(An einem m an erster|By an m in the first)/, (s) => s[0] === 'm'],
    ];
    only(q, (a) => GROUP_IDS.every((id) => criteria.find(([text]) => text.test(a))![1](pointGroup(id).symbol.match(/-?\d(\/m)?|m/g)!) === (pointGroup(id).system === 'cubic')));
  },
  'blick-2-01': (q) => only(q, (a) => a === pointGroup(GALENA).full),
  'blick-2-02': (q) => only(q, (a) => {
    const d = direction(GALENA, directionsIn(a)[0]);
    return /Spiegel|[Mm]irror/.test(a) ? pointGroup(GALENA).mirrors.some((m) => sameLine(m.normal, d)) : onAxis(GALENA, d).some((x) => x.symbol === a[0]);
  }),
  'blick-2-03': (q) => {
    // the normals point down and to the right, so the lines are the horizontal and the vertical one
    const { mirrors } = position('4mm', 2, '⟨100⟩', 'm');
    assert.equal(mirrors.length, 2);
    for (const n of [[1, 0, 0], [0, 1, 0]] as Vec3[]) assert.ok(mirrors.some((m) => sameLine(m.normal, n)));
    only(q, (a) => /waagrechte|horizontal/.test(a));
  },
  'blick-2-04': (q) => {
    const [axis] = position('mm2', 3, '[001]', '2').axes;
    assert.equal(onMirror('mm2', axis.dir).length, 2);
    only(q, (a) => sameLine(direction('mm2', directionsIn(a)[0]), axis.dir) && /Schnittgeraden|line of intersection/.test(a));
  },
  'blick-2-05': (q) => only(q, (a) => a === pointGroup('m-3').symbol && pointGroup('m-3').full === '2/m -3'),
  'blick-3-01': (q) => {
    const { mirrors } = position('31m', 3, '⟨210⟩', 'm');
    assert.equal(mirrors.length, pointGroup('31m').mirrors.length);
    only(q, (a) => directionsIn(a).some((uvw) => mirrors.some((m) => sameLine(m.normal, direction('31m', uvw)))) && / (die 3\.|the 3rd) /.test(a));
  },
  'blick-3-02': (q) => only(q, (a) => equivalent('6/mmm', directionsIn(a)[0], [-1, 1, 0])),

  // hexagonal axes
  'hex-1-03': (q) => only(q, (a) => {
    const [x, y, z] = directionsIn(a).map((uvw) => direction('6/mmm', uvw));
    return [[x, y], [x, z], [y, z]].every(([u, v]) => same(degrees(u, v), 120));
  }),
  'hex-1-04': hexagonal((d) => same(dot(d, direction('6/mmm', [0, 1, 0])), 0)),
  'hex-1-05': hexagonal((d) => ([[1, 0, 0], [0, 1, 0]] as Vec3[]).every((uvw) => same(degrees(d, direction('6/mmm', uvw)), 60))),
  'hex-1-06': (q) => {
    assert.ok(equivalent('6/mmm', [1, 1, 0], [1, 0, 0]) && !equivalent('6/mmm', [2, 1, 0], [1, 0, 0]));
    assert.ok(!equivalent('4/mmm', [1, 1, 0], [1, 0, 0]));
    assert.deepEqual(viewingDirections('6/mmm').slice(1), ['⟨100⟩', '⟨210⟩']);
    only(q, (a) => /\[110\] = −a₃.*⟨100⟩/.test(a));
  },
  'hex-2-01': hexagonalPole([1, 0, 0]),
  'hex-2-02': (q) => only(q, (a) => equivalent('6/mmm', directionsIn(a)[0], [1, 0, 0])),
  'hex-2-03': angle(direction('6/mmm', [2, 1, 0]), direction('6/mmm', [1, 0, 0])),
  'hex-2-04': hexagonalPole([1, 1, 0]),
  'hex-3-01': (q) => {
    const [h, k, l] = [1, 1, 2];
    only(q, (a) => (a.match(/-?\d/g) ?? []).join() === [h, k, -(h + k), l].join());
  },

  // site symmetry, forms and eigensymmetry
  'lag-3-01': symmetry(() => keeping('4/mmm', [0, 0, 1])),
  'lag-3-02': symmetry(() => keeping('-4', [0, 0, 1])),
  'lag-3-03': (q) => {
    const p = normal(GALENA, [1, 1, 1]);
    for (const id of [GALENA, '-43m'] as const) {
      assert.equal(kind(keeping(id, p)), kindOf('3m'), id);
      assert.equal(crystalForms(id).find((f) => f.face === '1,1,1')!.faceSymmetry, '.3m', id);
    }
    assert.deepEqual([pointGroup(GALENA).order, pointGroup('-43m').order], [48, 24]);
    count(faces('-43m', [1, 1, 1]))(q);
  },
  'lag-3-04': (q) => {
    const symbol = (id: GroupId) => crystalForms(id).find((f) => f.face === '1,0,0')!.faceSymmetry;
    assert.deepEqual([symbol(GALENA), faces(GALENA, [1, 0, 0]), kind(keeping('23', [1, 0, 0]))], ['4m.m', 6, kindOf('2')]);
    only(q, (a) => a === symbol('23'));
  },
  'lag-3-05': count(imagesOf(ops('23'), direction('23', [1, 1, 1])).length),
  'lag-3-06': count(imagesOf(ops(GALENA), direction(GALENA, [1, 1, 0])).length / 2),
  'lag-3-07': (q) => {
    const sites = ([[2, 2, 1], [1, 1, 2], [2, 1, 0]] as Vec3[]).map((hkl) => {
      const p = normal(GALENA, hkl), type = formOfFace(GALENA, hkl).type;
      assert.deepEqual([faces(GALENA, hkl), onAxis(GALENA, p).length], [24, 0], hkl.join());
      return { letter: crystalForms(GALENA).find((f) => f.type === type)!.letter, mirrors: onMirror(GALENA, p).map((m) => m.position) };
    });
    assert.deepEqual(sites.map((s) => s.letter), ['e', 'e', 'd']);
    assert.deepEqual(sites[0].mirrors, sites[1].mirrors);
    assert.notDeepEqual(sites[0].mirrors, sites[2].mirrors);
    only(q, (a) => /Spiegelebenen einer anderen Blickrichtung|mirror planes of a different viewing direction/.test(a));
  },
  'lag-3-08': (q) => {
    const own = kind(symmetryOf(imagesOf(ops('23'), [1, 0, 0])));
    only(q, (a) => { const [generating, eigen] = a.split(', ').map((x) => x.split(' ').at(-1)!); return generating === '23' && kindOf(eigen) === own; });
  },

  // distorted crystals
  'verz-3-02': symmetry(kept([1, 1, 0], true)),
  'verz-3-04': (q) => {
    const axis = normalize([1, 1, 1]), parts = split(imagesOf(ops(GALENA), axis), kept([1, 1, 1], true)());
    assert.deepEqual(parts.map((p) => p.length), [2, 6]);
    assert.ok(parts[1].every((p) => !same(dot(p, axis), 0)), 'a prism');
    only(q, (a) => /\(2 .*(Rhomboeder|rhombohedron) \(6 /.test(a));
  },
  'verz-3-05': symmetry(kept([0, 0, 1], false)),
  'verz-3-06': (q) => only(q, (a) => {
    // polar: the sum of the operations keeps a direction
    const id = groupOf(a), polar = [0, 1, 2].some((i) => length(ops(id).reduce<Vec3>((s, m) => add(s, m[i]), [0, 0, 0])) > 1e-6);
    assert.equal(pointGroup(id).polar, polar, id);
    return polar;
  }),
  'verz-3-07': (q) => count(pointGroup(GALENA).order / kept([0, 0, 1], false)().length)(q),
  'form-2-10': (q) => {
    const parts = split(imagesOf(ops(GALENA), [1, 0, 0]), kept([0, 0, 1], true)());
    assert.deepEqual(parts.map((p) => p.length), [2, 4]);
    assert.ok(parts[1].every((p) => same(p[2], 0)) && kind(kept([0, 0, 1], true)()) === kindOf('4/mmm'));
    only(q, (a) => /^Pina[ck]oid \{001\} .* tetragonal\S* (Prisma|prism) \{100\}$/.test(a));
  },
  'form-2-08': count(faces(GALENA, [1, 1, 2])),
  'hex-2-06': symmetry(kept([1, 1, 1], true)),

  // later questions, in the order of the chapters
  'proj-3-04': (q) => {
    const rho = (2 * Math.atan(20 / 50) * 180) / Math.PI, { x, y } = project(pole(0, rho));
    assert.ok(same(Math.hypot(x - CENTRE, y - CENTRE) / RADIUS, 20 / 50), q.id);
    only(q, (a) => same(numberIn(a), rho, 0.05));
  },
  'proj-3-05': (q) => {
    const { x, y } = project(pole(0, -60)), [wrong, correct] = [Math.tan(Math.PI / 3), Math.hypot(x - CENTRE, y - CENTRE) / RADIUS];
    assert.ok(same(numberIn(answersOf(q)[1]), correct, 0.005), q.id);
    only(q, (a) => same(numberIn(a), wrong, 0.005));
  },
  'proj-3-06': (q) => {
    const [a, b] = [pole(0, 45), pole(90, 45)];
    assert.ok(near(a, normal(GALENA, [0, 1, 1])) && near(b, normal(GALENA, [1, 0, 1])), q.id);
    angle(a, b)(q);
  },
  'pg-2-03': (q) => {
    const quarter = ops('-4').find((m) => det(m) < 0)!;
    assert.ok(equal(mulMat(quarter, quarter), [[-1, 0, 0], [0, -1, 0], [0, 0, 1]]), q.id);
    only(q, (a) => /^(Eine Drehung um|A rotation by) 180°$/.test(a));
  },
  'pg-2-04': (q) => {
    const poles = imagesOf(ops('-6'), GENERAL), up = poles.filter(upper);
    assert.deepEqual([poles.length, up.length], [6, 3]);
    assert.ok(up.every((p) => poles.some((o) => lower(o) && samePlace(o, p))), q.id);
    only(q, (a) => /^(An drei Stellen, je 120°|At three places, 120°)/.test(a));
  },
  'pg-2-05': symmetry(() => generated(ops('222').filter((m) => !equal(m, E)).slice(0, 2))),
  'pg-2-06': (q) => only(q, (a) => a === pointGroup('4/mmm').system),
  'pg-3-03': symmetry(() => generated([...ops('3'), ...ops('mc')])),
  'sym-1-09': (q) => {
    const reflections = ops('mm2').filter((m) => det(m) < 0), { axes, mirrors } = elementsOf(generated(reflections));
    assert.equal(reflections.length, 2);
    assert.deepEqual([axes.map((a) => a.symbol), mirrors.length], [['2'], 2]);
    assert.ok(mirrors.every((m) => same(dot(m, axes[0].dir), 0)) && same(dot(mirrors[0], mirrors[1]), 0));
    only(q, (a) => /^(Eine 2-zählige Drehachse|A 2-fold rotation axis) /.test(a));
  },
  'sym-1-10': (q) => only(q, (a) => generated([...ops(a[0] === '2' ? '2c' : groupOf(a[0])), ...ops('mc')]).some((m) => equal(m, INVERSION))),
  'sym-1-11': (q) => {
    assert.ok([pole(0, 40), pole(90, 40), pole(0, 0)].every((p) => imagesOf(ops('mmm'), p).length < 8), q.id);
    assert.deepEqual([imagesOf(ops('mmm'), pole(20, 40)).length, ops('mmm').length], [8, 8]);
    only(q, (answer) => /^(Alle Pole, die entstehen|All poles that arise)/.test(answer));
  },
  'sym-2-07': (q) => {
    const all = generated([...ops('2c'), ...ops('mb')]), { axes, mirrors } = elementsOf(all);
    assert.deepEqual([kind(all), axes.length, mirrors.length], [kindOf('mm2'), 1, 2]);
    assert.ok(mirrors.every((m) => same(dot(m, axes[0].dir), 0)) && same(dot(mirrors[0], mirrors[1]), 0), q.id);
    only(q, (a) => /^(Eine zweite Spiegelebene, die die Achse enthält|A second mirror plane that contains the axis)/.test(a));
  },
  'sym-2-08': (q) => only(q, (a) => ops(groupOf(a)).some((m) => equal(m, INVERSION))),
  'form-1-11': (q) => {
    const cubic = [...new Set(GROUP_IDS.filter((id) => pointGroup(id).system === 'cubic'))];
    assert.deepEqual(cubic.map((id) => faces(id, [1, 0, 0])), [6, 6, 6, 6, 6]);
    assert.deepEqual([pointGroup('m-3').order, pointGroup(GALENA).order, faces('m-3', [2, 1, 0]), faces(GALENA, [2, 1, 0])], [24, 48, 12, 24]);
    only(q, (a) => /^(Nein, der Würfel|No, the cube)/.test(a));
  },
  'form-3-05': (q) => {
    // a pole between (001) and (110), and a face of each form of the answers
    const p = normalize(add(normal('4/mmm', [0, 0, 1]), scale(normal('4/mmm', [1, 1, 0]), 0.7)));
    const forms: Record<string, Vec3> = { '{hhl}': [1, 1, 1], '{hkl}': [2, 1, 1], '{hk0}': [2, 1, 0], '{110}': [1, 1, 0] };
    only(q, (a) => {
      const face = forms[a.match(/\{.*\}/)![0]];
      assert.equal(Number(a.match(/(\d+) (Flächen|faces)/)![1]), faces('4/mmm', face), a);
      return face[0] === face[1] && face[2] !== 0 && imagesOf(ops('4/mmm'), p).length === faces('4/mmm', face);
    });
  },
  'form-3-06': (q) => only(q, (a) => {
    // striations along c on the face (100); the operations that keep the face must keep their direction
    const id = groupOf(a), along: Vec3 = [0, 0, 1];
    assert.ok(imagesOf(ops(id), [1, 0, 0]).length === 6, id);
    return keeping(id, [1, 0, 0]).every((m) => sameLine(mulVec(m, along), along));
  }),
  'zon-2-09': (q) => only(q, (a) => dot(facesIn(a)[0], cross([0, 0, 1], [1, 0, 0])) === 0),
  'zon-2-10': (q) => {
    const [axis] = zonesIn(q.app!), { x, y } = project(direction(GALENA, axis));
    assert.ok(same(x, CENTRE + RADIUS) && same(y, CENTRE), q.id);
    for (const rho of [-70, -20, 0, 50, 90]) for (const phi of [90, 270]) {
      assert.ok(same(degrees(pole(phi, rho), direction(GALENA, axis)), 90) && same(project(pole(phi, rho)).x, CENTRE), q.id);
    }
    only(q, (a) => /^(Eine senkrechte Gerade|A vertical straight line)/.test(a));
  },
  'zon-3-03': angle([0, 0, 1], normalize([1, 1, 1])),
  'zon-3-04': (q) => {
    const axis = pole(0, 30), on = (p: Vec3) => same(dot(p, axis), 0), side = pole(90, 90), nearest = pole(180, 60);
    assert.ok(on(side) && on(nearest), q.id);
    for (let t = 1; t < 180; t++) {
      const s = (t * Math.PI) / 180;
      assert.ok(degrees(add(scale(nearest, Math.cos(s)), scale(side, Math.sin(s))), [0, 0, 1]) > 60, q.id);
    }
    only(q, (a) => { const m = a.match(/φ = (\d+)°, ρ = (\d+)°/); return near(m ? pole(number(m[1]), number(m[2])) : [0, 0, 1], nearest); });
  },
  'zon-3-05': (q) => only(q, (a) => parallel(facesIn(a)[0], cross(cross([1, 0, 0], [0, 1, 2]), cross([0, 1, 0], [1, 0, 1])))),
  'zon-3-06': (q) => {
    const c: Vec3 = [0, 0, 1], wanted = [degrees(normalize([1, 0, 2]), c), degrees(normalize([1, 0, 1 / 2]), c)];
    only(q, (a) => {
      const n = [...a.matchAll(/(\d+(?:[.,]\d+)?)°/g)].map((m) => number(m[1]));
      return [n[0], n[1] ?? n[0]].every((x, i) => same(x, wanted[i], 0.05));
    });
  },
  'hex-1-08': (q) => {
    const axis = normalize([1, 1, 1]), parts = split(imagesOf(ops(GALENA), [1, 0, 0]), kept([1, 1, 1], true)());
    assert.deepEqual(parts.map((p) => p.length), [6]);
    assert.ok(parts[0].every((p) => { const d = Math.abs(dot(p, axis)); return d > 0.1 && d < 0.9; }), q.id);
    only(q, (a) => /^(Ein Rhomboeder|A rhombohedron)$/.test(a));
  },
  'hex-1-09': (q) => {
    const axes = pointGroup('321').axes;
    assert.deepEqual(axes.map((a) => a.symbol).sort(), ['2', '2', '2', '3']);
    only(q, (a) => a.toLowerCase().startsWith(pointGroup('321').system));
  },
  'hex-2-07': (q) => {
    const [r, z] = ([[1, 0, 1], [0, 1, 1]] as Vec3[]).map((hkl) => imagesOf(ops('321'), normal('321', hkl)));
    assert.ok(!r.some((p) => z.some((o) => near(o, p))) && same(r[0][2] ** 2, z[0][2] ** 2), q.id);
    assert.deepEqual([r, z].map((list) => list.filter(upper).length), [3, 3]);
    only(q, (a) => /zwei verschiedenen Rhomboedern|two different rhombohedra/.test(a));
  },
  'hex-3-05': (q) => {
    // the operations that map prism and each rhombohedron onto themselves
    const forms = ([[1, 0, 0], [1, 0, 1], [0, 1, 1]] as Vec3[]).map((hkl) => imagesOf(ops('321'), normal('321', hkl)));
    const own = symmetryOf(forms.flat()).filter((m) => forms.every((f) => f.every((p) => f.some((o) => near(o, mulVec(m, p))))));
    assert.equal(kind(own), kindOf('-3m'));
    assert.ok(ops('321').every((m) => det(m) > 0));
    only(q, (a) => /hat Spiegelebenen und|has mirror planes and/.test(a));
  },
  'hex-3-06': (q) => {
    const face = normal('321', [1, 0, 1]), rho = degrees(face, [0, 0, 1]), cube = degrees(normalize([1, 1, 1]), [1, 0, 0]);
    assert.ok(same(rho, 51.8, 0.05) && same(cube, 54.74, 0.005), q.id);
    // the edges at the corner on the axis
    const [a, b, c] = imagesOf(ops('3'), face), alpha = degrees(normalize(cross(a, b)), normalize(cross(b, c)));
    assert.equal(Math.round(alpha), 94);
    only(q, (x) => /^(Ein stumpfes|An obtuse)/.test(x) === rho < cube);
  },
  'lag-3-09': (q) => only(q, (a) => {
    const [symbol, n] = a.match(/^\S+(?: symmetry)? (\S+), (\d+)/)!.slice(1);
    const forms = crystalForms(GALENA).filter((f) => f.faceSymmetry === symbol);
    assert.ok(forms.length > 0, a);
    return forms.every((f) => {
      const list = crystalOf(GALENA, f.face).faces, edges = list[0].verts.map((v, i, all) => length(sub(v, all[(i + 1) % all.length])));
      assert.equal(list.length, Number(n), a);
      return edges.length === 3 && !same(edges[0], edges[1]) && !same(edges[1], edges[2]) && !same(edges[0], edges[2]);
    });
  }),
  'lag-3-10': (q) => only(q, (a) => formOfFace(groupOf(a), [1, 1, 1]).name === 'tetragonal pyramid'),
  'verz-3-09': (q) => {
    const threefold = ops(GALENA).filter((m) => det(m) > 0 && same(m[0][0] + m[1][1] + m[2][2], 0)), group = kept([0, 0, 1], true)();
    assert.equal(threefold.length, 8);
    assert.ok(threefold.every((m) => same(mulVec(m, [0, 0, 1])[2], 0) && !group.some((g) => equal(g, m))), q.id);
    assert.ok(group.some((m) => equal(m, INVERSION)));
    only(q, (a) => /^(Jede Drehung um 120°|Every rotation by 120°)/.test(a));
  },
  'verz-3-10': (q) => {
    const group = kept([0, 0, 1], true)();
    assert.equal(kind(group), kindOf('4/mmm'));
    assert.deepEqual(split(imagesOf(ops(GALENA), normalize([1, 1, 1])), group).map((p) => p.length), [8]);
    only(q, (a) => /^(Eine tetragonale Dipyramide aus 8|A tetragonal dipyramid with 8)/.test(a));
  },
};

export function quizRecalculation(written: readonly Question[], notesFile: string) {
  test(`${notesFile}: order, axes and mirror planes tell the 32 point groups apart`, () => {
    const symbols = [...new Set(GROUP_IDS.map((id) => pointGroup(id).symbol))];
    assert.equal(symbols.length, 32);
    assert.equal(new Set(symbols.map(kindOf)).size, 32);
  });

  test(`${notesFile}: answers calculated again`, async (t) => {
    for (const [id, check] of Object.entries(CHECKS)) {
      await t.test(id, () => {
        const q = written.find((x) => x.id === id);
        assert.ok(q, `no question ${id}`);
        assert.equal(givenIn(q), GIVEN[id] ?? '', `${id}: what the question gives`);
        check(q);
      });
    }
  });
}
