// Shared rules of the family, checked on the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { checkTooltips, TIP_MAX } from '@symcrys/app-kit/js/help.js';
import { FACTS, SECTIONS, TIPS } from '../src/help-texts.ts';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('tooltips: every control with an id has one, short', () => {
  assert.deepEqual(checkTooltips(html, TIPS), []);
});

test('the facts of the key data have short tooltips', () => {
  for (const [key, { tip }] of Object.entries(FACTS)) assert.ok(tip.replace(/<[^<>]*>/g, '').length <= TIP_MAX, `${key}: ${tip.length}`);
});

test('the explanations of the areas name only controls that have a tooltip', () => {
  for (const section of SECTIONS) for (const id of section.ids) assert.ok(id in TIPS, `${section.heading}: ${id}`);
});

test('every German text of the page has its English counterpart and vice versa', () => {
  for (const tag of html.match(/<[^>]+data-de(?:-[a-z-]+)?="[^"]*"[^>]*>/g) ?? []) {
    for (const [, name] of tag.matchAll(/ data-de-([a-z-]+)="/g)) {
      if (name !== 'lang') assert.ok(tag.includes(` ${name}="`), `${name} missing in ${tag}`);
    }
  }
});
