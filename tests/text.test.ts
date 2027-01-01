import { test } from 'node:test';
import assert from 'node:assert/strict';

import { hklHTML, hmHTML, schoenfliesHTML } from '../src/text.ts';

test('symbols: overbar, italic m, thin spaces, without breaking the markup', () => {
  assert.equal(hmHTML('-6 m 2'), '<span class="ov">6</span>&#8239;<i>m</i>&#8239;2');
  assert.equal(hmHTML('-1'), '<span class="ov">1</span>');
});

test('Schoenflies symbol with subscript', () => {
  assert.equal(schoenfliesHTML('D3h'), 'D<sub>3h</sub>');
});

test('indices: a bar over the whole number, two digits set apart', () => {
  assert.equal(hklHTML([1, -1, 0]), '1<span class="ov">1</span>0');
  assert.equal(hklHTML([7, -11, 1]), '7&#8239;<span class="ov">11</span>&#8239;1');
});
