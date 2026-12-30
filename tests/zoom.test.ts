// The arithmetic of the zoom of the stereogram: range, view inside the drawing, the point that stays in place.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { framed, keptAt, viewBoxOf, WHOLE, ZOOM_RANGE } from '../src/zoom.ts';

test('the whole drawing is the start view', () => {
  assert.equal(viewBoxOf(WHOLE), '0 0 520 520');
});

test('the zoom stays in its range and the view inside the drawing', () => {
  assert.deepEqual(framed(0.2, [0, 0]), WHOLE);
  assert.equal(framed(100, [260, 260]).zoom, ZOOM_RANGE[1]);
  assert.equal(viewBoxOf(framed(2, [0, 520])), '0 260 260 260');
});

test('a point of the drawing keeps its place on the screen', () => {
  // the point lies 130 units (at zoom 1) right of the middle: at zoom 2 the centre is 65 drawing units left of it
  const { zoom, centre } = keptAt([330, 260], [130, 0], 2);
  assert.equal(zoom, 2);
  assert.deepEqual(centre, [265, 260]);
  assert.equal((330 - centre[0]) * zoom, 130);
});
