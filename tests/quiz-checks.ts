// Checks of the quiz in one language, shared by quiz.test.ts (German) and quiz-english.test.ts: the texts of the bank
// are fixed when it is loaded, so each language needs its own test file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CHAPTERS } from '../src/quiz-chapters.ts';
import { figureView } from '../src/figures.ts';
import { linkOf, type DrawingColors } from '../src/quiz-drawing.ts';
import { GENERATORS } from '../src/quiz-gen.ts';
import { imageContent } from '../src/quiz-image.ts';
import { hashOf, stateOfHash } from '../src/state.ts';

import type { Question } from '@symcrys/app-kit/js/quiz-core.js';

const read = (name: string) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
export const COL: DrawingColors = { mirror: '#0aa', crystal: '#ccd', crystal2: '#ddd', edge: '#333', paper: '#fff', ink: '#000', muted: '#555', net: '#999', accent: '#123', accent2: '#c00', upper: '#06c', dir: ['#1', '#2', '#3'], pick: '#ff0', forms: ['#a', '#b', '#c', '#d', '#e', '#f', '#g', '#h'] };
/** A text of a page or a question without markup and with single spaces. */
const plain = (html: string) => html.replace(/<[^>]*>/g, '').replaceAll('&nbsp;', ' ').replaceAll('&amp;', '&').replace(/\s+/g, ' ').trim();

/** All questions of the generators, as quiz-core asks them. */
export const generated = (): Question[] => GENERATORS.flatMap((g) => g.levels.flatMap((level) => g.params(level)
  .map((p) => ({ ...g.make(p, level), id: `${g.id}:${p}`, level, chapter: g.chapter, status: g.status }))));

export function quizChecks(written: readonly Question[], notesFile: string) {
  const bank = [...written, ...generated()];
  const notes = read(notesFile);
  /** The chapter of the notes, from its section to the next chapter. */
  const chapter = (no: number) => {
    const from = notes.indexOf(`<section id="${CHAPTERS[no - 1].anchor}"`);
    const to = no < CHAPTERS.length ? notes.indexOf(`<section id="${CHAPTERS[no].anchor}"`) : notes.length;
    assert.ok(from > 0 && to > from, `chapter ${no} of ${notesFile}`);
    return notes.slice(from, to);
  };

  test(`${notesFile}: the chapters of the quiz are those of the notes`, () => {
    for (const c of CHAPTERS) assert.ok(chapter(c.no).includes(`</span>${c.title}</h2>`), c.title);
  });

  test(`${notesFile}: every question is complete`, () => {
    assert.equal(new Set(bank.map((q) => q.id)).size, bank.length);
    for (const q of written) {
      assert.match(q.id, /^[a-z]+-[123]-\d\d$/);
      assert.equal(Number(q.id.split('-')[1]), q.level, q.id);
    }
    for (const q of bank) {
      assert.ok(q.chapter >= 1 && q.chapter <= CHAPTERS.length, q.id);
      assert.ok(q.question && q.explanation && q.source && q.learningGoal, q.id);
      assert.ok(q.answers.length >= 2 && q.correct.length >= 1, q.id);
      assert.ok(q.correct.every((i) => Number.isInteger(i) && i >= 0 && i < q.answers.length), q.id);
      if (q.type !== 'multiple') assert.equal(q.correct.length, 1, q.id);
      const images = q.type === 'text-image' || q.type === 'image-image';
      assert.ok(q.answers.every((a) => (typeof a === 'string') === !images), q.id);
      assert.equal(new Set(q.answers.map((a) => (typeof a === 'string' ? a : a.app))).size, q.answers.length, `${q.id}: same answer twice`);
      if (q.answerNotes) {
        assert.equal(q.answerNotes.length, q.answers.length, q.id);
        q.answerNotes.forEach((n, i) => assert.equal(n === null, q.correct.includes(i), `${q.id}: note of answer ${i}`));
      }
      if (q.type === 'image-text' || q.type === 'image-image') assert.ok(q.image && q.imageAlt, q.id);
    }
  });

  test(`${notesFile}: the learning goal stands in its chapter, the section for reading exists there`, () => {
    for (const q of bank) {
      const own = chapter(q.chapter);
      const items = [...own.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1]));
      assert.ok(items.some((i) => i === plain(q.learningGoal!)), `${q.id}: ${plain(q.learningGoal!)}`);
      if (q.notes) assert.ok(own.includes(`id="${q.notes}"`), `${q.id}: #${q.notes} in chapter ${q.chapter}`);
    }
  });

  test(`${notesFile}: the app takes every part of every link into it`, () => {
    const links = bank.flatMap((q) => [q.app, q.image, ...q.answers.map((a) => (typeof a === 'string' ? undefined : a.app))]);
    for (const link of links) {
      if (!link) continue;
      const app = linkOf(link), state = stateOfHash(app);
      assert.ok(state, link);
      const taken = new URLSearchParams(hashOf(state).slice(1));
      for (const [key, value] of new URLSearchParams(app.slice(1))) assert.equal(taken.get(key), value, `${key} of ${link}`);
    }
  });

  test(`${notesFile}: every zone that a link names is drawn`, () => {
    for (const q of bank) {
      if (!q.app?.includes('zone')) continue;
      const named = new URLSearchParams(q.app.slice(1));
      const axes = [named.get('zone'), ...(named.get('zones')?.split(';') ?? [])].filter(Boolean);
      if (!axes.length) continue;
      const shown = figureView({ app: q.app }, COL).view.zones?.shown.map((z) => z.axis.join()) ?? [];
      for (const axis of axes) assert.ok(shown.includes(axis!), `${q.id}: zone ${axis} of ${q.app} is not drawn`);
    }
  });

  test(`${notesFile}: every image can be drawn, the answers of a question differ`, () => {
    for (const q of bank) {
      if (q.image) assert.ok(imageContent(q.image, COL)!.length > 200, q.id);
      const images = q.answers.flatMap((a) => (typeof a === 'string' ? [] : [imageContent(a.app, COL, { small: true })]));
      assert.equal(new Set(images).size, images.length, `${q.id}: two answers with the same image`);
    }
  });

  test(`${notesFile}: the texts of generated questions are complete and have no gaps`, () => {
    for (const q of generated()) {
      assert.equal(q.answers.length, 4, q.id);
      assert.deepEqual(q.correct, [0], q.id);
      assert.equal(q.status, 'reviewed', q.id);
      const alts = [q.imageAlt ?? '', ...q.answers.map((a) => (typeof a === 'string' ? '' : a.alt))];
      for (const s of [q.question, q.explanation, q.source, ...(q.answerNotes ?? []), ...alts]) assert.doesNotMatch(s ?? '', /undefined|NaN|null|\[object| {2}/, q.id);
      // an alternative text is an attribute of the image: no markup, no quotation marks; it tells the answers apart
      for (const alt of alts) assert.doesNotMatch(alt, /["<>]/, q.id);
      if (q.type === 'image-image') assert.equal(new Set(alts.slice(1)).size, 4, `${q.id}: same alternative text twice`);
    }
  });

  test(`${notesFile}: “Check the learning goals” at the end of every chapter leads to all its levels`, () => {
    for (const c of CHAPTERS) {
      const links = [...chapter(c.no).matchAll(/href="quiz\.html\?ch=(\d+)&amp;level=(\d)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
      const levels = [...new Set(bank.filter((q) => q.chapter === c.no).map((q) => q.level))].sort();
      assert.deepEqual(links, levels.map((l) => [c.no, l]), `chapter ${c.no}`);
    }
  });
}
