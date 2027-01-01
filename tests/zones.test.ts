// Zones: the zone law, the zones of crystals and their families, and the angle between face normals.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { directionOrbit, faceAngle, faceOrbit, latticeDefaults, zoneAxisOf } from '../src/core.ts';
import { allZonesOf, canonicalAxis, hiddenAfter, inZone, tappedPole, toggled, zoneAfter, zoneFamilies, zoneOfChosen, zonesOf, zonesOfFaces } from '../src/zones.ts';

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

test('all zones of a face: those of three faces or more, without one those of two', () => {
  assert.deepEqual(allZonesOf([0, 0, 1], galena).sort(), ['-1,1,0', '0,1,0', '1,0,0', '1,1,0']);
  // a tetrahedron has zones of two faces only
  assert.equal(allZonesOf([1, 1, 1], faceOrbit('-43m', [1, 1, 1])).length, 3);
  // quartz: zones of two faces are left out where larger ones exist
  const faces = [[1, 0, 0], [1, 0, 1], [0, 1, 1], [1, 1, 1], [5, 1, 1]].flatMap((f) => faceOrbit('321', f as Vec3));
  const axes = allZonesOf([1, 1, 1], faces).map((a) => a.split(',').map(Number) as Vec3);
  assert.ok(axes.length > 0 && axes.every((a) => faces.filter((f) => inZone(f, a)).length >= 3));
  assert.ok(faces.some((g) => {
    const axis = zoneAxisOf([1, 1, 1], g);
    return axis && faces.filter((f) => inZone(f, axis)).length === 2;
  }));
});

test('every two chosen faces that are not parallel fix a zone, named by the first two that do', () => {
  const zones = zonesOfFaces([[0, 0, 1], [1, 0, 1], [1, 1, 1]]);
  assert.deepEqual([...zones.keys()], ['0,1,0', '-1,1,0', '-1,0,1']);
  assert.deepEqual(zones.get('-1,0,1'), [[1, 0, 1], [1, 1, 1]]);
  assert.deepEqual([...zonesOfFaces([[0, 0, 1], [1, 0, 0], [0, 0, -1], [1, 0, 1]]).keys()], ['0,1,0']);
});

test('choosing faces: any number for zones, a third one starts anew for an angle, the zone is that of the last', () => {
  assert.deepEqual(toggled(['a', 'b'], 'c', false), ['a', 'b', 'c']);
  assert.deepEqual(toggled(['a', 'b'], 'c', true), ['c']);
  assert.deepEqual(toggled(['a', 'b', 'c'], 'a', false), ['b', 'c']);
  assert.equal(zoneOfChosen(['0,0,1', '1,0,0', '1,1,1']), '-1,1,0');
  // a face parallel to the first one fixes no zone
  assert.equal(zoneOfChosen(['0,0,1', '1,0,0', '0,0,-1']), '0,1,0');
  assert.equal(zoneOfChosen(['0,0,1']), '');
});

test('two poles on top of each other: taps choose and take back the upper and the lower one', () => {
  let chosen: string[] = [];
  const steps = [0, 1, 2, 3].map(() => (chosen = toggled(chosen, tappedPole(['up', 'low'], chosen, true), false)).join('+'));
  assert.deepEqual(steps, ['up', 'up+low', 'low', '']);
  // measuring takes nothing back
  assert.equal(tappedPole(['up', 'low'], ['low'], false), 'up');
  assert.equal(tappedPole(['up'], ['up'], true), 'up');
});

test('the current zone: that of a face added, else the marked one while it is shown', () => {
  const chosen = ['0,0,1', '1,0,0', '1,1,1'];
  assert.equal(zoneAfter(chosen, '0,1,0', '1,1,1'), '-1,1,0');
  // of the zones of the face added, one that it brings into the picture
  assert.equal(zoneAfter([...chosen, '1,0,1'], '0,1,0', '1,0,1'), '-1,0,1');
  // taking a face back or adding all zones keeps the marked one
  assert.equal(zoneAfter(chosen, '0,1,0'), '0,1,0');
  assert.equal(zoneAfter(['0,0,1', '1,0,0'], '-1,1,0'), '0,1,0');
  // a face parallel to the first one adds no zone of its own
  assert.equal(zoneAfter([...chosen, '0,0,-1'], '0,1,0', '0,0,-1'), '0,1,0');
  assert.equal(zoneAfter(['0,0,1'], '0,1,0', '0,0,1'), '');
  // a zone picked by its axis stays marked, and is marked where no face fixes one
  assert.equal(zoneAfter(['0,0,1', '1,0,0'], '1,1,0', undefined, ['1,1,0']), '1,1,0');
  assert.equal(zoneAfter(['0,0,1'], '', undefined, ['1,1,0', '0,1,1']), '0,1,1');
  // a hidden zone is not marked
  assert.equal(zoneAfter(['0,0,1', '1,0,0'], '0,1,0', undefined, [], ['0,1,0']), '');
});

test('zones taken out of the picture stay out while faces fix them; a face just added brings its zones back', () => {
  const chosen = ['0,0,1', '1,0,1', '1,1,1'];
  assert.deepEqual(hiddenAfter(chosen, ['0,1,0', '-1,0,1']), ['0,1,0', '-1,0,1']);
  assert.deepEqual(hiddenAfter(chosen, ['0,1,0', '-1,0,1'], '0,0,1'), ['-1,0,1']);
  assert.deepEqual(hiddenAfter(['0,0,1', '1,0,1'], ['0,1,0', '-1,0,1']), ['0,1,0']);
});
