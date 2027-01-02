import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXPERIMENT_PARAM, helpHTML } from '@symcrys/app-kit/js/help-page.js';
import { HELP } from '../src/help-data.ts';
import { PHONE_SECTIONS, PHONE_TIPS } from '../src/help-texts.ts';
import { phoneRedirect } from '../src/phone-redirect.ts';
import { phoneHelp } from '../src/phone-scope.ts';
import { DEFAULT_STATE, hashOf } from '../src/state.ts';
import { UNITS } from '../src/units.ts';

// the tests run in German (tests/german.ts)
test('phone: a link to a unit leads to its first section in the notes', () => {
  UNITS.forEach((u, i) => {
    const page = `notes.de.html#${u.sections[0]}`;
    assert.equal(phoneRedirect(`#unit=${i + 1}`), page);
    assert.equal(phoneRedirect(hashOf({ ...DEFAULT_STATE, unit: i + 1 })), page);
  });
});

test('phone: a link to an experiment leads to the first section of its unit in the notes', () => {
  UNITS.forEach((u) => u.experiments.forEach((id) => {
    assert.equal(phoneRedirect('#m=forms&g=m-3m&f=1,1,1', `?${EXPERIMENT_PARAM}=${id}`), `notes.de.html#${u.sections[0]}`);
  }));
  assert.equal(phoneRedirect('#m=group&g=mm2', '?experiment=none&lang=de'), null);
});

test('phone: “#learn=1” leads to the notes', () => {
  assert.equal(phoneRedirect('#learn=1'), 'notes.de.html');
});

test('phone: every other link stays in the app', () => {
  for (const hash of ['', '#m=group&g=mm2', '#m=zones&g=m-3m&ex=galena', '#m=group&learn=1', '#unit=0', `#unit=${UNITS.length + 1}`, '#unit=2.5', '#unit=x']) {
    assert.equal(phoneRedirect(hash), null, hash);
  }
});

test('phone: the help offers neither units nor experiments nor the tools that are missing', () => {
  const html = helpHTML(phoneHelp(HELP));
  const full = helpHTML(HELP);
  for (const gone of ['id="forms-boxes"', 'id="learn-start"', 'id="learn-unit"', 'id="experiments-group"', '?experiment=', 'Eine Form verzerren', 'drei Werkzeuge', 'Von vorn', 'Messprotokoll', 'Bilder exportieren', 'Tastatur und Screenreader', '▾', 'Verzerrungen des Gitters', 'Unter den Zeichnungen']) {
    assert.ok(full.includes(gone), `not in the whole help: ${gone}`);
    assert.ok(!html.includes(gone), gone);
  }
  for (const there of ['id="learn-quiz"', 'id="zones-measure"', 'id="zones-keydata"', 'Eine Zone finden', 'Warum fehlt eine Zone', 'Am Handy gibt es nur „Zone“']) assert.ok(html.includes(there), there);
});

test('phone: every ⓘ leads to a place on the help page', () => {
  const html = helpHTML(phoneHelp(HELP));
  // “Lattice” and “Shape” are not there, so their ⓘ are not either
  for (const s of PHONE_SECTIONS) {
    if (!s.help || s.help === 'forms-boxes') continue;
    assert.ok(html.includes(`id="${s.help}"`), s.help);
  }
});

test('phone: the numbered pictures keep all their entries', () => {
  const marks = (h: typeof HELP) => (h.areas ?? []).filter((a) => a.id !== 'boxes').map((a) => a.entryList.map((e) => e.showIt));
  assert.deepEqual(marks(phoneHelp(HELP)), marks(HELP));
});

test('phone: the ⓘ of “Zones” name only what is there', () => {
  const zones = PHONE_SECTIONS.filter((s) => s.mode === 'zones');
  assert.ok(!zones.some((s) => s.heading.startsWith('.showbox')));
  const text = zones.flatMap((s) => [s.intro, ...s.ids.map((id) => PHONE_TIPS[id] ?? '')].flat()).join(' ');
  for (const gone of ['<b>Winkel', '<b>Fläche', '„Fläche“', 'beim Winkel', 'Messungen', 'Werkzeug']) assert.ok(!text.includes(gone), gone);
  assert.ok(zones.some((s) => s.ids.includes('tool-all') && s.ids.includes('zone-wulff')));
});
