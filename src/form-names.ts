// Names of the 47 crystal forms. English: the International Tables, Vol. A, Table 3.2.1.3, as symcrys gives them.
// German: Borchardt-Ott & Sowa, Kristallographie (2018), Fig. 15.2 and Tables 9.5–9.8, with a differing name of the
// International Tables in brackets, as in the app before.

import { t } from '@symcrys/app-kit/js/language.js';

import type { CrystalFormType } from 'symcrys';

export const GERMAN_FORM_NAMES: Record<CrystalFormType, string> = {
  Pedion: 'Pedion', Pinacoid: 'Pinakoid', Sphenoid: 'Sphenoid', RhombicDisphenoid: 'Rhombisches Disphenoid',
  RhombicPyramid: 'Rhombische Pyramide', RhombicPrism: 'Rhombisches Prisma', RhombicDipyramid: 'Rhombische Dipyramide',
  TetragonalPyramid: 'Tetragonale Pyramide', TetragonalDisphenoid: 'Tetragonales Disphenoid', TetragonalPrism: 'Tetragonales Prisma',
  TetragonalTrapezohedron: 'Tetragonales Trapezoeder', DitetragonalPyramid: 'Ditetragonale Pyramide',
  TetragonalScalenohedron: 'Tetragonales Skalenoeder', TetragonalDipyramid: 'Tetragonale Dipyramide',
  DitetragonalPrism: 'Ditetragonales Prisma', DitetragonalDipyramid: 'Ditetragonale Dipyramide', TrigonalPyramid: 'Trigonale Pyramide',
  TrigonalPrism: 'Trigonales Prisma', TrigonalTrapezohedron: 'Trigonales Trapezoeder', DitrigonalPyramid: 'Ditrigonale Pyramide',
  Rhombohedron: 'Rhomboeder', DitrigonalPrism: 'Ditrigonales Prisma', HexagonalPyramid: 'Hexagonale Pyramide',
  TrigonalDipyramid: 'Trigonale Dipyramide', HexagonalPrism: 'Hexagonales Prisma', DitrigonalScalenohedron: 'Ditrigonales Skalenoeder',
  HexagonalTrapezohedron: 'Hexagonales Trapezoeder', DihexagonalPyramid: 'Dihexagonale Pyramide',
  DitrigonalDipyramid: 'Ditrigonale Dipyramide', DihexagonalPrism: 'Dihexagonales Prisma', HexagonalDipyramid: 'Hexagonale Dipyramide',
  DihexagonalDipyramid: 'Dihexagonale Dipyramide', Tetrahedron: 'Tetraeder', Cube: 'Würfel (Hexaeder)', Octahedron: 'Oktaeder',
  PentagonTritetrahedron: 'Tetraedrisches Pentagondodekaeder (Tetartoid)', PentagonDodecahedron: 'Pentagondodekaeder (Pyritoeder)',
  TetragonTritetrahedron: 'Deltoiddodekaeder (Tetragon-Tritetraeder)', TrigonTritetrahedron: 'Tristetraeder (Trigon-Tritetraeder)',
  RhombDodecahedron: 'Rhombendodekaeder', Didodecahedron: 'Disdodekaeder (Diploid)',
  TrigonTrioctahedron: 'Trisoktaeder (Trigon-Trioktaeder)', TetragonTrioctahedron: 'Deltoidikositetraeder (Tetragon-Trioktaeder)',
  PentagonTrioctahedron: 'Pentagonikositetraeder (Gyroid)', Hexatetrahedron: 'Hexakistetraeder (Hexatetraeder)',
  Tetrahexahedron: 'Tetrakishexaeder (Tetrahexaeder)', Hexaoctahedron: 'Hexakisoktaeder (Hexaoktaeder)',
};

/** Name of a form in the language of the page. */
export function formName(form: { type: CrystalFormType, dome: boolean, name: string }): string {
  return t(form.dome ? 'Doma' : GERMAN_FORM_NAMES[form.type], form.name);
}
