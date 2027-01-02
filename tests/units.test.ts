// The units cover the notes and the questions completely and without overlap.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { candidates } from '@symcrys/app-kit/js/quiz-core.js';
import { BANK } from '../src/quiz-bank.ts';
import { GENERATORS } from '../src/quiz-gen.ts';
import { CHAPTERS } from '../src/quiz-chapters.ts';
import { GENERATED_PER_ROUND, levelsOfUnit, progressOfUnit, questionsPerUnit, QUESTIONS_PER_ROUND, roundOf, startLevel, UNITS, unitOfSection } from '../src/units.ts';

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

test('units: every level of a unit has at least three questions', () => {
  for (const [n, all] of questionsPerUnit(candidates(BANK, GENERATORS))) {
    for (const l of levelsOfUnit(all, () => false)) assert.ok(l.list.length >= 3, `unit ${n}, level ${l.level}: ${l.list.length}`);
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

test('units: a round has five questions, at least two of them generated where there are any', () => {
  const per = questionsPerUnit(candidates(BANK, GENERATORS)), none = () => false;
  const generatedIn = (n: number) => levelsOfUnit(per.get(n)!, none).map((l) => roundOf(l.list, () => 0, (x) => x).filter((k) => k.gen).length);
  // [written by hand + generated] 6: 4+28, 1+58 · 11: 8+16, 9+8, 3+0 · 12: 3+0, 2+18, 3+0 · 18: 3+27 · 19: 4+59
  assert.deepEqual([6, 11, 12, 18, 19].map(generatedIn), [[2, 4], [2, 2, 0], [0, 3, 0], [2], [2]]);
  for (const [n, all] of per) {
    for (const l of levelsOfUnit(all, none)) {
      const where = `unit ${n}, level ${l.level}`, generated = l.list.filter((k) => k.gen).length;
      assert.equal(l.total, Math.min(QUESTIONS_PER_ROUND, l.list.length), where);
      // rounds answered correctly: the first completes the level, and together they come to every question
      const done = new Set<string>();
      for (let i = 0; done.size < l.list.length; i++) {
        const round = roundOf(l.list, (key) => (done.has(key) ? 2 : 0), (x) => x), before = done.size;
        assert.equal(new Set(round).size, l.total, where);
        assert.ok(round.filter((k) => k.gen).length >= Math.min(GENERATED_PER_ROUND, generated), where);
        for (const k of round) done.add(k.key);
        // as many new questions as there still are
        assert.equal(done.size - before, Math.min(l.total, l.list.length - before), `${where}: round ${i + 1}`);
        const after = levelsOfUnit(l.list, (key) => done.has(key))[0];
        assert.equal(after.done, after.total, where);
      }
    }
  }
  const six = per.get(6)!, basics = new Set(roundOf(six.filter((k) => k.level === 1), () => 0, (x) => x).map((k) => k.key));
  assert.equal(startLevel(levelsOfUnit(six, (key) => basics.has(key))), 2);
  assert.deepEqual(progressOfUnit(six, (key) => basics.has(key)), { total: 10, done: 5 });
});

test('units: what was answered wrong or never comes first in a round', () => {
  const six = questionsPerUnit(candidates(BANK, GENERATORS)).get(6)!.filter((k) => k.level === 1);
  const written = six.filter((k) => !k.gen), generated = six.filter((k) => k.gen);
  const rank = new Map([[written[0].key, 2], [generated[0].key, 2], [generated[1].key, 1]]);
  const round = roundOf(six, (key) => rank.get(key) ?? 0, (x) => x);
  assert.deepEqual(round.map((k) => k.key), [...written.slice(1), ...generated.slice(2, 4)].map((k) => k.key));
  // at random among equals, and generated ones between those written by hand: here the mixing turns the order around
  const turned = roundOf(six, () => 0, (x) => x.reverse());
  assert.deepEqual(turned.map((k) => k.key), six.filter((k) => turned.includes(k)).reverse().map((k) => k.key));
  assert.ok(turned.includes(six.at(-1)!) && turned[0].gen && !turned.at(-1)!.gen);
  // unit 18, 3 written by hand + 27 generated: those last wrong come back before new generated ones and before correct ones
  const last = questionsPerUnit(candidates(BANK, GENERATORS)).get(18)!, hand = last.filter((k) => !k.gen);
  const again = roundOf(last, (key) => (hand.some((k) => k.key === key) ? 1 : 0), (x) => x);
  assert.equal(hand.length, 3);
  assert.ok(hand.every((k) => again.includes(k)));
  const wrong = last.filter((k) => k.gen).at(-1)!;
  assert.equal(roundOf(last, (key) => (key === wrong.key ? 1 : 2), (x) => x)[0], wrong);
});
