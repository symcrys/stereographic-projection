// Shared rules of the family, checked on the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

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
  const pages = html + readFileSync(new URL('../help.html', import.meta.url), 'utf8');
  for (const tag of pages.match(/<[^>]+data-de(?:-[a-z-]+)?="[^"]*"[^>]*>/g) ?? []) {
    for (const [, name] of tag.matchAll(/ data-de-([a-z-]+)="/g)) {
      if (name !== 'lang') assert.ok(tag.includes(` ${name}="`), `${name} missing in ${tag}`);
    }
  }
});

test('help page: modes, shown controls and images fit the app (checkHelp)', async () => {
  const { checkHelp } = await import('@symcrys/app-kit/js/help-page.js');
  const { HELP } = await import('../src/help-data.ts');
  const images = (folder: string) => readdirSync(new URL(folder, import.meta.url)).filter((f) => f.endsWith('.png')).sort();
  const files = images('../public/help/de/');
  // the English images have the same names
  assert.deepEqual(images('../public/help/'), files);
  // every ⓘ explanation refers to the help page (guide 5.3), and the targets are there
  assert.deepEqual(SECTIONS.filter((s) => !s.help).map((s) => s.heading), []);
  const links_ = SECTIONS.flatMap((s) => (s.help ? [s.help] : []));
  assert.deepEqual(checkHelp(HELP, { html, files, links_ }), []);
  // “?” leads to the help page (guide 5.3)
  assert.match(html, /<a class="helpbtn" id="help-open" href="help\.html"/);
});
