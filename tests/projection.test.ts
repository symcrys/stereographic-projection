// The projection direction of a crystal form turns the whole drawing: crystal, axes and elements stay together.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crystalForms, GROUP_IDS, latticeOf, pointGroup, stretchDirections } from '../src/core.ts';
import { projectionMatrix, projectionsOf } from '../src/projection.ts';
import { newGroup, viewOf, viewsOf } from '../src/scene.ts';
import { DEFAULT_STATE } from '../src/state.ts';
import { det, dot, mulVec, normalize, sameLine, transpose, mulMat } from '../src/vectors.ts';

import type { AppState } from '../src/state.ts';
import type { Colors } from '../src/stereogram.ts';
import type { Vec3 } from '../src/vectors.ts';

const COL: Colors = { paper: '', ink: '', muted: '', net: '', accent: '', accent2: '', upper: '', dir: ['', '', ''], pick: '', forms: ['', '', '', '', '', '', '', ''] };
const near = (a: Vec3, b: Vec3) => a.every((x, i) => Math.abs(x - b[i]) < 1e-6);

test('every projection is a rotation that turns its direction to the viewer and keeps c (or [001]) upwards', () => {
  for (const id of GROUP_IDS) {
    const lattice = latticeOf(id);
    for (const p of projectionsOf(pointGroup(id).system)) {
      const turn = projectionMatrix(pointGroup(id).system, p.id, lattice)!;
      assert.ok(Math.abs(det(turn) - 1) < 1e-9, `${id} ${p.id}`);
      mulMat(turn, transpose(turn)).forEach((row, i) => row.forEach((x, k) => assert.ok(Math.abs(x - (i === k ? 1 : 0)) < 1e-9, `${id} ${p.id}`)));
      const direction = (uvw: Vec3) => normalize(mulVec(turn, [0, 1, 2].map((k) => dot(uvw, [lattice.basis[0][k], lattice.basis[1][k], lattice.basis[2][k]])) as Vec3));
      assert.ok(near(direction(p.z), [0, 0, 1]), `${id} ${p.id}`);
      // the first component of the screen points down
      assert.ok(direction([0, 0, 1])[0] < 0, `${id} ${p.id}`);
    }
  }
});

test('crystal and elements turn together: every operation drawn maps the face poles onto themselves', () => {
  for (const id of GROUP_IDS) {
    for (const p of projectionsOf(pointGroup(id).system)) {
      const state = { ...DEFAULT_STATE, mode: 'forms' as const, group: id, form: crystalForms(id)[0].face };
      const before = viewOf(state, COL), v = viewOf({ ...state, projection: p.id }, COL);
      const normals = v.poles.map((pole) => pole.p);
      assert.equal(normals.length, before.poles.length, `${id} ${p.id}`);
      for (const m of v.group.operations) for (const n of normals) assert.ok(normals.some((o) => near(o, mulVec(m, n))), `${id} ${p.id}`);
      // the angles between the poles are those of the crystal
      normals.forEach((n, i) => assert.ok(Math.abs(dot(n, normals[0]) - dot(before.poles[i].p, before.poles[0].p)) < 1e-6, `${id} ${p.id}`));
      // every mirror plane and axis belongs to an operation of the turned group; symbols sit on the upper side
      for (const { normal } of v.scene.mirrors) assert.ok(v.group.operations.some((m) => det(m) < 0 && near(mulVec(m, normal), [-normal[0], -normal[1], -normal[2]])), `${id} ${p.id}`);
      for (const a of v.scene.axes) assert.ok(a.dir[2] > -1e-7 && v.group.operations.some((m) => sameLine(normalize(mulVec(m, a.dir)), a.dir)), `${id} ${p.id}`);
      assert.equal(v.scene.mirrors.length, before.scene.mirrors.length, `${id} ${p.id}`);
      assert.equal(v.scene.axes.length, before.scene.axes.length, `${id} ${p.id}`);
      // the faces drawn are those of the turned body
      for (const face of v.crystal!.faces) assert.ok(v.crystal!.body.faces.includes(face), `${id} ${p.id}`);
    }
  }
});

test('a distorted crystal turns in the same way', () => {
  for (const id of GROUP_IDS) {
    const [direction] = stretchDirections(id);
    if (!direction) continue;
    for (const p of projectionsOf(pointGroup(id).system)) {
      const v = viewOf({ ...DEFAULT_STATE, mode: 'forms', group: id, form: crystalForms(id)[0].face, distort: direction.id, factor: 1.35, projection: p.id }, COL);
      for (const m of v.group.operations) for (const { p: n } of v.poles) assert.ok(v.poles.some((o) => near(o.p, mulVec(m, n))), `${id} ${p.id}`);
    }
  }
});

test('a view along a direction is kept only where the new group looks along it too', () => {
  const mmm = { ...DEFAULT_STATE, mode: 'forms' as const, group: 'mmm' as const, form: crystalForms('mmm')[0].face, projection: 'a' };
  const along = (state: AppState, uvw: string) => viewsOf(state, state.group).findIndex((d) => d.uvw.join('') === uvw) + 1;
  // the view along the projection, [100] here, is that along c of a group in the frame of the drawing
  const next = { ...mmm, ...newGroup({ ...mmm, view: along(mmm, '100') }, '4/mmm', {}) };
  assert.equal(next.projection, '');
  assert.equal(viewsOf(next, '4/mmm')[next.view - 1].uvw.join(''), '001');
  assert.equal(newGroup({ ...mmm, view: along(mmm, '001') }, '4/mmm', {}).view, 0);
  assert.equal(newGroup(mmm, '4/mmm', {}).view, 0);
  // the new group is not distorted: the stretched [111] is not its [111]
  const stretched = { ...DEFAULT_STATE, mode: 'forms' as const, group: '23' as const, form: crystalForms('23')[0].face, distort: '001', factor: 1.6 };
  const cubic = newGroup({ ...stretched, view: along(stretched, '111') }, 'm-3', {});
  assert.deepEqual([cubic.view, cubic.distort, cubic.factor], [0, '', 1]);
  // what the change sets wins
  assert.deepEqual([newGroup(mmm, '4/mmm', { view: 2, projection: 'b' })].map((p) => [p.view, p.projection])[0], [2, 'b']);
});

test('the views of the 3D construction follow the turn; along [111] a threefold axis points to the viewer', () => {
  const state = { ...DEFAULT_STATE, mode: 'forms' as const, group: 'm-3m' as const, projection: '111' };
  assert.ok(viewsOf(state, 'm-3m').some((d) => d.along === 'proj' && d.uvw.join() === '1,1,1'));
  assert.ok(viewOf(state, COL).scene.axes.some((a) => a.symbol === '-3' && near(a.dir, [0, 0, 1])));
  // the mode 'group' keeps the frame of the drawing
  assert.deepEqual(viewOf({ ...state, mode: 'group' }, COL).scene.axes, viewOf({ ...state, mode: 'group', projection: '' }, COL).scene.axes);
});
