// The notes in both languages: every link into the app is one the app understands, every figure can be drawn, and the
// two pages have the same structure.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkSectionLinks } from '@symcrys/app-kit/js/notes-core.js';
import { crystalForms } from '../src/core.ts';
import { figureView, type Figure } from '../src/figures.ts';
import { hashOf, stateOfHash } from '../src/state.ts';
import { drawStereogram } from '../src/stereogram.ts';

import type { Colors } from '../src/stereogram.ts';

const read = (name: string) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
const PAGES = { en: read('notes.html'), de: read('notes.de.html') };
const COL: Colors = { paper: '#fff', ink: '#000', muted: '#555', net: '#999', accent: '#123', accent2: '#c00', upper: '#06c', dir: ['#1', '#2', '#3'], pick: '#ff0', forms: ['#a', '#b', '#c', '#d', '#e', '#f', '#g', '#h'] };

const unescape = (s: string) => s.replaceAll('&amp;', '&').replaceAll('&quot;', '"');
/** The figures of a page with the attributes that matter for the drawing. */
function figures(html: string): (Figure & { link: boolean })[] {
  return [...html.matchAll(/<figure\b[^>]*\bdata-app="[^>]*>/g)].map(([tag]) => {
    const get = (name: string) => { const m = new RegExp(` data-${name}="([^"]*)"`).exec(tag); return m ? unescape(m[1]) : undefined; };
    return { app: get('app')!, face: get('face'), zones: get('zones'), dirs: get('dirs'), closing: get('closing'), marks: get('marks'), link: get('link') !== 'off' };
  });
}
/** Every link into the app: those of the figures that offer one, and those in the text. */
const links = (html: string) => [
  ...figures(html).filter((f) => f.link).map((f) => f.app),
  ...[...html.matchAll(/href="index\.html(#[^"]*)"/g)].map((m) => unescape(m[1])),
];

for (const [lang, html] of Object.entries(PAGES)) {
  test(`${lang}: the app takes every part of every link into it`, () => {
    for (const link of links(html)) {
      const state = stateOfHash(link);
      assert.ok(state, link);
      const taken = new URLSearchParams(hashOf(state).slice(1));
      for (const [key, value] of new URLSearchParams(link.slice(1))) assert.equal(taken.get(key), value, `${key} of ${link}`);
    }
  });

  test(`${lang}: every figure can be drawn, with its zones`, () => {
    for (const figure of figures(html)) {
      const { state, view, zones } = figureView(figure, COL);
      assert.ok(drawStereogram(view.scene).length > 500, figure.app);
      if (figure.face) {
        assert.equal(figure.link, false, `no link for a face the app does not offer: ${figure.app}`);
        assert.ok(view.crystal!.body.form.some((f) => f.hkl.join(',') === figure.face), `face ${figure.face} of ${state.group} is drawn`);
      } else if (state.mode !== 'group' && !state.example) {
        assert.ok(crystalForms(state.group).some((f) => f.face === state.form), `form ${state.form} of ${state.group}`);
      }
      if (figure.closing) assert.ok(view.scene.poles.length > view.crystal!.body.form.length, `closing poles of ${figure.app}`);
      // every zone drawn is a zone of the crystal: at least two of its face poles lie on the circle
      for (const z of zones) {
        const on = view.crystal!.body.form.filter((f) => Math.abs(f.normal.reduce((sum, x, k) => sum + x * z.axis[k], 0)) < 1e-6);
        assert.ok(on.length >= 2, `zone of ${figure.app}`);
      }
    }
  });

  test(`${lang}: references to sections point to sections that exist`, () => {
    const { findings, links_ } = checkSectionLinks(html);
    assert.deepEqual(findings, []);
    assert.ok(links_ > 0);
  });
}

test('both languages have the same anchors, figures and links', () => {
  const ids = (html: string) => [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids(PAGES.de), ids(PAGES.en));
  assert.deepEqual(figures(PAGES.de), figures(PAGES.en));
  assert.deepEqual(links(PAGES.de), links(PAGES.en));
  assert.ok(figures(PAGES.en).length > 100);
});
