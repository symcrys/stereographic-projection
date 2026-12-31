// The adapter to symcrys against independent facts: the property counts of the crystal classes (ITA Vol. A, 2016,
// sec. 3.2.2; Borchardt-Ott & Sowa, Kristallographie, 2018), the frame of the app and closure of the operations.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crystalForms, faceNormalOf, formAt, GROUP_IDS, HEX_A, HEX_B, pointGroup, poleOrbit, sitePosition, symmetryDirections } from '../src/core.ts';
import { dot, mulMat, mulVec, normalize, det, sameLine } from '../src/vectors.ts';

import type { Vec3 } from '../src/vectors.ts';

const close = (a: Vec3, b: Vec3) => dot(a, b) > 1 - 1e-9;
const classes = () => [...new Map(GROUP_IDS.map((id) => pointGroup(id)).map((g) => [g.schoenflies, g])).values()];

test('the list holds the 32 crystal classes', () => {
  assert.equal(classes().length, 32);
});

test('counts of the properties: 11 centrosymmetric, 11 enantiomorphic, 10 polar', () => {
  const count = (key: 'centrosymmetric' | 'enantiomorphic' | 'polar') => classes().filter((g) => g[key]).length;
  assert.equal(count('centrosymmetric'), 11);
  assert.equal(count('enantiomorphic'), 11);
  assert.equal(count('polar'), 10);
});

test('the operations of every group form a group', () => {
  for (const id of GROUP_IDS) {
    const { operations } = pointGroup(id);
    const has = (m: number[][]) => operations.some((o) => o.every((r, i) => r.every((v, j) => Math.abs(v - m[i][j]) < 1e-9)));
    for (const a of operations) {
      assert.ok(Math.abs(Math.abs(det(a)) - 1) < 1e-9, id);
      for (const b of operations) assert.ok(has(mulMat(a, b)), `${id}: not closed`);
    }
  }
});

test('frame of the app with hexagonal axes: b ∥ y, a 120° from b towards the viewer side x > 0', () => {
  assert.ok(Math.abs(dot(HEX_A, HEX_B) + 0.5) < 1e-12);
  // in 3m1 the mirrors are perpendicular to ⟨100⟩, so one of them has a as normal
  assert.ok(pointGroup('3m1').mirrors.some((m) => close(normalize(m.normal), HEX_A) || close(normalize(m.normal), [-HEX_A[0], -HEX_A[1], 0])));
  // in 31m they are perpendicular to ⟨210⟩, so none of them
  assert.ok(!pointGroup('31m').mirrors.some((m) => Math.abs(dot(m.normal, HEX_A)) > 1 - 1e-9));
});

test('monoclinic settings: the axis lies along b or c', () => {
  assert.ok(close(pointGroup('2b').axes[0].dir, [0, 1, 0]));
  assert.ok(close(pointGroup('2c').axes[0].dir, [0, 0, 1]));
});

test('a general pole has as many images as the group has operations; a special one fewer', () => {
  const general = normalize([0.3, 0.52, 0.8]);
  for (const id of GROUP_IDS) {
    const g = pointGroup(id);
    assert.equal(poleOrbit(id, general).length, g.order, id);
    const s = sitePosition(id, general);
    assert.equal(s.stabiliser, 1, id);
    assert.equal(s.multiplicity, g.order, id);
    for (const o of g.operations) assert.equal(sitePosition(id, mulVec(o, general)).letter, s.letter, id);
  }
});

test('special positions of m-3m: {100}, {111}, {110}', () => {
  for (const [p, n] of [[[0, 0, 1], 6], [[1, 1, 1], 8], [[1, 1, 0], 12]] as [Vec3, number][]) {
    const s = sitePosition('m-3m', normalize(p));
    assert.equal(s.multiplicity, n);
    assert.equal(s.stabiliser, 48 / n);
    assert.equal(poleOrbit('m-3m', s.p).length, n);
  }
});

test('operations by direction: every operation but identity and inversion lies along exactly one direction', () => {
  for (const id of GROUP_IDS) {
    const g = pointGroup(id);
    const rows = symmetryDirections(id);
    assert.equal(rows.reduce((n, d) => n + d.ops.length, 0), g.order - (g.centrosymmetric ? 2 : 1), id);
    for (const d of rows) {
      // the operations along a direction agree with its axis and mirror plane
      const axis = g.axes.find((a) => sameLine(a.dir, d.dir)), mirror = g.mirrors.find((m) => sameLine(m.normal, d.dir));
      assert.equal(d.ops.some((o) => o.symbol === 'm'), !!mirror, `${id} ${d.key}`);
      assert.equal(d.ops.some((o) => o.symbol !== 'm'), !!axis, `${id} ${d.key}`);
    }
  }
});

test('operations by direction: rotations of order above 2 appear with both senses', () => {
  for (const id of GROUP_IDS) {
    for (const d of symmetryDirections(id)) {
      const written = (sense: string) => d.ops.filter((o) => o.sense === sense).map((o) => o.symbol).sort();
      assert.deepEqual(written('+'), written('-'), `${id} ${d.key}`);
    }
  }
});

test('positions: a limiting form belongs to the row on its side (-43m {110} with the tetragon-tritetrahedra)', () => {
  const row = (hkl: Vec3) => formAt('-43m', sitePosition('-43m', normalize(faceNormalOf('-43m', hkl))).p).face;
  assert.equal(row([1, 1, 0]), row([2, 2, 1]));
  assert.notEqual(row([1, 1, 2]), row([2, 2, 1]));
});

test('positions: the face of each form places a pole into its position', () => {
  for (const id of GROUP_IDS) {
    for (const form of crystalForms(id)) {
      const site = sitePosition(id, normalize(faceNormalOf(id, form.hkl)));
      assert.equal(site.letter, form.letter, `${id} {${form.face}}`);
      assert.equal(formAt(id, site.p).face, form.face, `${id} {${form.face}}`);
    }
  }
});
