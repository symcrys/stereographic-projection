// The notes in both languages: every link into the app is one the app understands, every figure can be drawn, and the
// two pages have the same structure.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkSectionLinks } from '@symcrys/app-kit/js/notes-core.js';
import { crystalForms, pointGroup } from '../src/core.ts';
import { figureView, type Figure } from '../src/figures.ts';
import { hashOf, stateOfHash } from '../src/state.ts';
import { drawStereogram, project } from '../src/stereogram.ts';

import type { Colors } from '../src/stereogram.ts';
import { cross, dot, mulVec, type Vec3 } from '../src/vectors.ts';

const read = (name: string) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
const PAGES = { en: read('notes.html'), de: read('notes.de.html') };
const COL: Colors = { paper: '#fff', ink: '#000', muted: '#555', net: '#999', accent: '#123', accent2: '#c00', upper: '#06c', dir: ['#1', '#2', '#3'], pick: '#ff0', forms: ['#a', '#b', '#c', '#d', '#e', '#f', '#g', '#h'] };

const unescape = (s: string) => s.replaceAll('&amp;', '&').replaceAll('&quot;', '"');
/** The figures of a page with the attributes that matter for the drawing. */
function figures(html: string): (Figure & { link: boolean })[] {
  return [...html.matchAll(/<figure\b[^>]*\bdata-app="[^>]*>/g)].map(([tag]) => {
    const get = (name: string) => { const m = new RegExp(` data-${name}="([^"]*)"`).exec(tag); return m ? unescape(m[1]) : undefined; };
    return { app: get('app')!, face: get('face'), zones: get('zones'), dirs: get('dirs'), closing: get('closing'), marks: get('marks'), unit: get('unit'), link: get('link') !== 'off' };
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

  test(`${lang}: a shaded asymmetric face unit has the size sphere / order and holds one pole of a general form`, () => {
    const units = figures(html).filter((f) => f.unit);
    assert.ok(units.length > 0);
    for (const figure of units) {
      const { state, view } = figureView(figure, COL);
      const { operations } = pointGroup(state.group);
      const areas = view.scene.areas!;
      const solidAngle = ([a, b, c]: Vec3[]) => 2 * Math.atan2(Math.abs(dot(a, cross(b, c))), 1 + dot(a, b) + dot(b, c) + dot(c, a));
      const sum = areas.reduce((total, corners) => total + solidAngle(corners), 0);
      assert.ok(Math.abs(sum * operations.length - 4 * Math.PI) < 1e-9, `size in ${figure.app}`);
      // drawn: one tinted path for each part, through the projections of its corners
      const paths = [...drawStereogram(view.scene).matchAll(/<path d="M ([^"]*) Z" fill="#123" fill-opacity="0.2"/g)].map((m) => m[1].split(' L ').map((q) => q.split(',').map(Number)));
      assert.equal(paths.length, areas.length, `tinted parts of ${figure.app}`);
      areas.forEach((corners, i) => {
        for (const c of corners) {
          const q = project(c);
          assert.ok(paths[i].some(([x, y]) => Math.hypot(x - q.x, y - q.y) < 0.1), `corner drawn in ${figure.app}`);
        }
      });
      const inside = (p: Vec3, corners: Vec3[]) => {
        const turn = Math.sign(dot(corners[0], cross(corners[1], corners[2])));
        return corners.every((a, i) => turn * dot(p, cross(a, corners[(i + 1) % 3])) > 0);
      };
      for (const pole of [[0.3, 0.1, 0.9], [-0.2, 0.7, 0.4], [0.5, -0.9, -0.3]] as Vec3[]) {
        const images = operations.map((o) => mulVec(o, pole));
        assert.equal(images.filter((q) => areas.some((corners) => inside(q, corners))).length, 1, `poles in the unit of ${figure.app}`);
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
