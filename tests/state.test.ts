// Link address and storage: every field makes the round trip, invalid values keep the default.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkState, DEFAULT_STATE, followLink, hashOf, rhoOf, stateOfHash, thetaOf } from '../src/state.ts';
import { crystalForms, GROUP_IDS, latticeDefaults } from '../src/core.ts';
import { stateParams } from '../src/scene.ts';

import type { AppState } from '../src/state.ts';

const OTHER: AppState = {
  learn: true, lastUnit: 0, unit: 0, mode: 'forms', group: '-4m2', form: '1,0,1', projection: 'a', indices: false, theta: 123.5, az: 210.25, elements: false, object: false, poles: false, hands: true,
  dirColors: false, axes: true, wulff: true, wulffRot: 45, snap: false, faceUnit: true, faceNormals: false, facePattern: true, fourIndices: true, sphere: false, globe: false, plane: false, rays: false, bare: true, mark: '1,1,0',
  hidden: [0, 2], view: 2,
  lattices: { tetragonal: { ca: 2.25 } }, size: 1.1, distance: 1.75, openForm: false,
  example: '', factors: [], exampleLattice: {},
  distort: '100', factor: 1.35, freeLattice: {},
  tool: 'angle', picked: ['1,0,1', '-1,0,1'], zone: '-1,-1,1', zonesByAxis: ['-1,-1,1'], hiddenZones: ['0,1,0'], measured: ['-1,0,1'], atFace: '-1,0,1', allIndices: true, zoneSphere: true, zoneElements: true, zoneNormals: true, zoneEdges: true,
};
/** All parameters free: then the factor is that of no stretching, and the link names the free lattice. */
const FREE: AppState = { ...OTHER, distort: 'free', factor: 1, freeLattice: { ba: 1.2, ca: 2.5, alpha: 85, beta: 95, gamma: 100 }, lattices: {} };
/** The fields of an example crystal, which has its own point group: the form is then the general one of that group. */
const EXAMPLE: AppState = {
  ...OTHER, group: '2/mb', form: '1,1,1', lattices: {}, mark: '0,1,0', example: 'gypsum', factors: [1.2, 1, 0.8], exampleLattice: { beta: 120 }, distort: '', factor: 1,
  picked: ['0,1,0', '0,-1,0'], zone: '0,0,1', zonesByAxis: ['0,0,1'], hiddenZones: [], measured: ['0,1,0'], atFace: '0,1,0',
};

test('every field differs from the default in the sample state, so that the round trips below cover it', () => {
  for (const k of Object.keys(DEFAULT_STATE) as (keyof AppState)[]) {
    // lastUnit is not in the link: it has its own test
    const sample = k === 'lastUnit' ? { ...OTHER, lastUnit: 7 }
      // a unit and the start page of “Learn” exclude each other
      : k === 'unit' ? { ...OTHER, learn: false, unit: 3 } : ['example', 'factors', 'exampleLattice'].includes(k) ? EXAMPLE : k === 'freeLattice' ? FREE : OTHER;
    assert.notDeepEqual(sample[k], DEFAULT_STATE[k], k);
  }
});

test('link and storage: a unit', () => {
  const unit: AppState = { ...OTHER, learn: false, unit: 13 };
  assert.deepEqual(stateOfHash(hashOf(unit)), unit);
  assert.deepEqual(checkState(JSON.parse(JSON.stringify(unit))), unit);
  // with a unit the area is “Learn”: the start page is not asked for as well
  assert.equal(checkState({ unit: 3, learn: true }).learn, false);
  for (const bad of [-1, 23, 1.5, '3', null]) assert.equal(checkState({ unit: bad }).unit, 0, String(bad));
  assert.equal(stateOfHash('#m=group&g=mm2&unit=99')?.unit, 0);
  // “#unit=5” alone names the unit and no state; a link with a state and without unit leaves the unit
  const before = checkState({ group: 'm-3m', learn: true, lastUnit: 2 });
  assert.deepEqual(followLink(before, '#unit=5'), { ...before, learn: false, unit: 5 });
  assert.equal(followLink(before, '#unit=23'), null);
  assert.equal(followLink(checkState({ unit: 5 }), '#m=group&g=mm2')?.unit, 0);
  assert.equal(followLink(checkState({ unit: 5 }), '#learn=1')?.unit, 0);
});

test('link and storage: round trip of an example crystal', () => {
  assert.deepEqual(stateOfHash(hashOf(EXAMPLE)), EXAMPLE);
  assert.deepEqual(checkState(JSON.parse(JSON.stringify(EXAMPLE))), EXAMPLE);
  assert.equal(new URLSearchParams(hashOf({ ...DEFAULT_STATE, mode: 'forms', group: 'm-3m', example: 'galena' }).slice(1)).toString(), new URLSearchParams({ m: 'forms', g: 'm-3m', ex: 'galena' }).toString());
  // the example brings its point group; with another one it is dropped
  assert.equal(stateOfHash('#m=forms&ex=quartz-left')?.group, '321');
  assert.equal(stateOfHash('#m=forms&g=mmm&ex=galena')?.example, '');
  assert.equal(stateOfHash('#m=forms&ex=nothing&g=mm2')?.example, '');
  // factors out of range count as 1, and factors that are all 1 as none
  assert.deepEqual(stateOfHash('#m=forms&ex=galena&dist=9,1.5')?.factors, [1, 1.5, 1]);
  assert.deepEqual(stateOfHash('#m=forms&ex=galena&dist=1,x,')?.factors, []);
});

test('link: round trip of every field and every group', () => {
  assert.deepEqual(stateOfHash(hashOf(OTHER)), OTHER);
  for (const group of GROUP_IDS) assert.equal(stateOfHash(hashOf({ ...DEFAULT_STATE, group }))?.group, group);
});

test('link and storage: the mode of the zones', () => {
  const zones: AppState = { ...OTHER, mode: 'zones', tool: 'zone', distort: '', factor: 1 };
  assert.deepEqual(stateOfHash(hashOf(zones)), zones);
  assert.deepEqual(checkState(JSON.parse(JSON.stringify(zones))), zones);
  const start = stateOfHash('#m=zones&ex=galena&tool=angle&sel=0,0,1;1,1,1');
  assert.equal(start?.mode, 'zones');
  assert.deepEqual(start?.picked, ['0,0,1', '1,1,1']);
  // a face that the crystal does not have, twice the same and a third one are dropped
  assert.deepEqual(stateOfHash('#m=zones&ex=galena&sel=3,2,1;0,0,1;0,0,1;1,0,0;0,1,0')?.picked, ['0,0,1', '1,0,0', '0,1,0']);
  assert.deepEqual(stateOfHash('#m=zones&ex=galena&faces=1,1,1;x;0,1,1;3,2,1')?.measured, ['1,1,1', '0,1,1']);
  assert.equal(stateOfHash('#m=zones&ex=galena&tool=other')?.tool, 'zone');
  // a link that names its zone by `zone` alone picks it by its axis, one whose faces fix it does not
  assert.deepEqual(stateOfHash('#m=zones&ex=galena&zone=0,0,1')?.zonesByAxis, ['0,0,1']);
  assert.deepEqual(stateOfHash('#m=zones&ex=galena&sel=1,0,0;0,1,0&zone=0,0,1')?.zonesByAxis, []);
  assert.deepEqual(stateOfHash('#m=zones&ex=galena&zones=0,0,2;x;0,0,1;1,0,0')?.zonesByAxis, ['0,0,1', '1,0,0']);
  // an axis that is no zone of this crystal is not kept
  assert.deepEqual(stateOfHash('#m=zones&ex=galena&zone=7,5,3&zones=7,5,3;0,0,1')?.zonesByAxis, ['0,0,1']);
  assert.equal(stateOfHash('#m=zones&ex=galena&zone=7,5,3')?.zone, '');
  // the mark of a measurement is one of the faces measured
  assert.equal(stateOfHash('#m=zones&ex=galena&faces=1,1,1;0,1,1&at=1,1,1')?.atFace, '1,1,1');
  assert.equal(stateOfHash('#m=zones&ex=galena&faces=0,1,1&at=1,1,1')?.atFace, '');
  // the axis of a zone without a common factor and in one of its two directions
  assert.equal(stateOfHash('#m=zones&ex=galena&zone=2,-2,0')?.zone, '-1,1,0');
  assert.equal(stateOfHash('#m=zones&ex=galena&zone=0,0,-1')?.zone, '0,0,1');
  for (const bad of ['0,0,0', '1,1', '1,1,1,1', 'a,b,c']) assert.equal(stateOfHash(`#m=zones&ex=galena&zone=${bad}`)?.zone, '', bad);
  assert.equal(new URLSearchParams(hashOf({ ...DEFAULT_STATE, mode: 'zones', group: 'm-3m', example: 'galena', picked: ['0,0,1', '1,1,1'] }).slice(1)).get('sel'), '0,0,1;1,1,1');
  const several = ['0,0,1', '1,0,0', '0,1,0', '1,1,1'];
  assert.deepEqual(stateOfHash(hashOf({ ...DEFAULT_STATE, mode: 'zones', group: 'm-3m', example: 'galena', picked: several }))?.picked, several);
});

test('link and storage: a distorted form', () => {
  assert.deepEqual(stateOfHash(hashOf(FREE)), FREE);
  assert.deepEqual(checkState(JSON.parse(JSON.stringify(FREE))), FREE);
  // a free lattice that is symmetric only to many digits keeps them
  const rhombohedral = checkState({ mode: 'forms', group: 'm-3m', distort: 'free', freeLattice: { alpha: 79.222715038, beta: 79.222715038, gamma: 79.222715038 } });
  assert.deepEqual(stateOfHash(hashOf(rhombohedral)), rhombohedral);
  // angles that are those of the start state are left out of the link and still count
  for (const group of ['m-3m', 'mmm', '2/mb', '6/mmm'] as const) {
    const oblique = checkState({ mode: 'forms', group, distort: 'free', freeLattice: { ...latticeDefaults(group), alpha: 50, gamma: 50 } });
    assert.deepEqual(stateParams(stateOfHash(hashOf(oblique))!, group), stateParams(oblique, group), group);
  }
  // angles of a hand-made link that give no cell with those of the start state are dropped
  assert.deepEqual(stateOfHash('#m=forms&g=m-3m&distort=free&alpha=150&beta=60')?.freeLattice, {});
  // a direction only of its system, a factor only in its range, nothing on an example
  assert.equal(stateOfHash('#m=forms&g=mmm&distort=111')?.distort, '');
  assert.equal(stateOfHash('#m=forms&g=m-3m&distort=111&factor=9')?.factor, 1);
  assert.equal(stateOfHash('#m=forms&g=m-3m&factor=1.5')?.factor, 1);
  assert.equal(stateOfHash('#m=forms&ex=galena&distort=111&factor=1.5')?.distort, '');
});

test('link: every form of the positions table is named by its link', () => {
  for (const group of GROUP_IDS) {
    for (const { face } of crystalForms(group)) {
      assert.equal(stateOfHash(hashOf({ ...DEFAULT_STATE, mode: 'forms', group, form: face }))?.form, face, `${group} ${face}`);
    }
  }
});

test('link: only a projection direction of the system', () => {
  assert.equal(stateOfHash('#m=forms&g=m-3m&proj=111')?.projection, '111');
  assert.equal(stateOfHash('#m=forms&g=mmm&proj=b')?.projection, 'b');
  assert.equal(stateOfHash('#m=forms&g=mmm&proj=111')?.projection, '');
  assert.equal(stateOfHash('#m=forms&g=m-3m&proj=a')?.projection, '');
});

test('link: only a direction of the group can be marked', () => {
  assert.equal(stateOfHash('#m=group&g=4%2Fmmm&mark=1,1,0')?.mark, '1,1,0');
  assert.equal(stateOfHash('#m=group&g=4&mark=1,1,0')?.mark, '');
  assert.equal(stateOfHash('#m=group&g=4%2Fmmm&mark=nothing')?.mark, '');
});

test('link: the start state names only mode and group', () => {
  assert.equal(hashOf({ ...DEFAULT_STATE }), '#m=group&g=mm2');
});

test('link: a crystal form is named by the indices of one face', () => {
  const state = checkState({ mode: 'forms', group: '4/mmm', form: '1,0,1' });
  assert.equal(new URLSearchParams(hashOf(state).slice(1)).toString(), new URLSearchParams({ m: 'forms', g: '4/mmm', f: '1,0,1' }).toString());
  assert.equal(stateOfHash('#m=forms&g=4%2Fmmm&f=1,0,1')?.form, '1,0,1');
});

test('a form that the group does not have becomes its general form', () => {
  assert.equal(stateOfHash('#m=forms&g=4%2Fmmm&f=9,9,9')?.form, '2,1,1');
  assert.equal(checkState({ group: 'm-3m', form: '1,0,1' }).form, '3,2,1');
});

test('link: lower hemisphere with negative ρ, the south pole as −0', () => {
  assert.equal(rhoOf(123.5), -56.5);
  assert.equal(thetaOf(-56.5), 123.5);
  for (const theta of [0, 90, 90.5, 179.5, 180]) {
    assert.equal(stateOfHash(hashOf({ ...DEFAULT_STATE, theta }))?.theta, theta, String(theta));
  }
});

test('link: the free lattice parameters of the group under their names, only where they differ', () => {
  const link = (group: AppState['group'], lattices: AppState['lattices']) => new URLSearchParams(hashOf(checkState({ mode: 'forms', group, lattices })).slice(1));
  const own = { ba: 0.5, ca: 2, alpha: 70, beta: 80, gamma: 100 };
  const q = link('-1', { triclinic: own });
  for (const [k, v] of Object.entries(own)) assert.equal(q.get(k), String(v), k);
  assert.deepEqual(stateOfHash(`#${q}`)?.lattices, { triclinic: own });
  // monoclinic: the oblique angle is β with unique axis b and γ with unique axis c
  assert.equal(link('2b', { monoclinic: { beta: 120, gamma: 130 } }).get('beta'), '120');
  assert.equal(link('2b', { monoclinic: { beta: 120, gamma: 130 } }).get('gamma'), null);
  assert.equal(link('2c', { monoclinic: { beta: 120, gamma: 130 } }).get('gamma'), '130');
  // fixed by the crystal system or at its start value: not written
  for (const k of ['ba', 'ca', 'beta']) assert.equal(link('m-3m', { cubic: { ba: 2, ca: 2, beta: 100 } }).get(k), null, k);
  assert.equal(link('4', { tetragonal: { ca: 1.3 } }).get('ca'), null);
});

test('storage: triclinic angles that give no cell are dropped, the ratios stay', () => {
  const lattices = { triclinic: { ba: 2, alpha: 150, beta: 150, gamma: 150 } };
  assert.deepEqual(checkState({ lattices }).lattices, { triclinic: { ba: 2 } });
});

test('storage: the lattices of several crystal systems are kept', () => {
  const lattices = { tetragonal: { ca: 2 }, orthorhombic: { ba: 0.5 } };
  assert.deepEqual(checkState(JSON.parse(JSON.stringify({ lattices }))).lattices, lattices);
  assert.deepEqual(checkState({ lattices: { tetragonal: { ca: 100 }, nothing: { ca: 2 }, cubic: 5 } }).lattices, {});
  assert.equal(checkState({ size: 2 }).size, DEFAULT_STATE.size);
  assert.equal(checkState({ distance: 0 }).distance, DEFAULT_STATE.distance);
});

test('storage: round trip through JSON', () => {
  assert.deepEqual(checkState(JSON.parse(JSON.stringify(OTHER))), OTHER);
});

test('invalid input keeps the default', () => {
  assert.deepEqual(checkState(null), DEFAULT_STATE);
  assert.deepEqual(checkState({ mode: 'x', form: 3, indices: 'no', group: 'x', theta: 181, az: -1, wulffRot: 'a', hands: 1, hidden: [7], view: 4 }), DEFAULT_STATE);
  assert.equal(stateOfHash(''), null);
  assert.equal(stateOfHash('#m=unknown&g=mmm'), null);
  assert.deepEqual(stateOfHash('#m=group&g=%3Cb%3E&rho=&az=abc&axes=yes'), DEFAULT_STATE);
  // the view along a zone axis belongs to the mode of the zones
  assert.equal(checkState({ mode: 'zones', view: 4 }).view, 4);
  assert.equal(checkState({ mode: 'forms', view: 4 }).view, 0);
});

test('“Learn”: the unit opened last is kept in storage only, “#learn=1” alone names the area and no state', () => {
  const stored: AppState = { ...OTHER, learn: false, lastUnit: 7 };
  assert.deepEqual(checkState(JSON.parse(JSON.stringify(stored))), stored);
  for (const bad of [-1, 23, 1.5, '7']) assert.equal(checkState({ ...stored, lastUnit: bad }).lastUnit, 0);
  assert.equal(new URLSearchParams(hashOf(stored).slice(1)).has('lastUnit'), false);
  assert.deepEqual(followLink(stored, '#learn=1'), { ...stored, learn: true });
  assert.deepEqual(followLink(stored, '#m=group&g=mmm'), { ...DEFAULT_STATE, group: 'mmm', form: checkState({ group: 'mmm' }).form, lastUnit: 7 });
  for (const other of ['', '#schnitt', '#learn=0']) assert.equal(followLink(stored, other), null);
});
