// Scene of the stereogram: orientation of the drawing, poles and elements of a few groups against ITA Vol. A, 2006, ch. 10.1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { anglesOf, startPole, viewDirections, viewOf } from '../src/scene.ts';
import { checkState, DEFAULT_STATE } from '../src/state.ts';
import { drawStereogram, project, unproject, CENTRE, RADIUS, crossTransform } from '../src/stereogram.ts';
import { crystalForms, GROUP_IDS, latticeOf, pointGroup, snapPole } from '../src/core.ts';
import { EXAMPLES } from '../src/examples.ts';
import { cross, dot, length, scale, sub } from '../src/vectors.ts';
import { figureView } from '../src/figures.ts';
import { naming } from '../src/zones.ts';

import type { Vec3 } from '../src/vectors.ts';

import type { Colors } from '../src/stereogram.ts';

const col: Colors = { paper: '#fff', ink: '#000', muted: '#555', net: '#999', accent: '#00f', accent2: '#f00', upper: '#008', dir: ['#111', '#222', '#333'], pick: '#fc0', forms: ['#a11', '#b22', '#c33', '#d44', '#e55', '#f66', '#a77', '#b88'] };

test('a points down and b to the right', () => {
  assert.deepEqual([project([1, 0, 0]).x, project([1, 0, 0]).y], [CENTRE, CENTRE + RADIUS]);
  assert.deepEqual([project([0, 1, 0]).x, project([0, 1, 0]).y], [CENTRE + RADIUS, CENTRE]);
});

test('projection and angles can be inverted', () => {
  for (const [theta, az] of [[59, 75.5], [120, 200], [10, 0], [90, 359]]) {
    const p = startPole(theta, az);
    const q = project(p);
    const back = anglesOf(unproject(q.x, q.y, !q.upper));
    assert.ok(Math.abs(back.theta - theta) < 0.01 && Math.abs(back.az - az) < 0.01, `${theta} ${az}: ${back.theta} ${back.az}`);
  }
});

test('mm2: two mirror planes, one twofold axis, four poles in general position', () => {
  const v = viewOf({ ...DEFAULT_STATE, group: 'mm2' }, col);
  assert.equal(v.scene.mirrors.length, 2);
  assert.deepEqual(v.scene.axes.map((a) => a.symbol), ['2']);
  assert.equal(v.scene.poles.length, 4);
  assert.equal(v.scene.poles.filter((p) => p.start).length, 1);
});

test('the start flag marks the starting pole, in every group', () => {
  for (const group of GROUP_IDS) {
    const state = { ...DEFAULT_STATE, group };
    const start = viewOf(state, col).scene.poles.filter((p) => p.start);
    assert.equal(start.length, 1, group);
    const s = startPole(state.theta, state.az);
    start[0].p.forEach((x, i) => assert.ok(Math.abs(x - s[i]) < 1e-6, group));
  }
});

test('the switches take their content out of the drawing', () => {
  const bare = viewOf({ ...DEFAULT_STATE, group: 'm-3m', elements: false, object: false }, col).scene;
  assert.deepEqual([bare.mirrors.length, bare.axes.length, bare.circles.length, bare.poles.length], [0, 0, 0, 0]);
});

test('every group draws without invalid numbers, with all options on', () => {
  for (const group of GROUP_IDS) {
    const svg = drawStereogram(viewOf({ ...DEFAULT_STATE, group, hands: true, axes: true, wulff: true, wulffRot: 30 }, col).scene);
    assert.doesNotMatch(svg, /NaN|undefined|null/, group);
  }
});

test('dragging near an element sets the pole onto it', () => {
  const near = snapPole('mm2', startPole(2, 30));
  assert.deepEqual(near.map((x) => Math.round(x * 1e6) / 1e6), [0, 0, 1]);
  const free = startPole(59, 45);
  snapPole('mm2', free).forEach((x, i) => assert.ok(Math.abs(x - free[i]) < 1e-9));
  assert.equal(pointGroup('mm2').order, 4);
});

test('views of the 3D construction: one per position of the symbol, the crystal axes for triclinic', () => {
  const uvw = (id: 'm-3m' | '1' | '6mm' | '2b') => viewDirections(pointGroup(id)).map((d) => `${d.uvw.join('')} ${d.along}`);
  assert.deepEqual(uvw('1'), ['100 side', '010 side', '001 proj']);
  assert.equal(uvw('m-3m')[0], '001 proj');
  assert.equal(uvw('m-3m').length, 3);
  assert.equal(uvw('6mm')[0], '001 proj');
  for (const id of GROUP_IDS) {
    for (const d of viewDirections(pointGroup(id))) assert.ok(d.dir[2] > -1e-9, id);
  }
});

test('a mirror plane in the projection plane lies above the primitive circle and keeps its colour', () => {
  const svg = drawStereogram(viewOf({ ...DEFAULT_STATE, group: 'mmm' }, col).scene, 'serif');
  const circle = (stroke: string) => svg.indexOf(`r="${RADIUS}" fill="none" stroke="${stroke}"`);
  assert.ok(circle(col.ink) >= 0);
  assert.ok(circle(col.dir[2]) > circle(col.ink), 'the coloured circle of the mirror ⊥ c is drawn last');
});

test('the arrows of the axis cross point to where the axes are in the drawing', () => {
  const cross = (group: 'mmm' | '6mm') => {
    const svg = drawStereogram(viewOf({ ...DEFAULT_STATE, group }, col).scene);
    const part = svg.slice(svg.indexOf('<g class="cross"'));
    return {
      names: [...part.matchAll(/>([^<>]+)<\/text>/g)].map((m) => m[1]),
      tips: [...part.matchAll(/<polygon points="([^ ]+)/g)].map((m) => m[1]),
    };
  };
  // a down, b right; with hexagonal axes a₁ to the lower left and a₂ right
  assert.deepEqual(cross('mmm'), { names: ['a', 'b', 'c'], tips: ['32,82', '82,32'] });
  assert.deepEqual(cross('6mm'), { names: ['a₁', 'a₂', 'c'], tips: ['21,75.3', '96,32'] });
  assert.deepEqual(viewOf(DEFAULT_STATE, col).plane.cross, []);
});

test('the axis cross stays at the upper left of what is visible', () => {
  assert.equal(crossTransform('0 0 520 520'), 'translate(0 0) scale(1)');
  assert.equal(crossTransform('130 130 260 260'), 'translate(130 130) scale(0.5)');
  // twice as wide as high: half a view box more on each side
  assert.equal(crossTransform('0 0 520 520', 1000, 500), 'translate(-260 0) scale(1)');
  assert.equal(crossTransform('0 0 65 65', 500, 1000), 'translate(0 -32.5) scale(0.125)');
});

test('point groups: oblique axes for triclinic and monoclinic, orthogonal or hexagonal else', () => {
  const axes = (group: 'm-3m' | '-1' | '2b' | '2c' | 'mmm') => {
    const view = viewOf(checkState({ group }), col);
    const dir = (name: string) => view.axes.find((a) => a.name === name)!.dir;
    const angle = (x: string, y: string) => Math.round(Math.acos(dot(dir(x), dir(y))) * 180 / Math.PI);
    return [angle('b', 'c'), angle('a', 'c'), angle('a', 'b')];
  };
  assert.deepEqual(axes('-1'), [82, 104, 96]);
  assert.deepEqual(axes('2b'), [90, 105, 90]);
  assert.deepEqual(axes('2c'), [90, 90, 105]);
  assert.deepEqual(axes('mmm'), [90, 90, 90]);
  assert.deepEqual(axes('m-3m'), [90, 90, 90]);
  // the views look along these axes; a of the triclinic lattice points slightly downwards and is seen from its end
  const drawn = viewOf(checkState({ group: '-1' }), col).axes;
  const views = viewDirections(pointGroup('-1'), latticeOf('-1').basis);
  views.forEach((v, i) => assert.ok(dot(v.dir, drawn[i].dir) > 1 - 1e-9, drawn[i].name));
  assert.ok(views[0].dir[2] < 0);
  // the view along c stays that of ITA: c towards the viewer, b to the right
  const { scene } = viewOf(checkState({ group: '-1' }), col);
  assert.deepEqual(scene.cross.find((a) => a.name === 'c')!.dir.map(Math.round), [0, 0, 1]);
  assert.ok(Math.abs(scene.cross.find((a) => a.name === 'b')!.dir[0]) < 1e-9);
});

test('zones of galena: the zone of two faces, no zone from a link without one, the angle, and drawings without invalid numbers', () => {
  const galena = { mode: 'zones', group: 'm-3m', example: 'galena' } as const;
  const view = (part: object) => viewOf(checkState({ ...galena, ...part }), col);
  const zone = view({ picked: ['0,0,1', '1,1,1'], zoneNormals: true });
  assert.deepEqual(zone.zones!.zone!.axis, [-1, 1, 0]);
  assert.equal(zone.zones!.zone!.faces.length, 8);
  assert.deepEqual(zone.zones!.zone!.faces[0], [0, 0, 1]);
  assert.equal(zone.scene.poles.filter((p) => p.chosen).length, 2);
  // an axis through which no two faces of the crystal that are not parallel pass
  assert.equal(view({ zone: '7,5,3' }).zones!.zone, null);
  const angle = view({ tool: 'angle', picked: ['0,0,1', '1,1,1'] });
  assert.equal(angle.zones!.zone, null);
  assert.ok(Math.abs(angle.zones!.angle! - 54.7356) < 0.001);
  assert.ok(angle.scene.arc);
  for (const v of [zone, angle]) assert.doesNotMatch(drawStereogram(v.scene), /NaN/);
});

test('zones picked by their axis are shown with those of the faces, and a measurement can be marked', () => {
  const view = (part: object) => viewOf(checkState({ mode: 'zones', group: 'm-3m', example: 'galena', ...part }), col);
  const both = view({ picked: ['1,0,0', '0,1,0'], zonesByAxis: ['0,1,1', '0,0,1'] });
  assert.deepEqual(both.zones!.shown.map((z) => [z.axis, z.by]), [[[0, 1, 1], null], [[0, 0, 1], [[1, 0, 0], [0, 1, 0]]]]);
  // the one picked by its axis can be marked; it has no angle of two faces
  const marked = view({ picked: ['1,0,0', '0,1,0'], zonesByAxis: ['0,1,1'], zone: '0,1,1' });
  assert.deepEqual(marked.zones!.zone!.axis, [0, 1, 1]);
  assert.equal(marked.zones!.angle, null);
  // the marked measurement, else the last one
  const faces = { tool: 'face', measured: ['1,0,0', '0,1,0', '0,0,1'] };
  assert.deepEqual(view(faces).zones!.current, [0, 0, 1]);
  assert.deepEqual(view({ ...faces, atFace: '0,1,0' }).zones!.current, [0, 1, 0]);
  assert.deepEqual(view({ ...faces, atFace: '0,1,0' }).scene.poles.filter((p) => p.chosen).map((p) => p.hkl), [[0, 1, 0]]);
});

test('the zone axes are marked × in the stereogram at their upper end, with the name of that direction', () => {
  const view = (part: object) => viewOf(checkState({ mode: 'zones', group: 'm-3m', example: 'galena', ...part }), col);
  /** Centres of the × with their stroke width, and the texts in square brackets with their bars, as drawn. */
  const drawn = (v: ReturnType<typeof view>) => {
    const svg = drawStereogram(v.scene);
    const crosses = [...svg.matchAll(/<g stroke="#00f" stroke-width="([\d.]+)" stroke-linecap="round">(.*?)<\/g>/g)].flatMap(([, width, lines]) =>
      [...lines.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g)].filter((_, i) => i % 2 === 0)
        .map((m) => ({ x: (+m[1] + +m[3]) / 2, y: (+m[2] + +m[4]) / 2, width: +width })));
    const names = [...svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)" font-size="14" text-anchor="(\w+)"[^>]*>(\[\d+\])<\/text>((?:<rect[^>]*>)*)/g)]
      .map((m) => ({ x: +m[1] + ({ start: 17, middle: 0, end: -17 }[m[3]] ?? NaN), y: +m[2], text: m[4], bars: [...m[5].matchAll(/<rect/g)].length }));
    return { crosses, names };
  };
  const near = (a: { x: number, y: number }, b: { x: number, y: number }) => Math.hypot(a.x - b.x, a.y - b.y) < 0.1;

  const flat = view({ zonesByAxis: ['1,0,0'] });
  assert.equal(drawn(view({ zonesByAxis: ['0,0,1'] })).crosses.length, 1);
  assert.equal(drawn(flat).crosses.length, 2);

  // upright, turned with an axis that points down, and hexagonal: 90° from every face of the zone, × and name there
  for (const part of [
    { zonesByAxis: ['1,1,1'] }, { zonesByAxis: ['-1,-1,1'], projection: '111' },
    { group: '321', example: 'quartz-right', zonesByAxis: ['0,-1,1'] },
  ]) {
    const v = view(part), zone = v.zones!.zone!, [axis] = v.scene.zoneAxes!, { crosses, names } = drawn(v);
    for (const hkl of zone.faces) {
      const { normal } = v.crystal!.body.form.find((f) => f.hkl.join() === hkl.join())!;
      assert.ok(Math.abs(dot(axis.dir, normal)) < 1e-9, JSON.stringify(part));
    }
    assert.ok(axis.dir[2] > 0 && crosses.length === 1 && near(crosses[0], project(axis.dir)), JSON.stringify(part));
    const s = zone.dir[2] < 0 ? -1 : 1;
    assert.deepEqual(names.map((n) => [n.text, n.bars]), [[`[${zone.axis.map(Math.abs).join('')}]`, zone.axis.filter((x) => x * s < 0).length]]);
  }
  const down = view({ zonesByAxis: ['-1,-1,1'], projection: '111' });
  assert.ok(down.zones!.zone!.dir[2] < 0);
  assert.deepEqual(down.scene.zoneAxes![0].uvw, [1, 1, -1]);

  // the current one in bold; with more than three zones only it has a name
  const few = view({ zonesByAxis: ['0,0,1', '1,0,0', '0,1,0'] }), many = view({ zonesByAxis: ['0,0,1', '1,0,0', '0,1,0', '0,1,1'] });
  assert.equal(drawn(few).names.length, 3);
  assert.equal(drawn(many).names.length, 1);
  for (const c of drawn(few).crosses) {
    const current = few.scene.zoneAxes!.find((a) => a.current)!.dir;
    assert.equal(c.width === 2.8, [1, -1].some((s) => near(c, project(scale(current, s)))));
  }

  // the name keeps clear of indices: with crystal axes, which move those of the poles inwards, and turned
  for (const part of [
    { zonesByAxis: ['1,0,0', '0,1,0'], axes: true },
    { group: '6/mmm', example: 'magnesium', projection: 'a', zonesByAxis: ['0,1,0'] },
  ]) {
    const texts = [...drawStereogram(view(part).scene).matchAll(/<text x="([\d.]+)" y="([\d.]+)" font-size="14" text-anchor="(\w+)"[^>]*>([([]\d+[)\]])<\/text>/g)]
      .map((m) => ({ x: +m[1] + ({ start: 17, middle: 0, end: -17 }[m[3]] ?? NaN), y: +m[2], text: m[4] }));
    const names = texts.filter((n) => n.text.startsWith('['));
    assert.equal(names.length, part.zonesByAxis.length);
    for (const n of names) for (const p of texts) {
      assert.ok(n === p || Math.abs(n.x - p.x) > 34 || Math.abs(n.y - p.y) > 13, `${n.text} covers ${p.text}`);
    }
  }

  // nor does it cover the × of another axis
  const close = drawn(view({ group: 'mmm', example: 'topaz', zonesByAxis: ['-1,-3,2', '-1,-3,1', '4,2,3'] }));
  assert.equal(close.names.length, 3);
  for (const n of close.names) for (const c of close.crosses) assert.ok(Math.abs(n.x - c.x) > 20 || Math.abs(n.y - 5 - c.y) > 10, n.text);

  // without a zone, with an angle and in the figures of notes and quiz there is none
  assert.equal(view({}).scene.zoneAxes, undefined);
  assert.equal(view({ tool: 'angle', picked: ['0,0,1', '1,1,1'] }).scene.zoneAxes, undefined);
  assert.equal(figureView({ app: '#m=zones&g=m-3m&ex=galena&zone=0,0,1&zones=0,0,1' }, col).view.scene.zoneAxes, undefined);
});

test('several zones: every two chosen faces fix one, the one of the face chosen last is current, angle keeps two', () => {
  const view = (part: object) => viewOf(checkState({ mode: 'zones', group: 'm-3m', example: 'galena', ...part }), col);
  const picked = ['0,0,1', '1,0,1', '1,1,1'];
  const three = view({ picked });
  assert.deepEqual(three.zones!.shown.map((z) => [z.axis, z.by]), [
    [[0, 1, 0], [[0, 0, 1], [1, 0, 1]]], [[-1, 1, 0], [[0, 0, 1], [1, 1, 1]]], [[-1, 0, 1], [[1, 0, 1], [1, 1, 1]]],
  ].sort((a, b) => naming(a[0] as Vec3, b[0] as Vec3)));
  assert.deepEqual(three.zones!.zone!.axis, [-1, 1, 0]);
  // another zone can be marked; the list keeps its order, by the axes, whatever the order of the faces
  assert.deepEqual(view({ picked, zone: '0,1,0' }).zones!.zone!.axis, [0, 1, 0]);
  assert.deepEqual(view({ picked: [...picked].reverse() }).zones!.shown.map((z) => z.axis), three.zones!.shown.map((z) => z.axis));
  assert.equal(three.scene.zones!.filter((z) => z.current).length, 1);
  // the current circle is the thick one, drawn once
  assert.equal(drawStereogram(three.scene).match(/<path d="[^"]*" stroke-width="4"\/>|r="[^"]*" fill="none" stroke="[^"]*" stroke-width="4"/g)?.length, 1);
  assert.equal(three.scene.poles.filter((p) => p.chosen).length, 3);
  // a hidden zone is left out, its faces stay chosen
  const without = view({ picked, hiddenZones: ['0,1,0'] });
  assert.equal(without.zones!.shown.length, 2);
  assert.equal(without.zones!.picked.length, 3);
  assert.equal(view({ tool: 'angle', picked }).zones!.picked.length, 2);
});

test('face symmetry pattern: one triangle per operation and form, each on a face of the crystal', () => {
  for (const group of GROUP_IDS) {
    // the general form and the form {100}, in every group
    for (const form of ['1,1,1', '1,0,0']) {
      const v = viewOf({ ...DEFAULT_STATE, mode: 'forms', group, form, facePattern: true }, col);
      const faces = v.crystal!.faces;
      assert.equal(v.pattern!.length, v.group.operations.length, `${group} ${form}`);
      for (const triangle of v.pattern!) {
        for (const p of triangle) assert.ok(faces.some((f) => !f.closing && Math.abs(dot(f.normal, p) - dot(f.normal, f.verts[0]) - 0.004) < 1e-6), `${group} ${form}`);
      }
    }
  }
});

test('face symmetry pattern: per form of a combination; only in the mode of the forms', () => {
  const example = viewOf({ ...DEFAULT_STATE, mode: 'forms', group: 'm-3m', example: 'galena', facePattern: true }, col);
  assert.equal(example.pattern!.length, new Set(example.crystal!.faces.map((f) => f.form)).size * 48);
  assert.equal(viewOf({ ...DEFAULT_STATE, mode: 'forms', group: 'm-3m' }, col).pattern, null);
  assert.equal(viewOf({ ...DEFAULT_STATE, mode: 'zones', group: 'm-3m', facePattern: true }, col).pattern, null);
  assert.equal(viewOf({ ...DEFAULT_STATE, group: 'm-3m', facePattern: true }, col).pattern, null);
});

test('four indices (hkil) with hexagonal axes only, i = −(h + k)', () => {
  const labels = (state: Partial<typeof DEFAULT_STATE>) => viewOf({ ...DEFAULT_STATE, mode: 'forms', fourIndices: true, ...state }, col).scene.poles.map((p) => p.label!);
  for (const label of labels({ group: '321', form: '1,0,1' })) {
    assert.equal(label.length, 4);
    assert.equal(label[0] + label[1] + label[2], 0);
  }
  assert.ok(labels({ group: 'mm2', form: '1,1,1' }).every((l) => l.length === 3));
  assert.ok(labels({ group: '321', form: '1,0,1', fourIndices: false }).every((l) => l.length === 3));
  assert.match(drawStereogram(viewOf({ ...DEFAULT_STATE, mode: 'forms', group: '6mm', form: '1,0,1', fourIndices: true }, col).scene), /<text[^>]*>\([0-9]{4}\)</);
});

/** Do two triangles in one plane with normal n have a common point? Separating axis along the normals of their edges. */
function touch(a: Vec3[], b: Vec3[], n: Vec3): boolean {
  return ![a, b].some((t) => t.some((p, i) => {
    const axis = cross(n, sub(t[(i + 1) % 3], p));
    const on = (u: Vec3[]) => u.map((q) => dot(axis, q));
    return Math.max(...on(a)) < Math.min(...on(b)) - 1e-9 || Math.max(...on(b)) < Math.min(...on(a)) - 1e-9;
  }));
}

test('face symmetry pattern: the triangles do not touch each other and lie inside their faces, without a mirror line of their own', () => {
  const states = [
    ...GROUP_IDS.flatMap((group) => crystalForms(group).map((f) => ({ group, form: f.face, example: '' }))),
    ...EXAMPLES.map((x) => ({ group: x.group, form: '1,1,1', example: x.id })),
  ];
  for (const s of states) {
    const v = viewOf({ ...DEFAULT_STATE, ...s, mode: 'forms', facePattern: true }, col);
    const name = `${s.group} ${s.example || s.form}`;
    for (const face of v.crystal!.faces) {
      if (face.closing) continue;
      const on = v.pattern!.filter((tri) => tri.every((p) => Math.abs(dot(face.normal, p) - dot(face.normal, face.verts[0]) - 0.004) < 1e-6));
      on.forEach((tri, i) => {
        for (const p of tri) {
          assert.ok(face.verts.every((a, k) => dot(cross(face.normal, sub(face.verts[(k + 1) % face.verts.length], a)), sub(p, a)) > -1e-9), `${name}: outside`);
        }
        const sides = [0, 1, 2].map((k) => length(sub(tri[k], tri[(k + 1) % 3]))).sort((a, b) => a - b);
        assert.ok(sides[0] > 0.003 && sides[1] / sides[0] > 1.5 && sides[2] / sides[1] > 1.1, `${name}: ${sides}`);
        for (const other of on.slice(i + 1)) assert.ok(!touch(tri, other, face.normal), `${name}: overlap`);
      });
    }
  }
});

test('face symmetry pattern: it follows the lattice without jumps', () => {
  // the triangles as a set: their corners, moved by little while c/a changes by a hundredth
  const moved = (a: Vec3[][], b: Vec3[][]) => Math.max(...a.map((t) => Math.min(...b.map((u) => Math.max(...t.map((p, i) => length(sub(p, u[i]))))))));
  const corners = (a: Vec3[], b: Vec3[]) => Math.max(...a.map((p) => Math.min(...b.map((q) => length(sub(p, q))))));
  let compared = 0;
  for (const [group, form] of [['-1', '1,1,1'], ['4/m', '1,1,1'], ['-62m', '2,1,0'], ['mm2', '0,1,1'], ['4mm', '1,0,1'], ['6mm', '2,1,1'], ['mb', '1,1,1'], ['2/mb', '0,1,0']] as const) {
    const at = (ca: number) => {
      const v = viewOf({ ...DEFAULT_STATE, mode: 'forms', group, form, facePattern: true, lattices: { triclinic: { ca }, monoclinic: { ca }, orthorhombic: { ca }, tetragonal: { ca }, hexagonal: { ca } } }, col);
      return { pattern: v.pattern!, body: v.crystal!.faces.filter((f) => !f.closing).flatMap((f) => f.verts) };
    };
    let before = at(0.8);
    for (let i = 1; i <= 80; i++) {
      const now = at(0.8 + i / 100);
      // where other faces close the body from one step to the next, the faces themselves jump
      if (Math.max(corners(before.body, now.body), corners(now.body, before.body)) < 0.05) {
        assert.ok(moved(before.pattern, now.pattern) < 0.08, `${group} ${form} at ${(0.8 + i / 100).toFixed(2)}: ${moved(before.pattern, now.pattern)}`);
        compared++;
      }
      before = now;
    }
  }
  assert.ok(compared > 500, `${compared}`);
});
