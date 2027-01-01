// The 22 units of “Learn”: one to five sections of the notes with the questions on them. Only data and assignment
// (without DOM); the check is in tests/units.test.ts.

import { t } from '@symcrys/app-kit/js/language.js';

import type { Candidate } from '@symcrys/app-kit/js/quiz-core.js';

export type Unit = { chapter: number, title: string, sections: string[] };

export const UNITS: readonly Unit[] = [
  { chapter: 1, title: t('Aufstellung und Indizes', 'Setting and indices'), sections: ['aufstellung', 'indizes-gitter', 'hexachsen'] },
  { chapter: 2, title: t('Vom Kristall zum Stereogramm', 'From the crystal to the stereogram'), sections: ['umkugel', 'projizieren'] },
  { chapter: 2, title: t('Winkel und Wulffsches Netz', 'Angles and the Wulff net'), sections: ['koordinaten', 'kreise'] },
  { chapter: 3, title: t('Operationen', 'Operations'), sections: ['operationen', 'drehinversion'] },
  { chapter: 3, title: t('Punktgruppen und Kristallsysteme', 'Point groups and crystal systems'), sections: ['punktgruppe', 'kristallsysteme'] },
  { chapter: 4, title: t('Elemente in der Projektion', 'Elements in the projection'), sections: ['elemente', 'abbilden'] },
  { chapter: 4, title: t('Symmetriesätze', 'Symmetry theorems'), sections: ['symmetriesaetze'] },
  { chapter: 4, title: t('Bahn und spezielle Pole', 'Orbit and special poles'), sections: ['bahn', 'speziell'] },
  { chapter: 5, title: t('Blickrichtungen und Symbol', 'Viewing directions and symbol'), sections: ['blick-def', 'symbol', 'kurz', 'aufstellung-pg'] },
  { chapter: 5, title: t('Was die Punktgruppe verrät', 'What the point group reveals'), sections: ['eigenschaften'] },
  { chapter: 6, title: t('Kristallform, allgemein und speziell', 'Crystal form, general and special'), sections: ['form', 'allgemein'] },
  { chapter: 6, title: t('Projektionsrichtung und Pyrit', 'Projection direction and pyrite'), sections: ['lage', 'pyrit'] },
  { chapter: 7, title: t('Zone und Zonenkreis', 'Zone and zone circle'), sections: ['zone', 'zonenkreis'] },
  { chapter: 7, title: t('Rechnen mit Zonen', 'Calculating with zones'), sections: ['zonengleichung', 'schnitt', 'nichtkubisch'] },
  { chapter: 8, title: t('Tracht, Habitus, Wachstum', 'Combination of forms, habit, growth'), sections: ['tracht', 'habitus-def', 'wachstum', 'habitus-stereo', 'form-verschwindet'] },
  { chapter: 9, title: t('Rhomboeder und Quarz', 'Rhombohedron and quartz'), sections: ['rhomboeder', 'quarz'] },
  { chapter: 9, title: t('Rhomboedrische Achsen, vier Indizes', 'Rhombohedral axes, four indices'), sections: ['rhomboedrisch', 'hkil'] },
  { chapter: 10, title: t('Die Lage eines Pols', 'The position of a pole'), sections: ['lage-pol', 'lagesymbol'] },
  { chapter: 10, title: t('Multiplizität und Richtungen', 'Multiplicity and directions'), sections: ['multiplizitaet', 'richtungen'] },
  { chapter: 10, title: t('Flächenform und Eigensymmetrie', 'Face form and eigensymmetry'), sections: ['flaechenform', 'eigensymmetrie', 'punktlagen'] },
  { chapter: 11, title: t('Strecken und Stauchen', 'Stretching and compressing'), sections: ['verzerrung-prinzip', 'streck-100', 'streck-111'] },
  { chapter: 11, title: t('Polarität und Bariumtitanat', 'Polarity and barium titanate'), sections: ['streck-110', 'polar', 'batio3'] },
];

/** The units of the chapters that the notes list under “Vertiefungen” (in depth). */
export const inDepth = (unit: Unit) => unit.chapter >= 10;

/** Number (from 1) of the unit with the section, otherwise 0. */
export const unitOfSection = (anchor: string | undefined) => (anchor ? UNITS.findIndex((u) => u.sections.includes(anchor)) + 1 : 0);

/** Questions per unit (keys as in the quiz), by their section; a question without one counts for the first unit of its chapter. */
export function questionsPerUnit(candidates: readonly Candidate[]): Map<number, Candidate[]> {
  const result = new Map<number, Candidate[]>(UNITS.map((_, i) => [i + 1, []]));
  for (const k of candidates) {
    result.get(unitOfSection(k.question?.notes) || UNITS.findIndex((u) => u.chapter === k.chapter) + 1)?.push(k);
  }
  return result;
}

/** The questions of a unit by level, each with the number answered correctly; levels without a question are left out. */
export function levelsOfUnit(all: readonly Candidate[], correct: (key: string) => boolean) {
  return ([1, 2, 3] as const).map((level) => {
    const list = all.filter((k) => k.level === level);
    return { level, list, done: list.filter((k) => correct(k.key)).length };
  }).filter((l) => l.list.length);
}

/** The level a unit starts with: the first that is not complete, else the first. */
export function startLevel(levels: ReturnType<typeof levelsOfUnit>) {
  return (levels.find((l) => l.done < l.list.length) ?? levels[0])?.level ?? 1;
}

/**
 * What counts as the progress of a unit (start page of “Learn”): the questions of levels 1 and 2, in a unit that has
 * only level 3 those.
 */
export function progressOfUnit(all: readonly Candidate[], correct: (key: string) => boolean) {
  const core = all.filter((k) => k.level < 3);
  const list = core.length ? core : all;
  return { total: list.length, done: list.filter((k) => correct(k.key)).length };
}
