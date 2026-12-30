import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CrystalFormType } from 'symcrys';
import { crystalForms, faceNormalOf, faceOrbit, formInSetting, GROUP_IDS, groupSymbols, latticeOf, pointGroup, settingsOf, SYSTEMS } from '../src/core.ts';
import { crystalOf, intersect } from '../src/crystal.ts';
import { dot, mulVec, normalize } from '../src/vectors.ts';
import { viewDirections } from '../src/scene.ts';

import type { GroupId } from '../src/core.ts';

/** The link key f of every form, group by group: old links name these, so they stay as they are. */
const FACES: Record<GroupId, string> = {
  '1': '1,1,1',
  '-1': '1,1,1',
  '2b': '1,1,1 0,1,0',
  '2c': '1,1,1 0,0,1',
  'mb': '1,1,1 1,0,1',
  'mc': '1,1,1 1,1,0',
  '2/mb': '1,1,1 1,0,1 0,1,0',
  '2/mc': '1,1,1 1,1,0 0,0,1',
  '222': '1,1,1 0,0,1 0,1,0 1,0,0',
  'mm2': '1,1,1 0,1,1 1,0,1 0,0,1',
  'mmm': '1,1,1 1,1,0 1,0,1 0,1,1 0,0,1 0,1,0 1,0,0',
  '4': '1,1,1 0,0,1',
  '-4': '1,1,1 0,0,1',
  '4/m': '1,1,1 1,1,0 0,0,1',
  '422': '2,1,1 1,0,0 1,1,0 0,0,1',
  '4mm': '2,1,1 1,0,1 1,1,1 0,0,1',
  '-42m': '2,1,1 1,1,1 1,0,0 0,0,1',
  '-4m2': '2,1,1 1,0,1 1,1,0 0,0,1',
  '4/mmm': '2,1,1 1,0,1 1,1,1 2,1,0 1,0,0 1,1,0 0,0,1',
  '3': '1,1,1 0,0,1',
  '-3': '1,1,1 0,0,1',
  '321': '2,1,1 1,1,0 0,0,1',
  '312': '2,1,1 1,0,0 0,0,1',
  '3m1': '2,1,1 1,0,1 0,0,1',
  '31m': '2,1,1 1,1,1 0,0,1',
  '-3m1': '2,1,1 1,0,1 1,1,0 0,0,1',
  '-31m': '2,1,1 1,1,1 1,0,0 0,0,1',
  '6': '1,1,1 0,0,1',
  '-6': '1,1,1 1,1,0 0,0,1',
  '6/m': '1,1,1 1,1,0 0,0,1',
  '622': '2,1,1 1,0,0 1,1,0 0,0,1',
  '6mm': '2,1,1 1,0,1 1,1,1 0,0,1',
  '-6m2': '2,1,1 2,1,0 1,0,1 1,0,0 0,0,1',
  '-62m': '2,1,1 2,1,0 1,1,1 1,1,0 0,0,1',
  '6/mmm': '2,1,1 2,1,0 1,0,1 1,1,1 1,0,0 1,1,0 0,0,1',
  '23': '3,2,1 1,0,0 1,1,1',
  'm-3': '3,2,1 0,1,2 1,1,1 1,0,0',
  '432': '3,2,1 0,1,1 1,1,1 1,0,0',
  '-43m': '3,2,1 1,1,2 2,2,1 1,0,0 1,1,1',
  'm-3m': '3,2,1 1,1,2 2,2,1 0,1,2 0,1,1 1,1,1 1,0,0',
};

test('every form has one face that stands for it; the faces are a link key and stay as they are', () => {
  for (const id of GROUP_IDS) assert.equal(crystalForms(id).map((f) => f.face).join(' '), FACES[id], id);
  // 134 forms of the app before (monoclinic with unique axis b) and the 7 with unique axis c
  assert.equal(GROUP_IDS.reduce((n, id) => n + crystalForms(id).length, 0), 141);
  for (const id of GROUP_IDS) {
    const list = crystalForms(id);
    assert.equal(new Set(list.map((f) => f.face)).size, list.length, id);
    for (const f of list) {
      assert.equal(faceOrbit(id, f.hkl).length, f.faces, `${id} ${f.face}`);
      // the number of faces of the type, ITA Vol. A, 2016, Table 3.2.1.3
      assert.equal(CrystalFormType.faces(f.type), f.faces, `${id} ${f.face}`);
    }
    // the general form comes first and has as many faces as the group has operations
    assert.equal(list[0].faces, pointGroup(id).order, id);
  }
});

test('the lattice of the drawing fits the operations of its group', () => {
  for (const id of GROUP_IDS) {
    const g = pointGroup(id);
    for (const f of crystalForms(id)) {
      const normals = faceOrbit(id, f.hkl).map((h) => normalize(faceNormalOf(id, h)));
      const one = normalize(faceNormalOf(id, f.hkl));
      // the faces found by their indices are the images of one face under the operations of the point-group mode
      for (const m of g.operations) {
        const image = mulVec(m, one);
        assert.ok(normals.some((n) => dot(n, image) > 1 - 1e-9), `${id} ${f.face}`);
      }
    }
  }
});

test('c points to the viewer and b to the right', () => {
  for (const id of GROUP_IDS) {
    const [a, b, c] = latticeOf(id).basis.map(normalize);
    assert.ok(c[2] > 1 - 1e-12, `c ${id}`);
    assert.ok(Math.abs(b[0]) < 1e-12 && b[1] > 0, `b ${id}`);
    assert.ok(a[0] > 0, `a ${id}`);
  }
});

test('every form makes a closed body with all its faces', () => {
  for (const id of GROUP_IDS) {
    for (const f of crystalForms(id)) {
      const c = crystalOf(id, f.face);
      const where = `${id} {${f.face}}`;
      assert.equal(c.faces.filter((x) => !x.closing).length, f.faces, where);
      // closed: every edge belongs to two faces
      const edges = new Map<string, number>();
      for (const face of c.faces) {
        face.verts.forEach((v, i) => {
          const key = [v, face.verts[(i + 1) % face.verts.length]].map((p) => p.map((x) => x.toFixed(5)).join(',')).sort().join('|');
          edges.set(key, (edges.get(key) ?? 0) + 1);
        });
      }
      assert.ok([...edges.values()].every((n) => n === 2), where);
    }
  }
});

test('the planes of a cube cut out a cube', () => {
  const planes = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map((n) => ({ n: n as [number, number, number], t: 1 }));
  const body = intersect(planes);
  assert.equal(body.verts.length, 8);
  assert.equal(body.faces.length, 6);
  assert.ok(Math.abs(body.volume - 8) < 1e-9);
});

test('open forms are closed by forms of the same group', () => {
  const closing = (id: Parameters<typeof crystalOf>[0], face: string) => crystalOf(id, face).closing.map((f) => `${f.name} ${f.hkl.join(',')}`);
  assert.deepEqual(closing('1', '1,1,1').length > 0, true);
  assert.deepEqual(closing('m-3m', '1,1,1'), []);
  assert.deepEqual(closing('4/mmm', '1,0,0'), ['pinacoid 0,0,1']);
});

test('the views of a crystal look along the axes of its lattice', () => {
  for (const id of GROUP_IDS) {
    const g = pointGroup(id);
    const cartesian = viewDirections(g), lattice = viewDirections(g, latticeOf(id).basis);
    const oblique = g.system === 'triclinic' || g.system === 'monoclinic';
    for (const [i, v] of lattice.entries()) {
      // where the lattice is not oblique, both ways give the same direction
      if (!oblique) assert.ok(dot(v.dir, cartesian[i].dir) > 1 - 1e-6, `${id} ${v.uvw}`);
      const along = normalize([0, 1, 2].map((k) => v.uvw.reduce((s, x, n) => s + x * latticeOf(id).basis[n][k], 0)) as [number, number, number]);
      assert.ok(dot(v.dir, along) > 1 - 1e-6, `${id} ${v.uvw}`);
    }
  }
  // the a axis of the triclinic crystal is not the Cartesian x of the point-group mode
  assert.ok(dot(viewDirections(pointGroup('-1'), latticeOf('-1').basis)[0].dir, [1, 0, 0]) < 0.99);
});

test('32 point groups; eight of them have two settings with the same forms', () => {
  const symbols = SYSTEMS.flatMap(groupSymbols);
  assert.equal(symbols.length, 32);
  const two = symbols.filter((s) => settingsOf(s).length === 2);
  assert.deepEqual(two, ['2', 'm', '2/m', '-42m', '32', '3m', '-3m', '-6m2']);
  for (const symbol of two) {
    const [a, b] = settingsOf(symbol);
    for (const f of crystalForms(a)) {
      const there = crystalForms(b).find((x) => x.face === formInSetting(a, f.face, b));
      assert.equal(there?.name, f.name, `${a} ${f.face}`);
      assert.equal(there?.faces, f.faces, `${a} ${f.face}`);
      assert.equal(formInSetting(b, there!.face, a), f.face, `${a} ${f.face}`);
    }
  }
});
