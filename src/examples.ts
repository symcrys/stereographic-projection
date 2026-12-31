// Example crystals: combinations of several forms of one point group, as they occur in the textbooks. Data only,
// without DOM; texts are pairs of German and English.
//
// The distances of the forms give the habit. They are chosen after the figures, not measured; forms and lattices are
// documented unless a source says otherwise. Books: Borchardt-Ott & Sowa, Kristallographie, 2018; Hoffmann, Faszination
// Kristalle und Symmetrie, 2016; Kleber et al., Einführung in die Kristallographie, 20th ed., 2020.

import type { GroupId, LatticeParams } from './core.ts';
import type { Vec3 } from './vectors.ts';

/**
 * A form of a crystal: the indices of one of its faces (hexagonal axes: h k l, the third index left out) and the place
 * of its faces. `r`: central distance (only the ratios count), or `t`: intercepts on the axes, face h·x/a + k·y/b +
 * l·z/c = t (t = 1: unit face).
 */
export type ExampleForm = { hkl: Vec3, r?: number, t?: number };
export type Text = readonly [de: string, en: string];
export type Example = {
  /** link key `ex` */
  id: string,
  name: Text,
  formula?: string,
  group: GroupId,
  /** free lattice parameters that differ from the start of the crystal system (a = 1) */
  lattice?: Partial<LatticeParams>,
  forms: ExampleForm[],
  source: Text,
  /** `{hkl}` in braces is written as the symbol of a form, e.g. {0,0,-1} */
  note?: Text,
};

/** In the order of the menu; the first one of a crystal system comes first there. */
export const EXAMPLES: readonly Example[] = [
  {
    id: 'galena', name: ['Galenit', 'Galena'], formula: 'PbS', group: 'm-3m',
    forms: [{ hkl: [1, 0, 0], r: 1 }, { hkl: [1, 1, 1], r: 1.45 }, { hkl: [1, 1, 0], r: 1.3 }],
    source: ['Borchardt-Ott & Sowa, Abb. 5.1 und 9.4', 'Borchardt-Ott & Sowa, Figs. 5.1 and 9.4'],
  },
  {
    id: 'pyrite', name: ['Pyrit', 'Pyrite'], formula: 'FeS₂', group: 'm-3',
    forms: [{ hkl: [1, 0, 0], r: 1 }, { hkl: [2, 1, 0], r: 1.08 }],
    source: ['Hoffmann, S. 36–37 (Würfel, Pentagondodekaeder)', 'Hoffmann, pp. 36–37 (cube, pentagon-dodecahedron)'],
    note: [
      'Der Würfel hat hier nur die Flächensymmetrie 2mm.., nicht 4m.m wie beim Galenit.',
      'Here the cube has only the face symmetry 2mm.., not 4m.m as in galena.',
    ],
  },
  {
    id: 'dipyramids', name: ['Zwei tetragonale Dipyramiden', 'Two tetragonal dipyramids'], group: '4/mmm',
    lattice: { ca: 2 },
    // unit face with the intercepts 1a, 1b, 1c; the second one with 2a, 2b, 2/3 c
    forms: [{ hkl: [1, 1, 1], t: 1 }, { hkl: [1, 1, 3], t: 2 }],
    source: ['Hoffmann, Abb. 2.22 und 2.23, S. 51 (c/a nach der Abbildung geschätzt)', 'Hoffmann, Figs. 2.22 and 2.23, p. 51 (c/a estimated from the figure)'],
    note: [
      'Die Fläche (113) schneidet die Achsen bei 2a, 2b und ⅔c. Die Kehrwerte ½, ½, ³⁄₂ ergeben ganzzahlig (113).',
      'The face (113) cuts the axes at 2a, 2b and ⅔c. The reciprocals ½, ½, ³⁄₂ give (113) in whole numbers.',
    ],
  },
  {
    id: 'rutile', name: ['Rutil', 'Rutile'], formula: 'TiO₂', group: '4/mmm',
    lattice: { ca: 0.64 },
    forms: [{ hkl: [1, 1, 0], r: 1 }, { hkl: [1, 0, 0], r: 1.12 }, { hkl: [1, 1, 1], r: 1.6 }],
    source: ['Borchardt-Ott & Sowa, S. 159; Gitter a = 4,59 Å, c = 2,96 Å', 'Borchardt-Ott & Sowa, p. 159; lattice a = 4.59 Å, c = 2.96 Å'],
  },
  {
    id: 'pyramidal', name: ['Rhombisch-pyramidaler Kristall', 'Orthorhombic-pyramidal crystal'], group: 'mm2',
    lattice: { ba: 1.3, ca: 1.2 },
    // pedion below, two steep domes, a flatter dome, the pyramid, pedion above
    forms: [{ hkl: [0, 0, -1], r: 0.7 }, { hkl: [4, 0, 1], r: 0.6 }, { hkl: [0, 4, 1], r: 1 }, { hkl: [0, 1, 1], r: 1.35 }, { hkl: [1, 1, 1], r: 1.15 }, { hkl: [0, 0, 1], r: 1.2 }],
    source: [
      'nach Hoffmann, Abb. 3.27 und 3.28, S. 113–114 (Formen aus der Abbildung rekonstruiert, Gitter frei gewählt)',
      'after Hoffmann, Figs. 3.27 and 3.28, pp. 113–114 (forms reconstructed from the figure, lattice chosen freely)',
    ],
    note: [
      'Die Pedien {0,0,1} und {0,0,-1} sind verschiedene Formen: Die 2-zählige Achse ist polar, oben und unten sind nicht symmetrieäquivalent.',
      'The pedions {0,0,1} and {0,0,-1} are different forms: the 2-fold axis is polar, top and bottom are not equivalent by symmetry.',
    ],
  },
  {
    id: 'topaz', name: ['Topas', 'Topaz'], formula: 'Al₂SiO₄(F,OH)₂', group: 'mmm',
    lattice: { ba: 1.89, ca: 1.8 },
    forms: [
      { hkl: [1, 1, 0], r: 1 }, { hkl: [1, 2, 0], r: 1.06 }, { hkl: [0, 0, 1], r: 2.04 }, { hkl: [0, 1, 1], r: 1.83 },
      { hkl: [0, 2, 1], r: 1.49 }, { hkl: [1, 0, 1], r: 1.45 }, { hkl: [1, 1, 1], r: 1.45 }, { hkl: [1, 1, 2], r: 1.78 },
    ],
    source: ['Borchardt-Ott & Sowa, Tab. 5.1 und Abb. 5.28; a : b : c = 0,529 : 1 : 0,954', 'Borchardt-Ott & Sowa, Table 5.1 and Fig. 5.28; a : b : c = 0.529 : 1 : 0.954'],
  },
  {
    id: 'gypsum', name: ['Gips', 'Gypsum'], formula: 'CaSO₄ · 2 H₂O', group: '2/mb',
    lattice: { ba: 2.67, ca: 1.11, beta: 113.8 },
    // the end faces are {-111} in this cell, the prism with 36° between its upper faces (Dana: {111} of another cell)
    forms: [{ hkl: [0, 1, 0], r: 0.4 }, { hkl: [1, 2, 0], r: 1 }, { hkl: [-1, 1, 1], r: 1 }],
    source: [
      'Hoffmann, Abb. 3.22–3.25, S. 110–112; Formen und Gitter (A2/a: a = 5,68 Å, b = 15,18 Å, c = 6,29 Å, β = 113,8°) nach webmineral.com, auf das Hoffmann verweist. Abweichend von webmineral {−111} statt {111}: Nur so haben die oberen Endflächen den Winkel von 36° zueinander, den Dana angibt (Text-Book of Mineralogy, 1922, S. 633)',
      'Hoffmann, Figs. 3.22–3.25, pp. 110–112; forms and lattice (A2/a: a = 5.68 Å, b = 15.18 Å, c = 6.29 Å, β = 113.8°) after webmineral.com, to which Hoffmann refers. Unlike webmineral {−111} instead of {111}: only then the upper end faces make the usual angle of 36° with each other that Dana gives (Text-Book of Mineralogy, 1922, p. 633)',
    ],
  },
  {
    id: 'pinacoidal', name: ['Triklin-pinakoidaler Kristall', 'Triclinic-pinacoidal crystal'], group: '-1',
    forms: [{ hkl: [0, 0, 1], r: 0.55 }, { hkl: [1, 0, 0], r: 1 }, { hkl: [0, 1, 0], r: 0.8 }, { hkl: [1, -1, 0], r: 0.95 }],
    source: [
      'nach Hoffmann, Abb. 3.20 und 3.21, S. 109–110 (Formen aus der Abbildung rekonstruiert, Gitter frei gewählt)',
      'after Hoffmann, Figs. 3.20 and 3.21, pp. 109–110 (forms reconstructed from the figure, lattice chosen freely)',
    ],
    note: [
      'Alle Formen sind Pinakoide: Das Inversionszentrum ist das einzige Symmetrieelement, jede Fläche hat nur ihre Gegenfläche als Partner.',
      'All forms are pinacoids: the inversion centre is the only symmetry element, every face has only its opposite face as a partner.',
    ],
  },
  {
    id: 'magnesium', name: ['Magnesium', 'Magnesium'], formula: 'Mg', group: '6/mmm',
    lattice: { ca: 1.62 },
    forms: [{ hkl: [0, 0, 1], r: 15 }, { hkl: [1, 0, 0], r: 8 }, { hkl: [1, 0, 1], r: 11 }],
    source: ['Hoffmann, S. 125–127, Abb. 3.39–3.42 („Nano-Weinfass“, Abstände 15, 8 und 11 Å)', 'Hoffmann, pp. 125–127, Figs. 3.39–3.42 (“nano wine barrel”, distances 15, 8 and 11 Å)'],
  },
  {
    id: 'quartz-left', name: ['Linksquarz', 'Left quartz'], formula: 'SiO₂', group: '321',
    lattice: { ca: 1.1 },
    // hexagonal prism m, positive rhombohedron r, negative rhombohedron z, left trigonal dipyramid s, left trapezohedron x
    forms: [{ hkl: [1, 0, 0], r: 1 }, { hkl: [1, 0, 1], r: 1.33 }, { hkl: [0, 1, 1], r: 1.44 }, { hkl: [2, -1, 1], r: 1.33 }, { hkl: [6, -1, 1], r: 1.12 }],
    source: [
      'Formen, Indizes und Händigkeit nach Kleber u. a., Abb. 1.70, S. 70–71; Raumgruppe P3₁21; Gitter a = 4,91 Å, c = 5,40 Å',
      'Forms, indices and handedness after Kleber et al., Fig. 1.70, pp. 70–71; space group P3₁21; lattice a = 4.91 Å, c = 5.40 Å',
    ],
    note: [
      'Beim Linksquarz liegen die Flächen der trigonalen Dipyramide und des Trapezoeders links von den Flächen des Hauptrhomboeders {1,0,1} (Blick auf eine Prismenfläche, c nach oben). Dipyramide und Trapezoeder gibt es in 32 je als linke und rechte Form: Die beiden sind Spiegelbilder voneinander und durch keine Operation von 32 verknüpft. Das Trapezoeder ist schon für sich chiral; bei der Dipyramide bezeichnet links/rechts nur die Lage zu {1,0,1}. Ein unverzwillingter Kristall zeigt nur eine Sorte.',
      'In left quartz the faces of the trigonal dipyramid and of the trapezohedron lie to the left of those of the main rhombohedron {1,0,1} (looking at a prism face, c upwards). In 32 the dipyramid and the trapezohedron each occur as a left and a right form: the two are mirror images of each other and not related by any operation of 32. The trapezohedron is chiral by itself; for the dipyramid left and right only say where it lies next to {1,0,1}. An untwinned crystal shows one of the two only.',
    ],
  },
  {
    id: 'quartz-right', name: ['Rechtsquarz', 'Right quartz'], formula: 'SiO₂', group: '321',
    lattice: { ca: 1.1 },
    forms: [{ hkl: [1, 0, 0], r: 1 }, { hkl: [1, 0, 1], r: 1.33 }, { hkl: [0, 1, 1], r: 1.44 }, { hkl: [1, 1, 1], r: 1.33 }, { hkl: [5, 1, 1], r: 1.12 }],
    source: [
      'Formen, Indizes und Händigkeit nach Kleber u. a., Abb. 1.70, S. 70–71; Raumgruppe P3₂21; Gitter a = 4,91 Å, c = 5,40 Å',
      'Forms, indices and handedness after Kleber et al., Fig. 1.70, pp. 70–71; space group P3₂21; lattice a = 4.91 Å, c = 5.40 Å',
    ],
    note: [
      'Beim Rechtsquarz liegen die Flächen der trigonalen Dipyramide und des Trapezoeders rechts von den Flächen des Hauptrhomboeders {1,0,1} (Blick auf eine Prismenfläche, c nach oben); das Stereogramm ist das Spiegelbild des Linksquarzes.',
      'In right quartz the faces of the trigonal dipyramid and of the trapezohedron lie to the right of those of the main rhombohedron {1,0,1} (looking at a prism face, c upwards); the stereogram is the mirror image of that of left quartz.',
    ],
  },
  {
    id: 'tourmaline', name: ['Turmalin', 'Tourmaline'], group: '3m1',
    lattice: { ca: 0.45 },
    // trigonal and hexagonal prism, two pyramids above, pedion and pyramid below
    forms: [{ hkl: [1, 0, 0], r: 1 }, { hkl: [1, 1, 0], r: 1.32 }, { hkl: [1, 0, 1], r: 1.8 }, { hkl: [0, 2, 1], r: 1.83 }, { hkl: [0, 0, -1], r: 1.84 }, { hkl: [1, 0, -1], r: 1.92 }],
    source: [
      'Borchardt-Ott & Sowa, Tab. 9.4 Nr. 19 (Punktgruppe 3m); Formen aus der Abbildung rekonstruiert, abgeglichen mit webmineral.com (Schorl, R3m: a = 15,99 Å, c = 7,20 Å)',
      'Borchardt-Ott & Sowa, Table 9.4 No. 19 (point group 3m); forms reconstructed from the figure, compared with webmineral.com (schorl, R3m: a = 15.99 Å, c = 7.20 Å)',
    ],
    note: [
      'Hemimorph: Oben und unten treten verschiedene Formen auf, weil keine Operation von 3m die Richtung c in −c überführt (keine Spiegelebene ⊥ c, keine 2-zählige Achse ⊥ c, kein Inversionszentrum). Die 3-zählige Achse ist polar; deshalb ist Turmalin pyroelektrisch.',
      'Hemimorphic: different forms occur above and below, because no operation of 3m takes the direction c to −c (no mirror plane ⊥ c, no 2-fold axis ⊥ c, no inversion centre). The 3-fold axis is polar, so tourmaline is pyroelectric.',
    ],
  },
];

export const exampleById = (id: unknown): Example | undefined => EXAMPLES.find((x) => x.id === id);
