// The asymmetric face unit of every point group and setting: its size, and one pole of a general
// form in it, which also keeps mirror planes and axes out of its inside.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GROUP_IDS, pointGroup } from '../src/core.ts';
import { faceUnit } from '../src/face-unit.ts';
import { cross, dot, mulVec, type Vec3 } from '../src/vectors.ts';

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
    // the outline drawn in the stereogram has the corners of the triangles
    for (const p of parts.flat()) assert.ok(all.some((t) => t.some((q) => dot(p, q) > 1 - 1e-12)), 'outline');
    assert.ok(Math.abs(all.reduce((s, t) => s + solidAngle(t), 0) * g.order - 4 * Math.PI) < 1e-9, 'size: sphere / order');
    for (const p of SPREAD) {
      const images = g.operations.map((m) => mulVec(m, p));
      assert.equal(images.filter((q) => all.some((t) => inside(q, t))).length, 1, `one pole of the form of ${p}`);
    }
  });
}
