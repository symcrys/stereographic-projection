// Experiments (src/experiments.ts, src/experiments-generated.ts): data complete, every address passes the check of the
// app, each in its unit, and what the observations say agrees with the calculation of the app.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { checkWalkthroughs, generated } from '@symcrys/app-kit/js/walkthrough.js';
import { crystalForms, faceOrbit, GROUP_IDS, latticeOf, pointGroup, settingsOf } from '../src/core.ts';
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

test('experiments: where a step switches between start and result, the two differ in the app', () => {
  let steps = 0;
  for (const x of EXPERIMENTS) {
    if (generated(x)) continue;
    for (const s of x.steps) {
      if (s.start === undefined) continue;
      assert.ok(s.compare, `${x.id}: a start without the names of the switch`);
      assert.notEqual(hashOf(stateOf(s.start)), hashOf(stateOf(s.action?.hash as string)), `${x.id}: ${s.start}`);
      steps += 1;
    }
  }
  assert.equal(steps, 23);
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

/** Text with overbars as minus signs and without other markup, so that symbols and indices can be compared. */
const signed = (text: string | undefined) => plain((text ?? '').replace(/<span class="ov">([^<]*)<\/span>/g, '-$1'));
const yes = (is: boolean) => (is ? 'ja' : 'nein');
const comma = (x: number, digits = 1) => x.toFixed(digits).replace('.', ',');
const poleCount = (id: string, i: number) => after(id, i).poles.length;
const faceIndices = (id: string, i: number) => (after(id, i).crystal?.faces ?? []).map((f) => f.hkl.join()).sort();
const samePoles = (a: ReturnType<typeof see>, b: ReturnType<typeof see>) => a.poles.length === b.poles.length && a.poles.every((p) => b.poles.some((q) => degrees(p.p, q.p) < 1e-4));
const zoneFaces = (i: number) => (after('zone-axis', i).zones?.zone?.faces ?? []).map((f) => f.join());
const where = (v: ReturnType<typeof see>) => (up(v) && down(v) ? 'oben und unten' : up(v) ? 'nur in der oberen Halbkugel' : 'auf dem Grundkreis');
const kindOf = (id: string, i: number) => { const c = after(id, i).crystal; assert.ok(c && !c.example, id); return c.kind; };
const tiltOfC = () => Math.min(...after('axis-and-normal', 0).poles.map((p) => degrees(p.p, C)));
const edges = (i: number) => degrees(after('axial-ratio', i).poles.find((p) => p.p[2] > 0)?.p as Vec3, C);

/** The right answer of every step with a guess, calculated by the app. A step missing here fails the test. */
const ANSWERS: Record<string, () => string> = {
  'axial-ratio 1': () => yes(faceIndices('axial-ratio', 0).join(';') !== faceIndices('axial-ratio', 1).join(';')),
  'rho-45 0': () => `${Math.round(100 * Math.tan((degrees(after('rho-45', 0).poles[0].p, C) * Math.PI) / 360))} % des Radius`,
  'normal-angle 0': () => `${comma(after('normal-angle', 0).zones?.angle as number)}°`,
  'rotoinversion 0': () => String(poleCount('rotoinversion', 0)),
  'rotoinversion 1': () => String(poleCount('rotoinversion', 1)),
  'order-432 0': () => String(after('order-432', 0).group.order),
  'subgroup 0': () => yes(after('subgroup', 0).group.axes.filter((a) => Math.abs(a.dir[2]) < 1e-9).length >= pointGroup('321').axes.filter((a) => Math.abs(a.dir[2]) < 1e-9).length),
  'metric 0': () => (after('metric', 0).group.system === 'cubic' ? 'ja' : 'nein, er bleibt tetragonal'),
  'above-below-222 0': () => ['alle oben', '', 'einer oben, zwei unten', 'alle unten'][down(after('above-below-222', 0))],
  'inversion-2m 0': () => String(after('inversion-2m', 0).group.order),
  'mirrors-of-3bar 0': () => yes(after('mirrors-of-3bar', 0).group.mirrors.length > 0),
  'mirrors-of-3bar 1': () => String(poleCount('mirrors-of-3bar', 1)),
  'symbol-432 0': () => {
    const threefold = after('symbol-432', 0).group.axes.filter((a) => a.symbol === '3');
    const diagonal = threefold.every((a) => Math.abs(Math.abs(a.dir[0]) - Math.abs(a.dir[1])) < 1e-9 && Math.abs(Math.abs(a.dir[0]) - Math.abs(a.dir[2])) < 1e-9);
    return threefold.length === 4 && diagonal ? 'vier 3-zählige Achsen entlang der Raumdiagonalen' : '';
  },
  ...Object.fromEntries([0, 1, 2].map((i) => [`chiral ${i}`, () => {
    const all = after('chiral', i).poles, same = all.filter((p) => p.proper).length;
    return same === all.length ? `alle ${same}` : String(same);
  }])),
  'laue 0': () => pointGroup('-4').laue,
  ...Object.fromEntries([0, 1, 2].map((i) => [`prism-pyramid ${i}`, () => where(after('prism-pyramid', i))])),
  'face-symmetry 1': () => yes(kindOf('face-symmetry', 0).faceSymmetry === kindOf('face-symmetry', 1).faceSymmetry),
  'cube-along-111 0': () => {
    // the view holds the group turned with the cube: the axis in the centre is the one along the projection direction
    const centre = after('cube-along-111', 0).group.axes.find((a) => Math.abs(a.dir[2]) > 1 - 1e-9);
    return (centre?.symbol ?? '').replace('-', '');
  },
  'zone-axis 0': () => {
    const at = zoneFaces(0).map((f) => f.split(',').map(Number)); // cubic: the indices are the components of the normal
    return at.length && at.every((n) => n[2] === 0) ? 'die Flächen parallel zu [001]' : '';
  },
  'zone-axis 1': () => yes(['0,0,1', '1,1,0', '1,1,1'].every((f) => zoneFaces(1).includes(f))),
  'axis-and-normal 0': () => (tiltOfC() < 0.1 ? 'ja' : 'nein, daneben'),
  'face-distance 1': () => yes(!samePoles(after('face-distance', 0), after('face-distance', 1))),
  'face-distance 2': () => (poleCount('face-distance', 1) - poleCount('face-distance', 2) === 8 ? 'Acht Pole verschwinden' : 'Das Stereogramm bleibt gleich'),
  'quartz 0': () => yes(after('quartz', 0).group.system === 'hexagonal'),
  'four-indices 0': () => {
    const v = after('four-indices', 0);
    return `(${v.written((v.crystal?.faces ?? []).find((f) => f.hkl.join() === '1,1,0')?.hkl as Vec3).join('')})`;
  },
  ...Object.fromEntries([0, 1, 2].map((i) => [`pole-position ${i}`, () => String(poleCount('pole-position', i))])),
  ...Object.fromEntries([0, 1].map((i) => [`face-count ${i}`, () => String(kindOf('face-count', i).faces)])),
  'eigensymmetry 0': () => kindOf('eigensymmetry', 0).eigensymmetry,
  'stretching 0': () => (after('stretching', 0).group.symbol === '4/mmm' && !after('stretching', 0).distortion ? 'nein, nur die Lage der Pole' : 'ja, sie wird orthorhombisch'),
  'stretching 1': () => `es bleibt ${after('stretching', 1).distortion?.symbol}`,
  'stretching 2': () => after('stretching', 2).distortion?.symbol ?? '',
  'batio3 0': () => { const { symbol } = after('batio3', 0).distortion ?? {}; return symbol === '4mm' ? 'ja, es bleibt 4mm' : `nein, es bleibt ${symbol}`; },
};

test('experiments: every right answer is the one the app calculates', () => {
  const steps = EXPERIMENTS.flatMap((x) => (generated(x) ? [] : x.steps.flatMap((s, i) => (s.guess ? [{ key: `${x.id} ${i}`, s }] : []))));
  assert.deepEqual(steps.map(({ key }) => key).sort(), Object.keys(ANSWERS).sort());
  for (const { key, s } of steps) assert.equal(signed(right(s)), ANSWERS[key](), key);
});

/** What is counted or measured in the observations, calculated by the app; the texts are searched for such numbers. */
const MEASURED: Record<string, () => string[]> = {
  'axial-ratio 0': () => [comma(edges(0))],
  'axial-ratio 1': () => [comma(edges(1))],
  'rho-45 0': () => [ANSWERS['rho-45 0']().split(' ')[0]],
  'normal-angle 0': () => [comma(after('normal-angle', 0).zones?.angle as number)],
  ...Object.fromEntries(['rotoinversion 0', 'rotoinversion 1', 'order-432 0', 'above-below-222 0', 'inversion-2m 0', 'mirrors-of-3bar 1', 'pole-position 0', 'pole-position 1', 'face-count 0', 'face-count 1']
    .map((key) => { const [id, i] = key.split(' '); return [key, () => [String(poleCount(id, Number(i)))]]; })),
  'chiral 0': () => [String(poleCount('chiral', 0))],
  'chiral 1': () => [String(poleCount('chiral', 1))],
  'chiral 2': () => [String(after('chiral', 2).poles.filter((p) => p.proper).length)],
  'zone-axis 0': () => [String(zoneFaces(0).length)],
  'axis-and-normal 0': () => [comma(tiltOfC())],
  'pole-position 2': () => [String(after('pole-position', 2).group.order)],
};

test('experiments: the numbers in the observations are those of the app', () => {
  for (const x of EXPERIMENTS) {
    if (generated(x)) continue;
    x.steps.forEach((s, i) => {
      const found = plain(s.observation).match(/\d+(?:,\d+)?(?= ?(?:°|%|Pole|Flächen|Operationen))/g) ?? [];
      assert.deepEqual(found, MEASURED[`${x.id} ${i}`]?.() ?? [], `${x.id} ${i}`);
    });
  }
  // six poles of quartz in azimuths 60° apart, as the question says
  const around = after('quartz', 0).poles.filter((p) => p.p[2] > 1e-6).map((p) => (Math.atan2(p.p[1], p.p[0]) * 180) / Math.PI).sort((a, b) => a - b);
  around.forEach((az, i) => near((around[(i + 1) % 6] - az + 360) % 360, 60, 1e-4));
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
    // where another setting has another number for the same indices, the question names the setting
    const id = param.split(':')[0];
    for (const other of settingsOf(group.symbol)) {
      const there = crystalForms(other).find((f) => faceOrbit(other, form.hkl).some((g2) => f.face === g2.join()));
      if (other === id || group.symbol === id || there?.faces === form.faces) continue;
      const q = signed(s.question);
      assert.ok(q.includes(group.system === 'monoclinic' ? `eindeutige Achse ${id.slice(-1)}` : `Aufstellung ${id}`), `${param}: ${q}`);
    }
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
    // the same numbers and symbols in both languages, in the same order or not
    const numbers = (step: Step) => [step.question, ...(step.guess ?? []), step.action?.text, step.observation, step.explanation].map((text) => (signed(text).replace(/(\d),(\d)/g, '$1.$2').replace(/\b(two|three|four|six|sechs)(?=fold|zählig)/g, (_, n: string) => String({ two: 2, three: 3, four: 4, six: 6, sechs: 6 }[n])).match(/-?\d+(?:\.\d+)?/g) ?? []).sort().join(' '));
    e.steps.forEach((step, j) => assert.deepEqual(numbers(step), numbers(steps[j]), `${x.id}, step ${j + 1}`));
    for (const text of [e.title, ...e.steps.flatMap((s) => [s.question, ...(s.guess ?? []), s.action?.text ?? '', s.observation ?? '', s.explanation ?? ''])]) {
      assert.ok(!german.test(plain(text)), `${x.id}: ${text}`);
    }
  });
});
