// Link address and storage: every field makes the round trip, invalid values keep the default.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkState, DEFAULT_STATE, hashOf, rhoOf, stateOfHash, thetaOf } from '../src/state.ts';
import { GROUP_IDS } from '../src/core.ts';

import type { AppState } from '../src/state.ts';

const OTHER: AppState = {
  group: '-4m2', theta: 123.5, az: 210.25, elements: false, object: false, poles: false, hands: true,
  dirColors: false, axes: true, wulff: true, wulffRot: 45, snap: false, sphere: false, globe: false, plane: false, rays: false,
  hidden: [0, 2], view: 2,
};

test('every field differs from the default in the sample state, so that the round trips below cover it', () => {
  for (const k of Object.keys(DEFAULT_STATE) as (keyof AppState)[]) assert.notEqual(OTHER[k], DEFAULT_STATE[k], k);
});

test('link: round trip of every field and every group', () => {
  assert.deepEqual(stateOfHash(hashOf(OTHER)), OTHER);
  for (const group of GROUP_IDS) assert.equal(stateOfHash(hashOf({ ...DEFAULT_STATE, group }))?.group, group);
});

test('link: the start state names only mode and group', () => {
  assert.equal(hashOf({ ...DEFAULT_STATE }), '#m=group&g=mm2');
});

test('link: lower hemisphere with negative ρ, the south pole as −0', () => {
  assert.equal(rhoOf(123.5), -56.5);
  assert.equal(thetaOf(-56.5), 123.5);
  for (const theta of [0, 90, 90.5, 179.5, 180]) {
    assert.equal(stateOfHash(hashOf({ ...DEFAULT_STATE, theta }))?.theta, theta, String(theta));
  }
});

test('storage: round trip through JSON', () => {
  assert.deepEqual(checkState(JSON.parse(JSON.stringify(OTHER))), OTHER);
});

test('invalid input keeps the default', () => {
  assert.deepEqual(checkState(null), DEFAULT_STATE);
  assert.deepEqual(checkState({ group: 'x', theta: 181, az: -1, wulffRot: 'a', hands: 1, hidden: [7], view: 4 }), DEFAULT_STATE);
  assert.equal(stateOfHash(''), null);
  assert.equal(stateOfHash('#m=unknown&g=mmm'), null);
  assert.deepEqual(stateOfHash('#m=group&g=%3Cb%3E&rho=&az=abc&axes=yes'), DEFAULT_STATE);
});
