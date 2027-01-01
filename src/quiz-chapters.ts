// Chapters of the notes for the quiz (selection, progress, links into the notes) and the name of the storage in the
// browser. The logic of the quiz is in @symcrys/app-kit js/quiz-core, the page in @symcrys/app-kit js/quiz-page.

import { t } from '@symcrys/app-kit/js/language.js';
import type { Chapter } from '@symcrys/app-kit/js/quiz-core.js';

/** Chapters of the notes with anchor (notes.html#…); short: name on the selection buttons of the quiz. */
export const CHAPTERS: Chapter[] = [
  { no: 1, title: t('Kristallflächen und Indizes', 'Crystal faces and indices'), short: t('Indizes', 'Indices'), anchor: 'indizes' },
  { no: 2, title: t('Die stereographische Projektion', 'The stereographic projection'), short: t('Projektion', 'Projection'), anchor: 'projektion' },
  { no: 3, title: t('Symmetrieoperationen und Punktgruppen', 'Symmetry operations and point groups'), short: t('Punktgruppen', 'Point groups'), anchor: 'punktgruppen' },
  { no: 4, title: t('Symmetriegerüste im Stereogramm', 'Symmetry diagrams in the stereogram'), short: t('Symmetriegerüste', 'Symmetry diagrams'), anchor: 'symmetrie' },
  { no: 5, title: t('Blickrichtungen', 'Viewing directions'), short: t('Blickrichtungen', 'Viewing directions'), anchor: 'blickrichtungen' },
  { no: 6, title: t('Kristallformen im Stereogramm', 'Crystal forms in the stereogram'), short: t('Kristallformen', 'Crystal forms'), anchor: 'formen' },
  { no: 7, title: t('Zonen', 'Zones'), short: t('Zonen', 'Zones'), anchor: 'zonen' },
  { no: 8, title: t('Tracht und Habitus', 'Combination of forms and habit'), short: t('Tracht und Habitus', 'Forms and habit'), anchor: 'habitus' },
  { no: 9, title: t('Trigonale und hexagonale Kristalle', 'Trigonal and hexagonal crystals'), short: t('Trigonal und hexagonal', 'Trigonal and hexagonal'), anchor: 'hexagonal' },
  { no: 10, title: t('Lagen, Flächensymmetrie und Multiplizität', 'Positions, face symmetry and multiplicity'), short: t('Lagen und Multiplizität', 'Positions and multiplicity'), anchor: 'lagen' },
  { no: 11, title: t('Symmetrieändernde Verzerrungen', 'Symmetry-changing distortions'), short: t('Verzerrungen', 'Distortions'), anchor: 'verzerrung' },
];

/** Prefix of the entries in the browser: <prefix>-v1 (progress), -draft (switch), -run (running quiz). Set once, do not
 * change without reason: renaming discards the learning progress. */
export const STORAGE = 'stereographic-projection-quiz';
