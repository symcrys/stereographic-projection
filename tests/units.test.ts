// The units cover the notes and the questions completely and without overlap.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { candidates } from '@symcrys/app-kit/js/quiz-core.js';
import { BANK } from '../src/quiz-bank.ts';
import { GENERATORS } from '../src/quiz-gen.ts';
import { CHAPTERS } from '../src/quiz-chapters.ts';
import { GENERATED_PER_LEVEL, levelsOfUnit, progressOfUnit, questionsPerUnit, roundOf, startLevel, UNITS, unitOfSection } from '../src/units.ts';

import type { Candidate } from '@symcrys/app-kit/js/quiz-core.js';

const notes = readFileSync(new URL('../notes.de.html', import.meta.url), 'utf8');

/** The headings of the sections of a chapter, as they stand in the notes. */
function sections(chapter: number): string[] {
  const from = notes.indexOf(`<section id="${CHAPTERS[chapter - 1].anchor}"`);
  const to = chapter < CHAPTERS.length ? notes.indexOf(`<section id="${CHAPTERS[chapter].anchor}"`) : notes.length;
  return [...notes.slice(from, to).matchAll(/<section id="([^"]+)"/g)].map((m) => m[1]).slice(1); // without the chapter itself
}

test('units: every section of the notes is in exactly one unit, in its chapter and in order', () => {
  for (const c of CHAPTERS) assert.deepEqual(UNITS.filter((u) => u.chapter === c.no).flatMap((u) => u.sections), sections(c.no), c.anchor);
  assert.equal(UNITS.length, 22);
});

test('units: every question stands in exactly one unit of its chapter, every unit has one', () => {
  const all = candidates(BANK, GENERATORS);
  const per = questionsPerUnit(all);
  assert.equal([...per.values()].reduce((n, l) => n + l.length, 0), all.length);
  for (const [n, list] of per) {
    assert.ok(list.length, `unit ${n}`);
    for (const k of list) assert.equal(UNITS[n - 1].chapter, k.chapter, `${k.key} in unit ${n}`);
  }
});

test('units: anchors and progress', () => {
  assert.equal(unitOfSection('umkugel'), 2);
  assert.equal(unitOfSection('gibt-es-not'), 0);
  assert.equal(unitOfSection(undefined), 0);
  const q = (key: string, level: number) => ({ key, level }) as Candidate;
  assert.deepEqual(progressOfUnit([q('a', 1), q('b', 2), q('c', 3)], (k) => k !== 'b'), { total: 2, done: 1 });
  assert.deepEqual(progressOfUnit([q('c', 3)], () => true), { total: 1, done: 1 });
});

test('units: of the generated questions only a few per level, the others in further rounds', () => {
  const per = questionsPerUnit(candidates(BANK, GENERATORS)), none = () => false;
  const numbers = (n: number) => levelsOfUnit(per.get(n)!, none).map((l) => l.total);
  assert.deepEqual([6, 11, 12, 18, 19].map(numbers), [[9, 6], [13, 14, 2], [2, 7, 2], [8], [9]]);
  for (const [n, all] of per) {
    for (const l of levelsOfUnit(all, none)) {
      const written = l.list.filter((k) => !k.gen), round = roundOf(l.list, () => 0, (x) => x);
      assert.equal(round.length, l.total, `unit ${n}, level ${l.level}`);
      assert.ok(written.every((k) => round.includes(k)) && round.length - written.length <= GENERATED_PER_LEVEL);
      // a round answered correctly completes the level, and the next one starts with other generated questions
      const done = new Set(round.map((k) => k.key)), after = levelsOfUnit(l.list, (key) => done.has(key))[0];
      assert.equal(after.done, after.total);
      const next = roundOf(l.list, (key) => (done.has(key) ? 2 : 0), (x) => x).filter((k) => k.gen && !done.has(k.key));
      const left = l.list.filter((k) => k.gen && !done.has(k.key)).length;
      assert.equal(next.length, Math.min(left, GENERATED_PER_LEVEL), `unit ${n}, level ${l.level}`);
    }
  }
  const six = per.get(6)!, basics = new Set(roundOf(six.filter((k) => k.level === 1), () => 0, (x) => x).map((k) => k.key));
  assert.equal(startLevel(levelsOfUnit(six, (key) => basics.has(key))), 2);
  assert.deepEqual(progressOfUnit(six, (key) => basics.has(key)), { total: 15, done: 9 });
});
