import { test } from 'node:test';
import assert from 'node:assert/strict';
import { faceOrbit, latticeOf, latticeParams, pointGroup, SYSTEMS } from '../src/core.ts';
import { combinationOf, habitOf } from '../src/crystal.ts';
import { EXAMPLES, exampleById, REFERENCES } from '../src/examples.ts';
import { viewOf } from '../src/scene.ts';
import { DEFAULT_STATE, FACTOR_RANGE } from '../src/state.ts';
import { cross, dot, length, normalize, sub } from '../src/vectors.ts';

import type { Example } from '../src/examples.ts';
import type { Colors } from '../src/stereogram.ts';
import type { Vec3 } from '../src/vectors.ts';

const latticeFor = (x: Example) => latticeOf(x.group, latticeParams(x.group, x.lattice));
const bodyFor = (x: Example, factors: number[] = []) => combinationOf(x.group, x.forms, factors, { lattice: latticeFor(x) });

/** Every edge of a closed polyhedron belongs to two faces. */
function isClosed(faces: { verts: Vec3[] }[]): boolean {
  const key = (v: Vec3) => v.map((c) => c.toFixed(5)).join();
  const edges = new Map<string, number>();
  for (const f of faces) {
    f.verts.forEach((v, i) => {
      const e = [key(v), key(f.verts[(i + 1) % f.verts.length])].sort().join(' ');
      edges.set(e, (edges.get(e) ?? 0) + 1);
    });
  }
  return faces.length > 3 && [...edges.values()].every((n) => n === 2);
}

test('there are example crystals in every crystal system, with ids of their own and different forms', () => {
  assert.equal(new Set(EXAMPLES.map((x) => x.id)).size, EXAMPLES.length);
  for (const system of SYSTEMS) assert.ok(EXAMPLES.some((x) => pointGroup(x.group).system === system), system);
  for (const x of EXAMPLES) {
    const orbits = x.forms.map((f) => faceOrbit(x.group, f.hkl).map((h) => h.join()).sort().join(' '));
    assert.equal(new Set(orbits).size, x.forms.length, x.id);
    // the lattice of the example is one that the sliders can hold
    const params = latticeParams(x.group, x.lattice);
    for (const [k, v] of Object.entries(x.lattice ?? {})) assert.equal(params[k as keyof typeof params], v, `${x.id} ${k}`);
  }
});

test('the text of an example has the same paragraphs in both languages, and the literature names the book of the habit', () => {
  for (const x of EXAMPLES) {
    assert.equal(x.note[0].split('\n\n').length, x.note[1].split('\n\n').length, x.id);
    assert.ok(x.refs.includes('bos'), x.id);
    assert.equal(new Set(x.refs).size, x.refs.length, x.id);
    // no pages or figures in what is read: they are noted in the code
    assert.ok(![...x.note, ...x.refs.flatMap((key) => REFERENCES[key])].some((text) => /\b(S\.|pp?\.|Seiten?|pages?|Abb\.|Figs?\.|Tab\.|Table|Abschn\.|Sec\.) ?\d/.test(text)), x.id);
  }
});

test('an example has every face of its forms, and stays closed at the ends of the distance sliders', () => {
  for (const x of EXAMPLES) {
    const body = bodyFor(x);
    assert.ok(isClosed(body.faces), x.id);
    for (const f of body.forms) assert.equal(f.present, f.faces, `${x.id} ${f.hkl}`);
    assert.equal(body.form.length, body.faces.length);
    for (const factor of FACTOR_RANGE) {
      for (let i = 0; i < x.forms.length; i++) {
        const changed = bodyFor(x, x.forms.map((_, k) => (k === i ? factor : 1)));
        assert.ok(isClosed(changed.faces), `${x.id} form ${i} factor ${factor}`);
        assert.equal(changed.faces.length, changed.forms.reduce((n, f) => n + f.present, 0));
      }
    }
  }
});

test('faces given by intercepts cut the axes there', () => {
  const x = exampleById('dipyramids')!;
  const lattice = latticeFor(x), body = bodyFor(x);
  // the drawing moves and scales the body: compare the normals and the ratio of the central distances
  const distance = (form: number) => {
    const f = body.faces.find((face) => face.form === form && face.hkl.every((h) => h > 0))!;
    return dot(f.normal, f.verts[0]);
  };
  const d = ([h, k, l]: Vec3, t: number) => t / length([0, 1, 2].map((i) => h * lattice.reciprocal[0][i] + k * lattice.reciprocal[1][i] + l * lattice.reciprocal[2][i]) as Vec3);
  assert.ok(Math.abs(distance(1) / distance(0) - d([1, 1, 3], 2) / d([1, 1, 1], 1)) < 1e-9);
});

test('left quartz: trigonal dipyramid and trapezohedron lie to the left of the main rhombohedron, right quartz to the right', () => {
  for (const [id, side] of [['quartz-left', -1], ['quartz-right', 1]] as const) {
    const x = exampleById(id)!;
    const body = bodyFor(x);
    // the prism face (100), looked at from outside with c upwards
    const prism = body.faces.find((f) => f.hkl.join() === '1,0,0')!;
    const right = normalize(cross([0, 0, 1], prism.normal));
    const centre = (form: number) => {
      const faces = body.faces.filter((f) => f.form === form).map((f) => f.verts.reduce<Vec3>((s, v) => [s[0] + v[0] / f.verts.length, s[1] + v[1] / f.verts.length, s[2] + v[2] / f.verts.length], [0, 0, 0]));
      // the upper face of the form that looks most towards the prism face
      return faces.filter((c) => c[2] > 0).sort((a, b) => dot(b, prism.normal) - dot(a, prism.normal))[0];
    };
    const rhombohedron = centre(1);
    for (const form of [3, 4]) assert.equal(Math.sign(dot(sub(centre(form), rhombohedron), right)), side, `${id} form ${form}`);
  }
});

test('gypsum: the upper end faces make 36° with each other, as of the usual crystal (Dana: 36° 12′)', () => {
  const body = bodyFor(exampleById('gypsum')!);
  const [a, b] = body.faces.filter((f) => f.form === 2 && f.normal[2] > 0);
  assert.ok(Math.abs((Math.acos(dot(a.normal, b.normal)) * 180) / Math.PI - 36.2) < 0.5);
});

test('habit: a cube is isometric, a long prism prismatic, a flat one planar', () => {
  const box = (x: number, y: number, z: number) => {
    const corner = (i: number, j: number, k: number): Vec3 => [i * x, j * y, k * z];
    return [-1, 1].flatMap((s) => [
      { verts: [corner(s, -1, -1), corner(s, 1, -1), corner(s, 1, 1), corner(s, -1, 1)] },
      { verts: [corner(-1, s, -1), corner(1, s, -1), corner(1, s, 1), corner(-1, s, 1)] },
      { verts: [corner(-1, -1, s), corner(1, -1, s), corner(1, 1, s), corner(-1, 1, s)] },
    ]);
  };
  assert.deepEqual(habitOf(box(1, 1, 1)).type, 'isometric');
  assert.equal(habitOf(box(1, 1, 3)).type, 'prismatic');
  assert.equal(habitOf(box(3, 1, 3)).type, 'planar');
  const ratios = habitOf(box(4, 2, 1)).ratios;
  assert.ok(Math.abs(ratios[0] - 0.5) < 1e-9 && Math.abs(ratios[1] - 0.25) < 1e-9);
  assert.equal(habitOf(bodyFor(exampleById('galena')!).faces).type, 'isometric');
});

test('view: the poles of an example are those of its faces, in the colour of their form', () => {
  const col = { dir: [], forms: ['#1', '#2', '#3', '#4', '#5', '#6', '#7', '#8'] } as unknown as Colors;
  const state = { ...DEFAULT_STATE, mode: 'forms' as const, group: 'm-3m' as const, example: 'galena' };
  const view = viewOf(state, col);
  assert.equal(view.poles.length, 26);
  assert.deepEqual([...new Set(view.scene.poles.map((p) => p.color))], ['#1', '#2', '#3']);
  // in the mode of the point groups the example is not shown
  assert.equal(viewOf({ ...state, mode: 'group' }, col).crystal, null);
  // the form of the same group without the example
  assert.equal(viewOf({ ...state, example: '' }, col).crystal?.example, null);
});
