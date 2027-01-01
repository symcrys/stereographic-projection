// Zones: the zone law, the zones of crystals and their families, and the angle between face normals.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { directionOrbit, faceAngle, faceOrbit, latticeDefaults, zoneAxisOf } from '../src/core.ts';
import { canonicalAxis, inZone, withAllZones, zoneFamilies, zonesOf } from '../src/zones.ts';

import type { Vec3 } from '../src/vectors.ts';

const cube = faceOrbit('m-3m', [1, 0, 0]), octahedron = faceOrbit('m-3m', [1, 1, 1]), dodecahedron = faceOrbit('m-3m', [1, 1, 0]);
const galena = [...cube, ...octahedron, ...dodecahedron];
const families = zoneFamilies(zonesOf(galena), (axis) => directionOrbit('m-3m', axis));

test('zone axis of two faces: the direction of their common edge (zone law)', () => {
  assert.deepEqual(canonicalAxis(zoneAxisOf([0, 0, 1], [1, 1, 1])!), [-1, 1, 0]);
  assert.deepEqual(canonicalAxis(zoneAxisOf([1, 1, 1], [0, 0, 1])!), [-1, 1, 0]);
  assert.equal(zoneAxisOf([0, 0, 1], [0, 0, -1]), undefined);
  assert.ok(inZone([1, 1, 1], [-1, 1, 0]) && !inZone([1, 0, 0], [-1, 1, 0]));
});

test('zones of the combination of cube, octahedron and rhombic dodecahedron', () => {
  assert.equal(galena.length, 26);
  assert.deepEqual(families.map((f) => [f.name.join(','), f.zones.length, f.zones[0].faces.length]), [
    ['1,0,0', 3, 8], ['1,1,0', 6, 8], ['1,1,1', 4, 6], ['2,1,1', 12, 4],
  ]);
  // every face of a zone obeys the zone law, and every zone of a family has as many faces
  for (const family of families) {
    for (const zone of family.zones) {
      assert.ok(zone.faces.every((f: Vec3) => inZone(f, zone.axis)));
      assert.equal(zone.faces.length, family.zones[0].faces.length);
    }
  }
});

test('zones: a cube has three, an octahedron six, a pedion none', () => {
  assert.deepEqual(zonesOf(cube).map((z) => z.axis.join(',')).sort(), ['0,0,1', '0,1,0', '1,0,0']);
  assert.equal(zonesOf(octahedron).length, 6);
  assert.equal(zonesOf(faceOrbit('1', [1, 2, 3])).length, 0);
});

test('angle between face normals', () => {
  const cubic = latticeDefaults('m-3m');
  assert.equal(faceAngle(cubic, [0, 0, 1], [1, 0, 0]), 90);
  assert.ok(Math.abs(faceAngle(cubic, [0, 0, 1], [1, 1, 1]) - Math.acos(1 / Math.sqrt(3)) * 180 / Math.PI) < 1e-9);
  // hexagonal axes: the prism faces (100) and (010) lie 60° apart
  assert.equal(faceAngle(latticeDefaults('6/mmm'), [1, 0, 0], [0, 1, 0]), 60);
});

test('all zones of a face: one further face for each, the chosen ones kept, without a zone of three faces those of two', () => {
  const axes = (chosen: Vec3[]) => chosen.slice(1).map((f) => canonicalAxis(zoneAxisOf(chosen[0], f)!).join(',')).sort();
  const distance = (f: Vec3) => -f[2] / Math.hypot(...f);
  const all = withAllZones([[0, 0, 1]], galena, distance);
  assert.deepEqual(axes(all), ['-1,1,0', '0,1,0', '1,0,0', '1,1,0']);
  // the nearest face of a zone
  assert.ok(all.slice(1).every((f) => f[2] === 1));
  // nothing is added twice, and the face chosen last stays the last
  assert.deepEqual(withAllZones(all, galena, distance), all);
  const more = withAllZones([[0, 0, 1], [1, 0, 0]], galena, distance);
  assert.deepEqual(axes(more), axes(all));
  assert.deepEqual(more[more.length - 1], [1, 0, 0]);
  // a tetrahedron has zones of two faces only
  const tetrahedron = faceOrbit('-43m', [1, 1, 1]);
  assert.equal(withAllZones([[1, 1, 1]], tetrahedron, distance).length, 4);
  assert.deepEqual(withAllZones([], galena, distance), []);
});
