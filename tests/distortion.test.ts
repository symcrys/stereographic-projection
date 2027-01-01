// Distortion of the lattice: what stays of the point group and into which forms a form splits.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { distorted, elementsOf, GROUP_IDS, latticeDefaults, pointGroup, stretchDirections, stretchedParams } from '../src/core.ts';
import { crystalOf } from '../src/crystal.ts';
import { checkState, hashOf, stateOfHash } from '../src/state.ts';
import { stateParams, viewOf } from '../src/scene.ts';

import type { GroupId } from '../src/core.ts';
import type { Colors } from '../src/stereogram.ts';

const COLORS: Colors = { paper: '#fff', ink: '#000', muted: '#555', net: '#999', accent: '#00f', accent2: '#f00', upper: '#008', dir: ['#111', '#222', '#333'], pick: '#fc0', forms: ['#a11', '#b22', '#c33', '#d44', '#e55', '#f66', '#a77', '#b88'] };

const stretched = (id: GroupId, direction: string, s = 1.3) =>
  distorted(id, stretchedParams(id, latticeDefaults(id), stretchDirections(id).find((d) => d.id === direction)!.uvw, s));

test('stretching a cube: the group left and the forms into which the cube falls apart', () => {
  const faces = (id: GroupId, direction: string) => {
    const d = stretched(id, direction);
    return [d.symbol, ...d.split([1, 0, 0]).map((f) => f.length)];
  };
  assert.deepEqual(faces('m-3m', '001'), ['4/mmm', 4, 2]);
  assert.deepEqual(faces('m-3m', '111'), ['-3m', 6]);
  assert.deepEqual(faces('m-3m', '110'), ['mmm', 4, 2]);
  assert.deepEqual(faces('-43m', '111'), ['3m', 3, 3]);
});

test('every stretching direction lowers the symmetry of its system’s highest group; factor 1 keeps it', () => {
  for (const id of ['4/mmm', '-3m1', '6/mmm', 'm-3m'] as GroupId[]) {
    for (const d of stretchDirections(id)) {
      assert.ok(stretched(id, d.id).operations.length < pointGroup(id).order, `${id} ${d.id}`);
      assert.ok(stretched(id, d.id, 1).keeps, `${id} ${d.id} 1`);
    }
  }
});

test('the elements of the operations are those of the point group, for every group', () => {
  const key = (list: { dir: readonly number[], symbol: string }[]) => list.map((a) => `${a.symbol} ${a.dir.map((x) => x.toFixed(4).replace('-0.0000', '0.0000')).join()}`).sort();
  for (const id of GROUP_IDS) {
    const g = pointGroup(id), found = elementsOf(g.operations);
    assert.deepEqual(key(found.axes), key(g.axes), id);
    assert.deepEqual(key(found.mirrors.map((dir) => ({ dir, symbol: 'm' }))), key(g.mirrors.map((m) => ({ dir: m.normal, symbol: 'm' }))), id);
  }
});

test('the body of a split form: every face in its part, the normals of the distorted lattice', () => {
  const state = checkState({ mode: 'forms', group: 'm-3m', form: '1,0,0', distort: '001', factor: 1.5 });
  const view = viewOf(state, COLORS);
  assert.equal(view.distortion?.symbol, '4/mmm');
  assert.equal(view.group.operations.length, 16);
  assert.ok(view.crystal && !view.crystal.example);
  assert.deepEqual(view.crystal.parts.map((f) => f.length), [4, 2]);
  assert.deepEqual(view.crystal.body.form.map((f) => f.group).sort(), [0, 0, 0, 0, 1, 1]);
  assert.equal(new Set(view.scene.poles.map((p) => p.color)).size, 2);
  assert.ok(Math.abs(stateParams(state, 'm-3m').ca - 1.5) < 1e-9);
  // the body is taller than wide by the factor
  const all = view.crystal.body.faces.flatMap((f) => f.verts);
  const extent = (i: number) => Math.max(...all.map((v) => v[i])) - Math.min(...all.map((v) => v[i]));
  assert.ok(Math.abs(extent(2) / extent(1) - 1.5) < 1e-6);
  // the same form without distortion is one form
  const plain = crystalOf('m-3m', '1,0,0');
  assert.ok(plain.form.every((f) => f.group === undefined));
});

test('a distorted body keeps every face of the form, in every oblique lattice', () => {
  for (const [group, form, freeLattice] of [['4/mmm', '0,0,1', { beta: 130 }], ['mmm', '1,0,0', { beta: 130 }], ['6/mmm', '0,0,1', { alpha: 60 }]] as const) {
    const state = checkState({ mode: 'forms', group, form, distort: 'free', freeLattice: { ...latticeDefaults(group), ...freeLattice } });
    const view = viewOf(state, COLORS);
    assert.ok(view.crystal && !view.crystal.example);
    const shown = new Set(view.crystal.body.faces.filter((f) => !f.closing).map((f) => f.hkl.join()));
    assert.equal(shown.size, view.crystal.body.form.length, `${group} ${form}`);
  }
});

test('with all parameters free the body does not depend on the lattice of the crystal system, which the link leaves out', () => {
  const state = checkState({ mode: 'forms', group: '2/mb', form: '1,1,1', distort: 'free', lattices: { monoclinic: { ca: 3 } }, freeLattice: { ...latticeDefaults('2/mb'), ca: 3 } });
  assert.deepEqual(viewOf(stateOfHash(hashOf(state))!, COLORS).crystal?.body, viewOf(state, COLORS).crystal?.body);
});
