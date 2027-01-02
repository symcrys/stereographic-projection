// The asymmetric face unit of every point group and setting: its size, and one pole of a general
// form in it, which also keeps mirror planes and axes out of its inside.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GROUP_IDS, pointGroup } from '../src/core.ts';
import { faceUnit } from '../src/face-unit.ts';
import { contentOf } from '../src/content3d.ts';
import { viewOf } from '../src/scene.ts';
import { DEFAULT_STATE } from '../src/state.ts';
import { cross, dot, mulVec, type Vec3 } from '../src/vectors.ts';

import type { AppState } from '../src/state.ts';
import type { Colors } from '../src/stereogram.ts';
import type { Colors3d } from '../src/view3d.ts';

const solidAngle = ([a, b, c]: Vec3[]) => 2 * Math.atan2(Math.abs(dot(a, cross(b, c))), 1 + dot(a, b) + dot(b, c) + dot(c, a));
const inside = (p: Vec3, [a, b, c]: Vec3[]) => {
  const turn = Math.sign(dot(a, cross(b, c)));
  return [cross(a, b), cross(b, c), cross(c, a)].every((n) => turn * dot(p, n) > 1e-9);
};
/** General directions, spread evenly over the sphere. */
const SPREAD = Array.from({ length: 200 }, (_, i): Vec3 => {
  const z = 1 - (2 * i + 1.1) / 200, r = Math.sqrt(1 - z * z), a = i * 2.39996 + 0.123;
  return [r * Math.cos(a), r * Math.sin(a), z];
});

for (const id of GROUP_IDS) {
  test(`asymmetric face unit of ${id}`, () => {
    const g = pointGroup(id);
    const { triangles: all, parts, both } = faceUnit(id);
    assert.equal(parts.length, both ? 2 : 1);
    // the outline drawn in each hemisphere is that of its triangles: their sides without those shared by two of them
    const sides = (outline: Vec3[]) => outline.map((p, i) => [p, outline[(i + 1) % outline.length]].map((q) => q.map((x) => Math.round(x * 1e6) + 0).join()).sort().join(' '));
    parts.forEach((part, k) => {
      const ofTriangles = all.filter((corners) => corners.some((q) => (k ? q[2] < 0 : q[2] > 0))).flatMap(sides);
      assert.deepEqual(sides(part).sort(), ofTriangles.filter((s) => ofTriangles.filter((u) => u === s).length === 1).sort(), 'outline');
    });
    assert.ok(Math.abs(all.reduce((s, t) => s + solidAngle(t), 0) * g.order - 4 * Math.PI) < 1e-9, 'size: sphere / order');
    for (const p of SPREAD) {
      const images = g.operations.map((m) => mulVec(m, p));
      assert.equal(images.filter((q) => all.some((t) => inside(q, t))).length, 1, `one pole of the form of ${p}`);
    }
  });
}

test('asymmetric face unit: in both drawings of the point groups only, with “framework only” not on the sphere', () => {
  const shown = (change: Partial<AppState>) => {
    const state = { ...DEFAULT_STATE, faceUnit: true, ...change };
    const view = viewOf(state, { dir: [] } as unknown as Colors);
    return [Boolean(view.scene.areas), Boolean(contentOf(state, view, { dir: [], forms: [] } as unknown as Colors3d).faceUnit)];
  };
  assert.deepEqual(shown({}), [true, true]);
  assert.deepEqual(shown({ faceUnit: false }), [false, false]);
  assert.deepEqual(shown({ bare: true }), [true, false]);
  assert.deepEqual([shown({ mode: 'forms' }), shown({ mode: 'zones' })], [[false, false], [false, false]]);
});
