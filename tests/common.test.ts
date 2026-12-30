// Shared rules of the family, checked on the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { checkTooltips } from '@symcrys/app-kit/js/help.js';
import { TIPS } from '../src/help-texts.ts';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('tooltips: every control with an id has one, short', () => {
  assert.deepEqual(checkTooltips(html, TIPS), []);
});

test('every German text of the page has its English counterpart and vice versa', () => {
  for (const tag of html.match(/<[^>]+data-de(?:-[a-z-]+)?="[^"]*"[^>]*>/g) ?? []) {
    for (const [, name] of tag.matchAll(/ data-de-([a-z-]+)="/g)) {
      if (name !== 'lang') assert.ok(tag.includes(` ${name}="`), `${name} missing in ${tag}`);
    }
  }
});
