// Example crystals: combinations of several forms of one point group, as they occur in the textbooks. Data only,
// without DOM; texts are pairs of German and English.
//
// The distances of the forms give the habit. They are chosen after the figures, not measured; forms and lattices are
// documented unless a comment says otherwise. The app names the literature of an example without the page of a
// value; where exactly a value or a figure stands is noted here, above the example.

import type { GroupId, LatticeParams } from './core.ts';
import type { Vec3 } from './vectors.ts';

/**
 * A form of a crystal: the indices of one of its faces (hexagonal axes: h k l, the third index left out) and the place
 * of its faces. `r`: central distance (only the ratios count), or `t`: intercepts on the axes, face h·x/a + k·y/b +
 * l·z/c = t (t = 1: unit face).
 */
export type ExampleForm = { hkl: Vec3, r?: number, t?: number };
export type Text = readonly [de: string, en: string];

/** The literature of the examples, as it is listed under their texts. */
export const REFERENCES = {
  bos: [
    'W. Borchardt-Ott, H. Sowa: Kristallographie. Eine Einführung für Studierende der Naturwissenschaften. 9. Auflage, Springer Spektrum, Berlin/Heidelberg 2018.',
    'W. Borchardt-Ott, H. Sowa: Kristallographie. Eine Einführung für Studierende der Naturwissenschaften. 9th ed., Springer Spektrum, Berlin/Heidelberg 2018.',
  ],
  hoffmann: [
    'F. Hoffmann: Faszination Kristalle und Symmetrie. Einführung in die Kristallographie. Springer, Wiesbaden 2016.',
    'F. Hoffmann: Faszination Kristalle und Symmetrie. Einführung in die Kristallographie. Springer, Wiesbaden 2016.',
  ],
  kleber: [
    'W. Kleber, J. Bohm, D. Klimm, M. Mühlberg, B. Winkler: Einführung in die Kristallographie. 20. Auflage, De Gruyter, Berlin/Boston 2020.',
    'W. Kleber, J. Bohm, D. Klimm, M. Mühlberg, B. Winkler: Einführung in die Kristallographie. 20th ed., De Gruyter, Berlin/Boston 2020.',
  ],
  dana: [
    'E. S. Dana, W. E. Ford: A Text-Book of Mineralogy. 3. Auflage, Wiley, New York 1922.',
    'E. S. Dana, W. E. Ford: A Text-Book of Mineralogy. 3rd ed., Wiley, New York 1922.',
  ],
  webmineral: ['D. Barthelmy: Mineralogy Database (webmineral.com).', 'D. Barthelmy: Mineralogy Database (webmineral.com).'],
  kihara: [
    'K. Kihara: Eur. J. Mineral. 2, 63–77 (1990), Gitterkonstanten des Quarzes nach der American Mineralogist Crystal Structure Database.',
    'K. Kihara: Eur. J. Mineral. 2, 63–77 (1990), lattice constants of quartz after the American Mineralogist Crystal Structure Database.',
  ],
} as const satisfies Record<string, Text>;

export type Example = {
  /** link key `ex` */
  id: string,
  name: Text,
  formula?: string,
  group: GroupId,
  /** free lattice parameters that differ from the start of the crystal system (a = 1) */
  lattice?: Partial<LatticeParams>,
  forms: ExampleForm[],
  /** what the drawing shows; `{hkl}` in braces is written as the symbol of a form, e.g. {0,0,-1} */
  note: Text,
  /** `bos` is in every list: the habit is named after it */
  refs: readonly (keyof typeof REFERENCES)[],
};

/** In the order of the menu; the first one of a crystal system comes first there. */
export const EXAMPLES: readonly Example[] = [
  // Borchardt-Ott & Sowa, Figs. 5.1 and 9.4
  {
    id: 'galena', name: ['Galenit', 'Galena'], formula: 'PbS', group: 'm-3m',
    forms: [{ hkl: [1, 0, 0], r: 1 }, { hkl: [1, 1, 1], r: 1.45 }, { hkl: [1, 1, 0], r: 1.3 }],
    note: [
      'Würfel, Oktaeder und Rhombendodekaeder in der höchsten kubischen Punktgruppe. Mit den voreingestellten Abständen herrscht der Würfel vor; das Oktaeder stumpft seine Ecken ab, das Rhombendodekaeder seine Kanten.',
      'Cube, octahedron and rhomb-dodecahedron in the highest cubic point group. With the distances set at the start the cube dominates; the octahedron truncates its corners, the rhomb-dodecahedron its edges.',
    ],
    refs: ['bos'],
  },
  // Hoffmann, pp. 36–37 (cube, pentagon-dodecahedron)
  {
    id: 'pyrite', name: ['Pyrit', 'Pyrite'], formula: 'FeS₂', group: 'm-3',
    forms: [{ hkl: [1, 0, 0], r: 1 }, { hkl: [2, 1, 0], r: 1.08 }],
    note: [
      'Würfel und Pentagondodekaeder {2,1,0}. Der Würfel hat hier nur die Flächensymmetrie 2mm.., nicht 4m.m wie beim Galenit, denn die Punktgruppe des Pyrits hat keine 4-zähligen Achsen.',
      'Cube and pentagon-dodecahedron {2,1,0}. Here the cube has only the face symmetry 2mm.., not 4m.m as in galena, because the point group of pyrite has no 4-fold axes.',
    ],
    refs: ['hoffmann', 'bos'],
  },
  // Hoffmann, Figs. 2.22 and 2.23, p. 51; c/a estimated from the figure
  {
    id: 'dipyramids', name: ['Zwei tetragonale Dipyramiden', 'Two tetragonal dipyramids'], group: '4/mmm',
    lattice: { ca: 2 },
    // unit face with the intercepts 1a, 1b, 1c; the second one with 2a, 2b, 2/3 c
    forms: [{ hkl: [1, 1, 1], t: 1 }, { hkl: [1, 1, 3], t: 2 }],
    note: [
      'Zwei tetragonale Dipyramiden derselben Punktgruppe mit verschieden geneigten Flächen; das Achsenverhältnis c/a = 2 ist nach einer Lehrbuchabbildung geschätzt. Die Einheitsfläche (111) schneidet die Achsen bei a, b und c. Die Fläche (113) schneidet sie bei 2a, 2b und ⅔c: Die Kehrwerte ½, ½, ³⁄₂ ergeben, auf ganze Zahlen gebracht, (113).',
      'Two tetragonal dipyramids of the same point group with faces of different slope; the axial ratio c/a = 2 is estimated from a textbook figure. The unit face (111) cuts the axes at a, b and c. The face (113) cuts them at 2a, 2b and ⅔c: the reciprocals ½, ½, ³⁄₂, brought to whole numbers, give (113).',
    ],
    refs: ['hoffmann', 'bos'],
  },
  // Borchardt-Ott & Sowa, p. 159; lattice a = 4.59 Å, c = 2.96 Å
  {
    id: 'rutile', name: ['Rutil', 'Rutile'], formula: 'TiO₂', group: '4/mmm',
    lattice: { ca: 0.64 },
    forms: [{ hkl: [1, 1, 0], r: 1 }, { hkl: [1, 0, 0], r: 1.12 }, { hkl: [1, 1, 1], r: 1.6 }],
    note: [
      'Zwei tetragonale Prismen, {1,1,0} und {1,0,0}, abgeschlossen von der Dipyramide {1,1,1}. Die Neigung der Dipyramidenflächen folgt aus den Gitterkonstanten a = 4,59 Å und c = 2,96 Å.',
      'Two tetragonal prisms, {1,1,0} and {1,0,0}, closed by the dipyramid {1,1,1}. The slope of the dipyramid faces follows from the lattice constants a = 4.59 Å and c = 2.96 Å.',
    ],
    refs: ['bos'],
  },
  // after Hoffmann, Figs. 3.27 and 3.28, pp. 113–114: forms reconstructed from the figure, lattice chosen freely
  {
    id: 'pyramidal', name: ['Rhombisch-pyramidaler Kristall', 'Orthorhombic-pyramidal crystal'], group: 'mm2',
    lattice: { ba: 1.3, ca: 1.2 },
    // pedion below, two steep domes, a flatter dome, the pyramid, pedion above
    forms: [{ hkl: [0, 0, -1], r: 0.7 }, { hkl: [4, 0, 1], r: 0.6 }, { hkl: [0, 4, 1], r: 1 }, { hkl: [0, 1, 1], r: 1.35 }, { hkl: [1, 1, 1], r: 1.15 }, { hkl: [0, 0, 1], r: 1.2 }],
    note: [
      'Ein Modellkristall: Die Formen sind nach einer Lehrbuchabbildung rekonstruiert, das Gitter ist frei gewählt. Die 2-zählige Achse ist polar, oben und unten sind nicht symmetrieäquivalent. Deshalb sind die Pedien {0,0,1} und {0,0,-1} zwei verschiedene Formen, und oben treten andere Flächen auf als unten.',
      'A model crystal: the forms are reconstructed from a textbook figure, the lattice is chosen freely. The 2-fold axis is polar: top and bottom are not equivalent by symmetry. The pedions {0,0,1} and {0,0,-1} are therefore two different forms, and other faces occur above than below.',
    ],
    refs: ['hoffmann', 'bos'],
  },
  // Borchardt-Ott & Sowa, Table 5.1 and Fig. 5.28; a : b : c = 0.529 : 1 : 0.954
  {
    id: 'topaz', name: ['Topas', 'Topaz'], formula: 'Al₂SiO₄(F,OH)₂', group: 'mmm',
    lattice: { ba: 1.89, ca: 1.8 },
    forms: [
      { hkl: [1, 1, 0], r: 1 }, { hkl: [1, 2, 0], r: 1.06 }, { hkl: [0, 0, 1], r: 2.04 }, { hkl: [0, 1, 1], r: 1.83 },
      { hkl: [0, 2, 1], r: 1.49 }, { hkl: [1, 0, 1], r: 1.45 }, { hkl: [1, 1, 1], r: 1.45 }, { hkl: [1, 1, 2], r: 1.78 },
    ],
    note: [
      'Acht Formen der Punktgruppe mmm: Prismen, Dipyramiden und das Pinakoid {0,0,1}. Die Prismen {1,1,0} und {1,2,0} liegen parallel zur c-Achse und bilden den Mantel des Kristalls. Das Achsenverhältnis ist a : b : c = 0,529 : 1 : 0,954.',
      'Eight forms of the point group mmm: prisms, dipyramids and the pinacoid {0,0,1}. The prisms {1,1,0} and {1,2,0} are parallel to the c axis and form the sides of the crystal. The axial ratio is a : b : c = 0.529 : 1 : 0.954.',
    ],
    refs: ['bos'],
  },
  // Hoffmann, Figs. 3.22–3.25, pp. 110–112; forms and lattice after webmineral.com, to which Hoffmann refers.
  // Unlike webmineral {-111} instead of {111}: only then the upper end faces make the angle of 36° with each other that
  // Dana gives (p. 633, 36°12′; Dana's {111} belongs to another cell)
  {
    id: 'gypsum', name: ['Gips', 'Gypsum'], formula: 'CaSO₄ · 2 H₂O', group: '2/mb',
    lattice: { ba: 2.67, ca: 1.11, beta: 113.8 },
    // the end faces are {-111} in this cell, the prism with 36° between its upper faces (Dana: {111} of another cell)
    forms: [{ hkl: [0, 1, 0], r: 0.4 }, { hkl: [1, 2, 0], r: 1 }, { hkl: [-1, 1, 1], r: 1 }],
    note: [
      'Das Pinakoid {0,1,0}, das Prisma {1,2,0} entlang der c-Achse und als Endflächen das Prisma {-1,1,1}. Mit den voreingestellten Abständen liegt das Pinakoid dem Mittelpunkt viel näher als die übrigen Flächen; der Kristall ist dann taflig nach {0,1,0}.\n\nDie Indizes gelten für die Zelle A2/a mit a = 5,68 Å, b = 15,18 Å, c = 6,29 Å und β = 113,8°. Darin bilden die Flächennormalen der beiden oberen Endflächen einen Winkel von rund 36°, wie Dana angibt; Dana schreibt die Form in einer anderen Zelle {1,1,1}. Auch Webmineral nennt {1,1,1}, für die Zelle A2/a ergibt den Winkel aber {-1,1,1}.',
      'The pinacoid {0,1,0}, the prism {1,2,0} along the c axis and, as end faces, the prism {-1,1,1}. With the distances set at the start the pinacoid is much closer to the centre than the other faces; the crystal is then tabular parallel to {0,1,0}.\n\nThe indices refer to the cell A2/a with a = 5.68 Å, b = 15.18 Å, c = 6.29 Å and β = 113.8°. In it the normals of the two upper end faces make an angle of about 36°, as Dana gives it; Dana writes the form {1,1,1} in another cell. Webmineral names {1,1,1} too, but in the cell A2/a it is {-1,1,1} that gives the angle.',
    ],
    refs: ['hoffmann', 'dana', 'webmineral', 'bos'],
  },
  // after Hoffmann, Figs. 3.20 and 3.21, pp. 109–110: forms reconstructed from the figure, lattice chosen freely
  {
    id: 'pinacoidal', name: ['Triklin-pinakoidaler Kristall', 'Triclinic-pinacoidal crystal'], group: '-1',
    forms: [{ hkl: [0, 0, 1], r: 0.55 }, { hkl: [1, 0, 0], r: 1 }, { hkl: [0, 1, 0], r: 0.8 }, { hkl: [1, -1, 0], r: 0.95 }],
    note: [
      'Ein Modellkristall: Die Formen sind nach einer Lehrbuchabbildung rekonstruiert, das Gitter ist frei gewählt. Alle vier Formen sind Pinakoide: Das Inversionszentrum ist das einzige Symmetrieelement, jede Fläche hat nur ihre Gegenfläche als Partner.',
      'A model crystal: the forms are reconstructed from a textbook figure, the lattice is chosen freely. All four forms are pinacoids: the inversion centre is the only symmetry element, every face has only its opposite face as a partner.',
    ],
    refs: ['hoffmann', 'bos'],
  },
  // Hoffmann, pp. 125–127, Figs. 3.39–3.42 (“nano wine barrel”, distances 15, 8 and 11 Å)
  {
    id: 'magnesium', name: ['Magnesium', 'Magnesium'], formula: 'Mg', group: '6/mmm',
    lattice: { ca: 1.62 },
    forms: [{ hkl: [0, 0, 1], r: 15 }, { hkl: [1, 0, 0], r: 8 }, { hkl: [1, 0, 1], r: 11 }],
    note: [
      'Pinakoid, hexagonales Prisma und hexagonale Dipyramide bei c/a = 1,62. Hier sind auch die Abstände der Flächen vom Mittelpunkt vorgegeben: 15 Å für das Pinakoid, 8 Å für das Prisma und 11 Å für die Dipyramide. So entsteht die Gestalt, die Hoffmann „Nano-Weinfass“ nennt.',
      'Pinacoid, hexagonal prism and hexagonal dipyramid at c/a = 1.62. Here the distances of the faces from the centre are given too: 15 Å for the pinacoid, 8 Å for the prism and 11 Å for the dipyramid. This gives the shape that Hoffmann calls a “nano wine barrel”.',
    ],
    refs: ['hoffmann', 'bos'],
  },
  // Kleber et al., Fig. 1.70, pp. 70–71 (forms, indices, handedness); space group P3₁21; lattice: American Mineralogist
  // Crystal Structure Database, quartz, K. Kihara (1990), 298 K: a = 4.9137 Å, c = 5.4047 Å, rounded
  {
    id: 'quartz-left', name: ['Linksquarz', 'Left quartz'], formula: 'SiO₂', group: '321',
    lattice: { ca: 1.1 },
    // hexagonal prism m, positive rhombohedron r, negative rhombohedron z, left trigonal dipyramid s, left trapezohedron x
    forms: [{ hkl: [1, 0, 0], r: 1 }, { hkl: [1, 0, 1], r: 1.33 }, { hkl: [0, 1, 1], r: 1.44 }, { hkl: [2, -1, 1], r: 1.33 }, { hkl: [6, -1, 1], r: 1.12 }],
    note: [
      'Prisma, die beiden Rhomboeder {1,0,1} und {0,1,1}, dazu eine trigonale Dipyramide und ein Trapezoeder. Beim Linksquarz liegen die Flächen der Dipyramide und des Trapezoeders links von denen des Hauptrhomboeders {1,0,1}, wenn man mit c nach oben auf eine Prismenfläche blickt.\n\nDipyramide und Trapezoeder gibt es in der Punktgruppe 32 je als linke und rechte Form. Die beiden sind Spiegelbilder voneinander und durch keine Operation von 32 verknüpft; ein unverzwillingter Kristall zeigt nur eine davon. Das Trapezoeder ist schon für sich chiral, bei der Dipyramide bezeichnet links oder rechts nur die Lage zu {1,0,1}.\n\nRaumgruppe P3₁21, a = 4,91 Å, c = 5,40 Å.',
      'Prism, the two rhombohedra {1,0,1} and {0,1,1}, and in addition a trigonal dipyramid and a trapezohedron. In left quartz the faces of the dipyramid and of the trapezohedron lie to the left of those of the main rhombohedron {1,0,1}, looking at a prism face with c upwards.\n\nIn the point group 32 the dipyramid and the trapezohedron each occur as a left and a right form. The two are mirror images of each other and not related by any operation of 32; an untwinned crystal shows one of them only. The trapezohedron is chiral by itself, whereas for the dipyramid left and right only say where it lies next to {1,0,1}.\n\nSpace group P3₁21, a = 4.91 Å, c = 5.40 Å.',
    ],
    refs: ['kleber', 'bos', 'kihara'],
  },
  // Kleber et al., Fig. 1.70, pp. 70–71 (forms, indices, handedness); space group P3₂21; lattice as left quartz
  {
    id: 'quartz-right', name: ['Rechtsquarz', 'Right quartz'], formula: 'SiO₂', group: '321',
    lattice: { ca: 1.1 },
    forms: [{ hkl: [1, 0, 0], r: 1 }, { hkl: [1, 0, 1], r: 1.33 }, { hkl: [0, 1, 1], r: 1.44 }, { hkl: [1, 1, 1], r: 1.33 }, { hkl: [5, 1, 1], r: 1.12 }],
    note: [
      'Prisma, die beiden Rhomboeder {1,0,1} und {0,1,1}, dazu eine trigonale Dipyramide und ein Trapezoeder. Beim Rechtsquarz liegen die Flächen der Dipyramide und des Trapezoeders rechts von denen des Hauptrhomboeders {1,0,1}, wenn man mit c nach oben auf eine Prismenfläche blickt. Das Stereogramm ist das Spiegelbild des Linksquarzes.\n\nRaumgruppe P3₂21, a = 4,91 Å, c = 5,40 Å.',
      'Prism, the two rhombohedra {1,0,1} and {0,1,1}, and in addition a trigonal dipyramid and a trapezohedron. In right quartz the faces of the dipyramid and of the trapezohedron lie to the right of those of the main rhombohedron {1,0,1}, looking at a prism face with c upwards. The stereogram is the mirror image of that of left quartz.\n\nSpace group P3₂21, a = 4.91 Å, c = 5.40 Å.',
    ],
    refs: ['kleber', 'bos', 'kihara'],
  },
  // Borchardt-Ott & Sowa, Table 9.4 No. 19 (point group 3m); forms reconstructed from the figure, compared with
  // webmineral.com (schorl, R3m: a = 15.99 Å, c = 7.20 Å)
  {
    id: 'tourmaline', name: ['Turmalin', 'Tourmaline'], group: '3m1',
    lattice: { ca: 0.45 },
    // trigonal and hexagonal prism, two pyramids above, pedion and pyramid below
    forms: [{ hkl: [1, 0, 0], r: 1 }, { hkl: [1, 1, 0], r: 1.32 }, { hkl: [1, 0, 1], r: 1.8 }, { hkl: [0, 2, 1], r: 1.83 }, { hkl: [0, 0, -1], r: 1.84 }, { hkl: [1, 0, -1], r: 1.92 }],
    note: [
      'Turmalin ist hemimorph: Oben und unten treten verschiedene Formen auf, weil keine Operation von 3m die Richtung c in −c überführt (keine Spiegelebene ⊥ c, keine 2-zählige Achse ⊥ c, kein Inversionszentrum). Die 3-zählige Achse ist deshalb polar, und Turmalin ist pyroelektrisch.\n\nDie Formen sind nach einer Lehrbuchabbildung rekonstruiert und mit dem Gitter von Schörl gezeichnet: a = 15,99 Å, c = 7,20 Å.',
      'Tourmaline is hemimorphic: different forms occur above and below, because no operation of 3m takes the direction c to −c (no mirror plane ⊥ c, no 2-fold axis ⊥ c, no inversion centre). The 3-fold axis is therefore polar, and tourmaline is pyroelectric.\n\nThe forms are reconstructed from a textbook figure and drawn with the lattice of schorl: a = 15.99 Å, c = 7.20 Å.',
    ],
    refs: ['bos', 'webmineral'],
  },
];

export const exampleById = (id: unknown): Example | undefined => EXAMPLES.find((x) => x.id === id);
