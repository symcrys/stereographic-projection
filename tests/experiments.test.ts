// Experiments (src/experiments.ts, src/experiments-generated.ts): data complete, every address passes the check of the
// app, each in its unit, and what the observations say agrees with the calculation of the app.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { checkWalkthroughs, generated } from '@symcrys/app-kit/js/walkthrough.js';
import { crystalForms, GROUP_IDS, latticeOf, pointGroup, settingsOf } from '../src/core.ts';
import { EXPERIMENTS } from '../src/experiments.ts';
import { FACE_COUNT, formTask, placeOf, POLE_COUNT, poleTask } from '../src/experiments-generated.ts';
import { CHAPTERS } from '../src/quiz-chapters.ts';
import { viewOf } from '../src/scene.ts';
import { hashOf, stateOfHash } from '../src/state.ts';
import { UNITS, unitOfExperiment } from '../src/units.ts';
import { angleBetween } from '../src/vectors.ts';

import type { Generated, Step, Walkthrough } from '@symcrys/app-kit/js/walkthrough.js';
import type { Colors } from '../src/stereogram.ts';
import type { AppState } from '../src/state.ts';
import type { Vec3 } from '../src/vectors.ts';

const anchors = (file: string) => [...readFileSync(new URL(`../${file}`, import.meta.url), 'utf8').matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
const colors = new Proxy({}, { get: () => '#000000' }) as Colors;
const stateOf = (hash: string) => { const s = stateOfHash(hash); assert.ok(s, hash); return s as AppState; };
const see = (hash: string) => viewOf(stateOf(hash), colors);

/** Every entry of the address arrives in the state; the app leaves out what is the start value anyway. */
function valid(hash: string) {
  const s = stateOfHash(hash);
  if (!s) return false;
  const again = new URLSearchParams(hashOf(s).slice(1));
  for (const [k, v] of new URLSearchParams(hash.slice(1))) {
    if (again.get(k) === v) continue;
    const without = new URLSearchParams(hash.slice(1));
    without.delete(k);
    // a start value: the address means the same without it
    if (again.has(k) || hashOf(stateOf(`#${without}`)) !== hashOf(s)) return false;
  }
  return true;
}

const fixed = (id: string) => {
  const x = EXPERIMENTS.find((e) => e.id === id);
  assert.ok(x && !generated(x), id);
  return x as Walkthrough;
};
/** Step i of a fixed experiment: what the app shows after its button. */
const after = (id: string, i: number) => see(fixed(id).steps[i].action?.hash as string);
const right = (s: Step) => s.guess?.[s.correct as number];
const plain = (s: string | undefined) => (s ?? '').replace(/<[^>]+>/g, '');
/** The right answer of step i, without markup. */
const answer = (id: string, i: number) => plain(right(fixed(id).steps[i]));
const up = (v: ReturnType<typeof see>) => v.poles.filter((p) => p.p[2] > 1e-9).length;
const down = (v: ReturnType<typeof see>) => v.poles.filter((p) => p.p[2] < -1e-9).length;
const degrees = (a: Vec3, b: Vec3) => (angleBetween(a, b) * 180) / Math.PI;
const near = (a: number, b: number, tolerance = 0.05) => assert.ok(Math.abs(a - b) <= tolerance, `${a} instead of ${b}`);
const C: Vec3 = [0, 0, 1];

test('experiments: data complete, addresses valid, anchors in both files of the notes', () => {
  for (const file of ['notes.html', 'notes.de.html']) {
    assert.deepEqual(checkWalkthroughs(EXPERIMENTS, { hashValid: valid, modes: ['group', 'forms', 'zones'], anchor: anchors(file), chapter: CHAPTERS }), []);
  }
  for (const x of EXPERIMENTS) {
    const first = (generated(x) ? x.make(x.params()[0]) : x.steps).find((s) => s.action)?.action?.hash as string;
    assert.equal(stateOf(first).mode, x.mode, x.id);
  }
});

test('experiments: every one stands in exactly one unit, in the order of the units, and reads up there', () => {
  assert.deepEqual(EXPERIMENTS.map((x) => x.id), UNITS.flatMap((u) => u.experiments));
  UNITS.forEach((u, i) => assert.ok(u.experiments.length, `unit ${i + 1} has none`));
  for (const x of EXPERIMENTS) {
    const unit = UNITS[unitOfExperiment(x.id) - 1];
    assert.equal(x.chapter, unit.chapter, x.id);
    const steps = generated(x) ? x.params().flatMap((p) => x.make(p)) : x.steps;
    for (const s of steps) if (s.notes) assert.ok(unit.sections.includes(s.notes), `${x.id}: ${s.notes}`);
  }
  assert.equal(unitOfExperiment('none'), 0);
});

test('experiments: every fixed one ends with its background', () => {
  for (const x of EXPERIMENTS) {
    if (generated(x)) continue;
    const last = x.steps.at(-1) as Step;
    assert.equal(last.question, '<b>Hintergrund</b>', x.id);
    assert.ok(!last.action && !last.guess && last.notes, x.id);
    assert.ok(plain(last.explanation).length > 150, x.id);
    assert.equal(x.steps.filter((s) => s.question === last.question).length, 1, x.id);
  }
});

test('experiments 1–3: axial ratio, ρ = 45°, angle of the normals', () => {
  const normal = (i: number) => degrees(after('axial-ratio', i).poles.find((p) => p.p[2] > 0)?.p as Vec3, C);
  near(normal(0), 54.7);
  near(normal(1), 70.5);
  assert.equal(after('rho-45', 0).poles.length, 1);
  near(degrees(after('rho-45', 0).poles[0].p, C), 45, 1e-6);
  near(Math.tan(Math.PI / 8), 0.41, 0.005);
  assert.equal(answer('rho-45', 0), '41 % des Radius');
  near(after('normal-angle', 0).zones?.angle as number, 70.5);
  assert.equal(answer('normal-angle', 0), '70,5°');
});

test('experiments 4–10: point groups', () => {
  for (const [id, i, poles] of [['rotoinversion', 0, 4], ['rotoinversion', 1, 8], ['order-432', 0, 24], ['inversion-2m', 0, 4], ['mirrors-of-3bar', 1, 12], ['pole-position', 0, 8], ['pole-position', 1, 4], ['pole-position', 2, 1]] as const) {
    assert.equal(after(id, i).poles.length, poles, `${id} ${i}`);
    assert.equal(answer(id, i), String(poles), `${id} ${i}`);
  }
  for (const v of [after('rotoinversion', 0), after('above-below-222', 0)]) assert.deepEqual([up(v), down(v)], [2, 2]);
  // 4/m: a pole below every pole above
  const m = after('rotoinversion', 1);
  for (const p of m.poles) assert.ok(m.poles.some((q) => degrees([p.p[0], p.p[1], -p.p[2]], q.p) < 1e-4));
  const count = (symbol: string) => pointGroup('432').axes.filter((a) => a.symbol === symbol).length;
  assert.deepEqual(['4', '3', '2'].map(count), [3, 4, 6]);
  assert.equal(pointGroup('m-3m').order, 48);
  // 32 in 6mm?
  const mm = pointGroup('6mm');
  assert.equal(mm.mirrors.length, 6);
  assert.ok(!mm.axes.some((a) => Math.abs(a.dir[2]) < 0.5));
  assert.equal(pointGroup('321').axes.filter((a) => a.symbol === '2' && Math.abs(a.dir[2]) < 1e-9).length, 3);
  assert.equal(pointGroup('321').mirrors.length, 0);
  // -3: six poles, 60° apart, in turn above and below, no mirror plane
  const three = after('mirrors-of-3bar', 0);
  assert.equal(three.group.mirrors.length, 0);
  assert.deepEqual([up(three), down(three)], [3, 3]);
  for (const g of ['2/mc', '4/m', '6/m'] as const) assert.ok(pointGroup(g).centrosymmetric);
  assert.ok(!pointGroup('-6').centrosymmetric);
  // 432: the second viewing direction alone has the threefold axes
  assert.deepEqual(stateOf(fixed('symbol-432').steps[0].action?.hash as string).hidden, [0, 2]);
  assert.deepEqual(pointGroup('432').directions[1].axes.map((a) => a.symbol), ['3', '3', '3', '3']);
  assert.equal(pointGroup('321').directions[0].axes[0].symbol, '3');
  assert.deepEqual([pointGroup('321').system, pointGroup('23').system], ['trigonal', 'cubic']);
  assert.ok(pointGroup('23').directions[1].axes.every((a) => a.symbol === '3'));
  // chiral
  const proper = (i: number) => after('chiral', i).poles.filter((p) => p.proper).length;
  assert.deepEqual([0, 1, 2].map(proper), [8, 24, 8]);
  assert.deepEqual([0, 1, 2].map((i) => answer('chiral', i)), ['alle 8', 'alle 24', '8']);
  assert.equal(after('chiral', 2).poles.length, 16);
  const classes = [...new Set(GROUP_IDS.map((id) => pointGroup(id).symbol))].map((s) => pointGroup(settingsOf(s)[0]));
  assert.deepEqual([classes.length, classes.filter((g) => g.enantiomorphic).length, new Set(classes.map((g) => g.laue)).size], [32, 11, 11]);
  assert.deepEqual([...classes.filter((g) => g.laue === '4/m').map((g) => g.symbol)], ['4', '-4', '4/m']);
});

test('experiments 11–14: forms, projection direction, zones', () => {
  const shape = [0, 1, 2].map((i) => { const v = after('prism-pyramid', i); return [up(v), down(v)]; });
  assert.deepEqual(shape, [[0, 0], [4, 0], [4, 4]]);
  assert.deepEqual([0, 1, 2].map((i) => after('prism-pyramid', i).crystal?.example === null && see(fixed('prism-pyramid').steps[i].action?.hash as string).poles.length), [4, 4, 8]);
  assert.deepEqual([0, 1, 2].map((i) => fixed('prism-pyramid').steps[i].correct), [0, 1, 2]);
  const symmetry = (id: string, i: number) => { const c = after(id, i).crystal; return c && !c.example ? placeOf(c.kind.faceSymmetry).plain : ''; };
  assert.deepEqual([symmetry('face-symmetry', 0), symmetry('face-symmetry', 1)], ['4mm', '2']);
  assert.deepEqual([symmetry('metric', 0), symmetry('metric', 1)], ['m', '3m']);
  // the same poles for the octahedron and the dipyramid with c = a
  for (const p of after('metric', 0).poles) assert.ok(after('metric', 1).poles.some((q) => degrees(p.p, q.p) < 1e-6));
  assert.equal(new Set(['23', 'm-3', '432', '-43m', 'm-3m'].map((g) => crystalForms(g as 'm-3m').some((f) => f.type === 'Cube'))).size, 1);
  const turned = after('cube-along-111', 0);
  assert.deepEqual([up(turned), down(turned)], [3, 3]);
  for (const p of turned.poles) near(Math.min(degrees(p.p, C), 180 - degrees(p.p, C)), 54.7);
  const zone = (i: number) => (after('zone-axis', i).zones?.zone?.faces ?? []).map((f) => f.join(','));
  assert.equal(zone(0).length, 8);
  assert.equal(zone(0).filter((f) => f.split(',').filter((x) => x === '0').length === 2).length, 4);
  for (const f of ['0,0,1', '1,1,0', '1,1,1']) assert.ok(zone(1).includes(f), f);
  const example = after('axis-and-normal', 0);
  const c = example.axes.find((a) => a.name.includes('c'))?.dir as Vec3;
  near(degrees(c, C), 0, 1e-3);
  near(Math.min(...example.poles.map((p) => degrees(p.p, C))), 15.5);
  const { basis, reciprocal } = latticeOf('-1');
  near(degrees(basis[2], reciprocal[2]), 15.5);
  near(degrees(basis[1], reciprocal[1]), 9);
  near(degrees(basis[1], basis[2]), 82);
  near(degrees(basis[0], basis[2]), 104);
});

test('experiments 15–17: galena, quartz, four indices', () => {
  const places = (i: number) => after('face-distance', i).poles.map((p) => p.p);
  assert.deepEqual([0, 1, 2].map((i) => places(i).length), [26, 26, 18]);
  for (const p of places(0)) assert.ok(places(1).some((q) => degrees(p, q) < 1e-4));
  const octahedron = (p: Vec3) => p.every((x) => Math.abs(Math.abs(x) - 1 / Math.sqrt(3)) < 1e-6);
  assert.deepEqual([0, 1, 2].map((i) => places(i).filter(octahedron).length), [8, 8, 0]);
  const quartz = after('quartz', 0);
  const above = quartz.poles.filter((p) => p.p[2] > 1e-6);
  assert.equal(above.length, 6);
  for (const p of above) near(degrees(p.p, C), degrees(above[0].p, C), 1e-6);
  assert.equal(quartz.group.symbol, '32');
  const prism = after('four-indices', 0);
  assert.equal(prism.poles.length, 6);
  const names = (prism.crystal?.faces ?? []).map((f) => prism.written(f.hkl));
  assert.ok(names.some((n) => n.join() === '1,1,-2,0'));
  for (const n of names) assert.deepEqual(n.slice(0, 3).map(Math.abs).sort(), [1, 1, 2]);
  const three = after('four-indices', 1);
  assert.ok((three.crystal?.faces ?? []).some((f) => three.written(f.hkl).join() === '2,-1,0'));
  // neighbours on the primitive circle
  const pole = (hkl: string) => prism.poles[(prism.crystal?.faces ?? []).findIndex((f) => f.hkl.join() === hkl)].p;
  near(degrees(pole('1,1,0'), pole('2,-1,0')), 60);
});

test('experiments 19–22: number of faces, eigensymmetry, distortions', () => {
  const kind = (id: string, i: number) => { const c = after(id, i).crystal; assert.ok(c && !c.example); return c.kind; };
  assert.deepEqual([kind('face-count', 0).faces, kind('face-count', 0).type], [12, 'RhombDodecahedron']);
  assert.deepEqual([kind('face-count', 1).faces, kind('face-count', 1).type], [4, 'Tetrahedron']);
  for (const [id, n] of [['m-3m', 48], ['-43m', 24]] as const) {
    assert.equal(pointGroup(id).order, n);
    assert.equal(placeOf(crystalForms(id).find((f) => f.face === '1,1,1')?.faceSymmetry as string).plain, '3m');
  }
  assert.deepEqual([kind('eigensymmetry', 0).type, kind('eigensymmetry', 0).eigensymmetry, kind('eigensymmetry', 1).faceSymmetry], ['TetragonalPyramid', '4mm', '1']);
  assert.equal(after('stretching', 0).distortion?.symbol ?? '4/mmm', '4/mmm');
  assert.deepEqual([after('stretching', 1), after('stretching', 2), after('batio3', 0)].map((v) => v.distortion?.symbol), ['mmm', '-3m', '4/mmm']);
  const polar = after('batio3', 1);
  assert.equal(down(polar), 0);
  assert.ok(polar.group.polar);
});

test('number of poles: every task agrees with what the app shows', () => {
  const g = POLE_COUNT as Generated;
  for (const param of g.params()) {
    const { hash, count, symbol, group } = poleTask(param);
    const v = see(hash);
    const [s] = g.make(param);
    assert.equal(v.poles.length, count, param);
    assert.equal(right(s), String(count), param);
    assert.equal(s.guess?.length, 3, param);
    assert.equal(v.site.symbol, symbol, param);
    assert.equal(v.site.stabiliser, placeOf(symbol).order, param);
    assert.equal(count * v.site.stabiliser, group.order, param);
    // the mirror planes through the pole, as many as the question says
    const mirrors = group.mirrors.filter((m) => Math.abs(degrees(m.normal, v.site.p) - 90) < 0.01).length;
    assert.equal(mirrors, placeOf(symbol).mirrors, param);
    assert.ok(mirrors < 2 || s.question.includes(`${mirrors} Spiegelebenen`), param);
    // the axis of the question is the one drawn there
    const axis = group.axes.find((a) => Math.abs(Math.cos((degrees(a.dir, v.site.p) * Math.PI) / 180)) > 1 - 1e-7)?.symbol;
    assert.ok(!axis || s.question.includes(axis.startsWith('-') ? `<span class="ov">${axis.slice(1)}</span>-Achse` : `${axis}-zähligen`), param);
    assert.ok(axis || !/Achse|achse/.test(s.question), param);
  }
  const questions = g.params().map((p) => g.make(p)[0].question);
  assert.equal(new Set(questions).size, questions.length);
  assert.ok(questions.length > 50, String(questions.length));
});

test('number of faces: every task agrees with what the app shows', () => {
  const g = FACE_COUNT as Generated;
  for (const param of g.params()) {
    const { hash, form, group } = formTask(param);
    const v = see(hash);
    const [s] = g.make(param);
    assert.equal(v.crystal?.faces.length, form.faces, param);
    assert.equal(v.poles.length, form.faces, param);
    assert.ok(v.crystal && !v.crystal.example && v.crystal.kind.type === form.type, param);
    assert.equal(right(s), String(form.faces), param);
    assert.ok((s.guess?.length ?? 0) >= 2, param);
    assert.equal(form.faces * placeOf(form.faceSymmetry).order, group.order, param);
  }
  const questions = g.params().map((p) => g.make(p)[0].question);
  assert.equal(new Set(questions).size, questions.length);
});

test('experiments in English: the same structure, no German text', () => {
  const script = `
    const { EXPERIMENTS } = await import('./src/experiments.ts');
    const steps = (x) => 'params' in x ? x.params().flatMap((p) => x.make(p)) : x.steps;
    console.log(JSON.stringify(EXPERIMENTS.map((x) => ({ id: x.id, title: x.title, steps: steps(x) }))));`;
  const english = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', script], { cwd: new URL('..', import.meta.url), encoding: 'utf8', maxBuffer: 1 << 26 })) as { id: string, title: string, steps: Step[] }[];
  const shape = (s: Step) => [s.guess?.length, s.correct, s.action?.hash, s.notes, !!s.observation, !!s.explanation];
  const german = /[äöüß]|\b(der|die|das|und|nicht|eine?|ist|sind|Fläche|Achse)\b/;
  EXPERIMENTS.forEach((x, i) => {
    const e = english[i], steps = generated(x) ? x.params().flatMap((p) => x.make(p)) : x.steps;
    assert.equal(e.id, x.id);
    assert.deepEqual(JSON.parse(JSON.stringify(e.steps.map(shape))), JSON.parse(JSON.stringify(steps.map(shape))), x.id);
    for (const text of [e.title, ...e.steps.flatMap((s) => [s.question, ...(s.guess ?? []), s.action?.text ?? '', s.observation ?? '', s.explanation ?? ''])]) {
      assert.ok(!german.test(plain(text)), `${x.id}: ${text}`);
    }
  });
});
