import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CrystalFormType } from 'symcrys';
import { crystalForms, faceNormalOf, faceOrbit, formInSetting, freeParams, GROUP_IDS, groupSymbols, isCell, LATTICE_RANGE, latticeDefaults, latticeOf, latticeParams, nearestCell, pointGroup, ratioSteps, settingsOf, SYSTEMS } from '../src/core.ts';
import { crystalOf, intersect } from '../src/crystal.ts';
import { dot, length, mulVec, normalize } from '../src/vectors.ts';
import { viewDirections, viewOf } from '../src/scene.ts';
import { DEFAULT_STATE } from '../src/state.ts';

import type { GroupId, LatticeParams } from '../src/core.ts';
import type { Colors } from '../src/stereogram.ts';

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
  // the a axis of the triclinic lattice is not the Cartesian x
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

/** Some lattices of a group: every free parameter at the ends of its range and in between. */
function lattices(id: GroupId): LatticeParams[] {
  let sets: Partial<LatticeParams>[] = [{}];
  for (const k of freeParams(id)) {
    const [min, max] = LATTICE_RANGE[k];
    sets = sets.flatMap((s) => [min, (min + max) / 2 + 1, max].map((v) => ({ ...s, [k]: v })));
  }
  return sets.map((own) => latticeParams(id, own));
}

test('lattice: the free parameters keep the symmetry, the faces of a form stay equivalent', () => {
  for (const id of GROUP_IDS) {
    for (const params of lattices(id)) {
      const lattice = latticeOf(id, params);
      // equivalent faces have equal lattice plane spacings in every lattice that the group allows
      for (const form of crystalForms(id)) {
        const spacings = faceOrbit(id, form.hkl).map((h) => length(faceNormalOf(id, h, lattice)));
        assert.ok(spacings.every((d) => Math.abs(d - spacings[0]) < 1e-9), `${id} ${form.face} ${JSON.stringify(params)}`);
      }
    }
  }
});

/** Every edge of the body belongs to two faces. */
function isClosed(faces: { verts: number[][] }[]) {
  const edges = new Map<string, number>();
  const key = (v: number[]) => v.map((x) => (Math.round(x * 1e5) || 0).toString()).join(',');
  for (const f of faces) {
    f.verts.forEach((v, k) => {
      const edge = [key(v), key(f.verts[(k + 1) % f.verts.length])].sort().join(' ');
      edges.set(edge, (edges.get(edge) ?? 0) + 1);
    });
  }
  return faces.length >= 4 && [...edges.values()].every((n) => n === 2);
}

test('lattice: the pedion of group 1 is closed in every cell of a grid over all parameters', () => {
  // the group without symmetry gets one closing face at a time: the hardest case for the search
  const ratios = (min: number) => [min, 0.5, 1, 1.9, 3], angles = [60, 75, 90, 105, 120, 135, 150];
  for (const ba of ratios(0.4)) for (const ca of ratios(0.25)) for (const alpha of angles) for (const beta of angles) for (const gamma of angles) {
    const params = latticeParams('1', { ba, ca, alpha, beta, gamma });
    const body = crystalOf('1', '1,1,1', { lattice: latticeOf('1', params) });
    assert.ok(isClosed(body.faces), JSON.stringify(params));
  }
});

test('lattice: every form can be drawn closed and keeps faces of its own', () => {
  for (const id of GROUP_IDS) {
    for (const params of lattices(id)) {
      for (const form of crystalForms(id)) {
        for (const distance of [0.3, 3]) {
          const body = crystalOf(id, form.face, { lattice: latticeOf(id, params), distance });
          assert.ok(body.faces.some((f) => !f.closing), `${id} ${form.face} ${JSON.stringify(params)} ${distance}`);
        }
      }
    }
  }
});

test('lattice: the parameters that a crystal system fixes are not taken over', () => {
  assert.deepEqual(latticeParams('m-3m', { ba: 2, ca: 2, alpha: 100 }), latticeDefaults('m-3m'));
  assert.deepEqual(latticeParams('4', { ba: 2, ca: 2 }), { ...latticeDefaults('4'), ca: 2 });
  assert.equal(latticeDefaults('2b').beta, 105);
  assert.equal(latticeDefaults('2c').gamma, 105);
  assert.equal(latticeDefaults('2c').beta, 90);
});

test('lattice: angles that give no cell are not taken', () => {
  const flat = { ...latticeDefaults('1'), alpha: 60, beta: 60, gamma: 150 };
  assert.equal(isCell(flat), false);
  assert.deepEqual(latticeParams('1', flat), { ...latticeDefaults('1'), ba: flat.ba, ca: flat.ca });
  const now = { ...flat, gamma: 90 };
  const next = nearestCell(now, 'gamma', 150);
  assert.ok(next > 90 && next < 150 && isCell({ ...now, gamma: next }) && !isCell({ ...now, gamma: next + 1 }), String(next));
  assert.equal(nearestCell(now, 'gamma', 100), 100);
});

test('open form and size: only the body changes, not the form', () => {
  const small = crystalOf('mm2', '1,1,1', { size: 0.3 }), large = crystalOf('mm2', '1,1,1', { size: 1.2 });
  assert.deepEqual(small.form, large.form);
  const reach = (b: typeof small) => Math.max(...b.faces.flatMap((f) => f.verts.map(length)));
  assert.ok(Math.abs(reach(large) - 4 * reach(small)) < 1e-9);
});

test('sliders of b/a and c/a: every step changes the shown value, and 1 is one of them', () => {
  for (const k of ['ba', 'ca'] as const) {
    const steps = ratioSteps(k);
    assert.equal(steps[0], LATTICE_RANGE[k][0]);
    assert.equal(steps.at(-1), LATTICE_RANGE[k][1]);
    assert.ok(steps.includes(1));
    for (let i = 1; i < steps.length; i++) assert.ok(steps[i].toFixed(2) > steps[i - 1].toFixed(2), `${k} ${steps[i]}`);
  }
});

test('near closing faces never cut away the whole form', () => {
  // a cell in which the pedion {101} of group m lies outside the closing faces at the distance 0.3
  const lattice = latticeOf('mb', latticeParams('mb', { ba: 2.714, ca: 1.32, beta: 77 }));
  assert.ok(crystalOf('mb', '1,0,1', { lattice, distance: 0.3 }).faces.some((f) => !f.closing));
});

test('an open form shows the same faces as the closed body, without the grey ones, at every distance', () => {
  const faces = (openForm: boolean, distance: number) => viewOf({ ...DEFAULT_STATE, mode: 'forms', group: '4/mmm', form: '1,0,0', openForm, distance }, { dir: [] } as unknown as Colors).crystal!.faces;
  for (const distance of [0.3, 1, 3]) assert.deepEqual(faces(true, distance), faces(false, distance).filter((f) => !f.closing));
  assert.notDeepEqual(faces(true, 0.3), faces(true, 3));
});

test('the distance is adjustable exactly where it changes the shape', () => {
  const types = { yes: new Set<string>(), no: new Set<string>() };
  for (const id of GROUP_IDS) {
    for (const form of crystalForms(id)) {
      const bodies = [1, 1.5, 3].map((distance) => crystalOf(id, form.face, { distance }));
      const [a, ...others] = bodies.map((b) => b.faces.map((f) => ({ key: f.hkl.join(), verts: f.verts })));
      // the same faces with the same corners, in any order
      const same = others.every((b) => a.every((f) => {
        const g = b.find((x) => x.key === f.key);
        return g?.verts.length === f.verts.length && f.verts.every((v) => g.verts.some((w) => v.every((x, i) => Math.abs(x - w[i]) < 1e-6)));
      }));
      assert.equal(bodies[0].adjustable, !same, `${id} ${form.face}`);
      if (bodies[0].closing.length) types[same ? 'no' : 'yes'].add(form.name.split(' ').at(-1) as string);
    }
  }
  assert.ok(types.no.has('pyramid') && !types.yes.has('pyramid'));
  for (const name of ['prism', 'pinacoid']) assert.ok(types.yes.has(name) && !types.no.has(name), name);
});

test('only closing forms that show a face are named', () => {
  for (const id of GROUP_IDS) {
    for (const params of lattices(id)) {
      for (const form of crystalForms(id)) {
        const body = crystalOf(id, form.face, { lattice: latticeOf(id, params) });
        for (const c of body.closing) {
          const orbit = new Set(faceOrbit(id, c.hkl).map((h) => h.join(',')));
          assert.ok(body.faces.some((f) => f.closing && orbit.has(f.hkl.join(','))), `${id} ${form.face} ${c.hkl}`);
        }
      }
    }
  }
});
