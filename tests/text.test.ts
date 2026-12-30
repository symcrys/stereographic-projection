import { test } from 'node:test';
import assert from 'node:assert/strict';

import { hmHTML, schoenfliesHTML } from '../src/text.ts';

test('symbols: overbar, italic m, thin spaces, without breaking the markup', () => {
  assert.equal(hmHTML('-6 m 2'), '<span class="ov">6</span>&#8239;<i>m</i>&#8239;2');
  assert.equal(hmHTML('-1'), '<span class="ov">1</span>');
});

test('Schoenflies symbol with subscript', () => {
  assert.equal(schoenfliesHTML('D3h'), 'D<sub>3h</sub>');
});
