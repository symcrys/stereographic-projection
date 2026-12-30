import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CrystalFormType } from 'symcrys';
import { crystalForms, faceNormalOf, faceOrbit, GROUP_IDS, latticeOf, pointGroup } from '../src/core.ts';
import { crystalOf, intersect } from '../src/crystal.ts';
import { dot, mulVec, normalize } from '../src/vectors.ts';

test('every form has one face that stands for it; the faces are a link key and stay as they are', () => {
  const faces = (id: Parameters<typeof crystalForms>[0]) => crystalForms(id).map((f) => f.face).join(' ');
  assert.equal(faces('mm2'), '1,1,1 0,1,1 1,0,1 0,0,1');
  assert.equal(faces('4/mmm'), '2,1,1 1,0,1 1,1,1 2,1,0 1,0,0 1,1,0 0,0,1');
  assert.equal(faces('m-3m'), '3,2,1 1,1,2 2,2,1 0,1,2 0,1,1 1,1,1 1,0,0');
  // 134 forms of the app before (monoclinic with unique axis b) and the 7 with unique axis c
  assert.equal(GROUP_IDS.reduce((n, id) => n + crystalForms(id).length, 0), 141);
  for (const id of GROUP_IDS) {
    const list = crystalForms(id);
    assert.equal(new Set(list.map((f) => f.face)).size, list.length, id);
    for (const f of list) {
      assert.equal(faceOrbit(id, f.hkl).length, f.faces, `${id} ${f.face}`);
      // the number of faces of the type, International Tables, Vol. A, Table 3.2.1.3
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
