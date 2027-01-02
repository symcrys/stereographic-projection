// The 22 units of “Learn”: one to five sections of the notes with the experiments (ids of experiments.ts) and the
// questions on them. Only data and assignment (without DOM), so that neither texts are loaded with the page; the checks
// are in tests/units.test.ts and tests/experiments.test.ts.

import { t } from '@symcrys/app-kit/js/language.js';

import type { Candidate } from '@symcrys/app-kit/js/quiz-core.js';

export type Unit = { chapter: number, title: string, sections: string[], experiments: string[] };

export const UNITS: readonly Unit[] = [
  { chapter: 1, title: t('Aufstellung und Indizes', 'Setting and indices'), sections: ['aufstellung', 'indizes-gitter', 'hexachsen'], experiments: ['axial-ratio'] },
  { chapter: 2, title: t('Vom Kristall zum Stereogramm', 'From the crystal to the stereogram'), sections: ['umkugel', 'projizieren'], experiments: ['rho-45'] },
  { chapter: 2, title: t('Winkel und Wulffsches Netz', 'Angles and the Wulff net'), sections: ['koordinaten', 'kreise'], experiments: ['normal-angle'] },
  { chapter: 3, title: t('Operationen', 'Operations'), sections: ['operationen', 'drehinversion'], experiments: ['rotoinversion'] },
  { chapter: 3, title: t('Punktgruppen und Kristallsysteme', 'Point groups and crystal systems'), sections: ['punktgruppe', 'kristallsysteme'], experiments: ['order-432', 'subgroup', 'metric'] },
  { chapter: 4, title: t('Elemente in der Projektion', 'Elements in the projection'), sections: ['elemente', 'abbilden'], experiments: ['above-below-222'] },
  { chapter: 4, title: t('Symmetriesätze', 'Symmetry theorems'), sections: ['symmetriesaetze'], experiments: ['inversion-2m'] },
  { chapter: 4, title: t('Bahn und spezielle Pole', 'Orbit and special poles'), sections: ['bahn', 'speziell'], experiments: ['mirrors-of-3bar'] },
  { chapter: 5, title: t('Blickrichtungen und Symbol', 'Viewing directions and symbol'), sections: ['blick-def', 'symbol', 'kurz', 'aufstellung-pg'], experiments: ['symbol-432'] },
  { chapter: 5, title: t('Was die Punktgruppe verrät', 'What the point group reveals'), sections: ['eigenschaften', 'erlaubt'], experiments: ['chiral', 'laue'] },
  { chapter: 6, title: t('Kristallform, allgemein und speziell', 'Crystal form, general and special'), sections: ['form', 'allgemein'], experiments: ['prism-pyramid', 'face-symmetry'] },
  { chapter: 6, title: t('Projektionsrichtung und Pyrit', 'Projection direction and pyrite'), sections: ['lage', 'pyrit'], experiments: ['cube-along-111'] },
  { chapter: 7, title: t('Zone und Zonenkreis', 'Zone and zone circle'), sections: ['zone', 'zonenkreis'], experiments: ['zone-axis'] },
  { chapter: 7, title: t('Rechnen mit Zonen', 'Calculating with zones'), sections: ['zonengleichung', 'schnitt', 'nichtkubisch'], experiments: ['axis-and-normal'] },
  { chapter: 8, title: t('Tracht, Habitus, Wachstum', 'Combination of forms, habit, growth'), sections: ['tracht', 'habitus-def', 'wachstum', 'habitus-stereo', 'form-verschwindet'], experiments: ['face-distance'] },
  { chapter: 9, title: t('Rhomboeder und Quarz', 'Rhombohedron and quartz'), sections: ['rhomboeder', 'quarz'], experiments: ['quartz'] },
  { chapter: 9, title: t('Rhomboedrische Achsen, vier Indizes', 'Rhombohedral axes, four indices'), sections: ['rhomboedrisch', 'hkil'], experiments: ['four-indices'] },
  { chapter: 10, title: t('Die Lage eines Pols', 'The position of a pole'), sections: ['lage-pol', 'lagesymbol'], experiments: ['pole-position'] },
  { chapter: 10, title: t('Multiplizität und Richtungen', 'Multiplicity and directions'), sections: ['multiplizitaet', 'richtungen'], experiments: ['face-count', 'pole-count', 'face-count-form'] },
  { chapter: 10, title: t('Flächenform und Eigensymmetrie', 'Face form and eigensymmetry'), sections: ['flaechenform', 'eigensymmetrie', 'punktlagen'], experiments: ['eigensymmetry'] },
  { chapter: 11, title: t('Strecken und Stauchen', 'Stretching and compressing'), sections: ['verzerrung-prinzip', 'streck-100', 'streck-111'], experiments: ['stretching'] },
  { chapter: 11, title: t('Polarität und Bariumtitanat', 'Polarity and barium titanate'), sections: ['streck-110', 'polar', 'batio3'], experiments: ['batio3'] },
];

/** The units of the chapters that the notes list under “Vertiefungen” (in depth). */
export const inDepth = (unit: Unit) => unit.chapter >= 10;

/** Number (from 1) of the unit with the section, otherwise 0. */
export const unitOfSection = (anchor: string | undefined) => (anchor ? UNITS.findIndex((u) => u.sections.includes(anchor)) + 1 : 0);

/** Number (from 1) of the unit with the experiment, otherwise 0. */
export const unitOfExperiment = (id: string | null | undefined) => UNITS.findIndex((u) => u.experiments.includes(id ?? '')) + 1;

/** The experiment that an address of the help page names (`index.html?experiment=<id>`), or null. */
export const experimentOf = (search: string) => new URLSearchParams(search).get('experiment');

/**
 * Questions per unit (keys as in the quiz), by their section, generated ones by that of their generator; a question
 * without one counts for the first unit of its chapter.
 */
export function questionsPerUnit(candidates: readonly Candidate[]): Map<number, Candidate[]> {
  const result = new Map<number, Candidate[]>(UNITS.map((_, i) => [i + 1, []]));
  // all questions of a generator lead to the same section
  const sections = new Map<string, string | undefined>();
  const sectionOf = ({ question, gen, param, level }: Candidate) => {
    if (!gen) return question?.notes;
    if (!sections.has(gen.id)) sections.set(gen.id, gen.make(param as string, level).notes);
    return sections.get(gen.id);
  };
  for (const k of candidates) {
    result.get(unitOfSection(sectionOf(k)) || UNITS.findIndex((u) => u.chapter === k.chapter) + 1)?.push(k);
  }
  return result;
}

/**
 * A round through a level of a unit has this many questions, fewer where the level has fewer; at least
 * GENERATED_PER_ROUND of them are generated where there are any, and generated ones fill up where those written by hand
 * are too few or already correct. Generators make up to 59 of one kind, far more than a unit needs; the others come in
 * further rounds and in the whole quiz.
 */
export const QUESTIONS_PER_ROUND = 5, GENERATED_PER_ROUND = 2;

/** The questions of a unit by level, with the number of a round and how many are answered correctly; that many
 *  different ones complete the level. Levels without a question are left out. */
export function levelsOfUnit(all: readonly Candidate[], correct: (key: string) => boolean) {
  return ([1, 2, 3] as const).map((level) => {
    const list = all.filter((k) => k.level === level), total = Math.min(QUESTIONS_PER_ROUND, list.length);
    return { level, list, total, done: Math.min(total, list.filter((k) => correct(k.key)).length) };
  }).filter((l) => l.list.length);
}

/**
 * The questions of one round through a level, in the order of `rank` (the priority of the quiz: 0 never answered,
 * 1 last wrong, 2 last correct), at random among equals. Beside the generated ones that are due, those written by hand
 * that are not correct yet go first, then further generated ones not correct yet: a new round brings new questions as
 * long as there are any.
 */
export function roundOf(list: readonly Candidate[], rank: (key: string) => number, mixed: (l: Candidate[]) => Candidate[]): Candidate[] {
  const sorted = mixed([...list]).sort((a, b) => rank(a.key) - rank(b.key));
  const generated = sorted.filter((k) => k.gen), due = generated.slice(0, GENERATED_PER_ROUND);
  const others = [...sorted.filter((k) => !k.gen), ...generated.slice(GENERATED_PER_ROUND)];
  const correct = (k: Candidate) => rank(k.key) === 2;
  const round = new Set([...due, ...others.filter((k) => !correct(k)), ...others.filter(correct)].slice(0, QUESTIONS_PER_ROUND));
  return sorted.filter((k) => round.has(k));
}

/** The level a unit starts with: the first that is not complete, else the first. */
export function startLevel(levels: ReturnType<typeof levelsOfUnit>) {
  return (levels.find((l) => l.done < l.total) ?? levels[0])?.level ?? 1;
}

/**
 * What counts as the progress of a unit (start page of “Learn”): the questions of levels 1 and 2, in a unit that has
 * only level 3 those.
 */
export function progressOfUnit(all: readonly Candidate[], correct: (key: string) => boolean) {
  const levels = levelsOfUnit(all, correct), core = levels.filter((l) => l.level < 3);
  const sum = (key: 'total' | 'done') => (core.length ? core : levels).reduce((n, l) => n + l[key], 0);
  return { total: sum('total'), done: sum('done') };
}
