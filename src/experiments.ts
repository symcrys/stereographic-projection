// Experiments of the units of “Learn”, step “Try”, and of the help page: guess first, then set the app with a button,
// compare and read the background. Only data (without DOM), loaded on demand. They stand in the order of the units
// (units.ts says which unit has which); the generated ones are in experiments-generated.ts.
// Every fixed experiment ends with its background. The statements are those of the sections of the notes named in `notes`,
// sources there; what the app shows is compared with its own calculation in tests/experiments.test.ts.

import { t } from '@symcrys/app-kit/js/language.js';
import { FACE_COUNT, POLE_COUNT } from './experiments-generated.ts';
import { hklHTML, hmHTML as hm } from './text.ts';

import type { Experiment, Step, Walkthrough } from '@symcrys/app-kit/js/walkthrough.js';

/** An experiment as the app has it: with mode and chapter, as the help page and the tests need them. */
export type AppExperiment = Experiment & { mode: 'group' | 'forms' | 'zones', chapter: number };

const face = (...hkl: number[]) => `(${hklHTML(hkl)})`;
const form = (...hkl: number[]) => `{${hklHTML(hkl)}}`;
const axis = (...uvw: number[]) => `[${hklHTML(uvw)}]`;
const choose = (symbol: string) => t(`${hm(symbol)} wählen`, `Choose ${hm(symbol)}`);
const YES_NO = [t('ja', 'yes'), t('nein', 'no')];

/** Last step: the background, which needs no guess and no button. */
const background = (notes: string, de: string, en: string): Step => ({
  question: t('<b>Hintergrund</b>', '<b>Background</b>'), explanation: t(de, en), notes,
});

const FIXED: (Walkthrough & { mode: AppExperiment['mode'], chapter: number })[] = [
  // ---------------------------------------------------------------- unit 1
  {
    id: 'axial-ratio', mode: 'forms', chapter: 1, title: t(`Ändert sich ${face(1, 1, 1)}, wenn <i>c</i>/<i>a</i> wächst?`, `Does ${face(1, 1, 1)} change when <i>c</i>/<i>a</i> grows?`),
    steps: [
      {
        question: t(`Die Dipyramide ${form(1, 1, 1)} in ${hm('4/mmm')} mit <i>c</i>/<i>a</i> = 1.`, `The dipyramid ${form(1, 1, 1)} in ${hm('4/mmm')} with <i>c</i>/<i>a</i> = 1.`),
        action: { text: t('<i>c</i>/<i>a</i> = 1 einstellen', 'Set <i>c</i>/<i>a</i> = 1'), hash: '#m=forms&g=4/mmm&f=1,1,1&ca=1&axes=1' },
        observation: t(`Die Normale von ${face(1, 1, 1)} steht 54,7° von der <i>c</i>-Achse weg.`, `The normal of ${face(1, 1, 1)} is 54.7° away from the <i>c</i> axis.`),
      },
      {
        question: t('Jetzt wird die <i>c</i>-Achse doppelt so lang, und die Flächen werden steiler. Bekommen sie andere Indizes?', 'Now the <i>c</i> axis becomes twice as long, and the faces become steeper. Do they get other indices?'),
        guess: YES_NO, correct: 1,
        start: '#m=forms&g=4/mmm&f=1,1,1&ca=1&axes=1', compare: ['<i>c</i>/<i>a</i> = 1', '<i>c</i>/<i>a</i> = 2'],
        action: { text: t('<i>c</i>/<i>a</i> = 2 einstellen', 'Set <i>c</i>/<i>a</i> = 2'), hash: '#m=forms&g=4/mmm&f=1,1,1&ca=2&axes=1' },
        observation: t(`Die Pole rücken nach aussen, die Normale steht jetzt 70,5° von <i>c</i> weg. Die Fläche heisst weiter ${face(1, 1, 1)}.`, `The poles move outwards, the normal is now 70.5° away from <i>c</i>. The face is still called ${face(1, 1, 1)}.`),
        explanation: t('Die Fläche schneidet jede Achse nach wie vor nach einer ganzen Achsenlänge; nur ist die Länge <i>c</i> jetzt grösser.', 'The face still cuts every axis after one whole axis length; only the length <i>c</i> is larger now.'),
        notes: 'indizes-gitter',
      },
      background('indizes-gitter',
        'Miller-Indizes messen in Einheiten der Kristallachsen. Ändert sich <i>c</i>/<i>a</i>, ändert sich der Massstab mit, und die Indizes bleiben. Deshalb braucht man für die Winkel zwischen den Flächen neben den Indizes auch das Gitter: Zwei tetragonale Kristalle mit denselben Formen haben im Allgemeinen verschiedene Winkel.',
        'Miller indices measure in units of the crystal axes. If <i>c</i>/<i>a</i> changes, the scale changes with it, and the indices stay. For the angles between the faces you therefore need the lattice as well as the indices: two tetragonal crystals with the same forms generally have different angles.'),
    ],
  },
  // ---------------------------------------------------------------- unit 2
  {
    id: 'rho-45', mode: 'group', chapter: 2, title: t('Wo liegt das Bild eines Pols bei ρ = 45°?', 'Where is the image of a pole at ρ = 45°?'),
    steps: [
      {
        question: t('Ein Pol liegt auf der Kugel genau auf halbem Weg zwischen Nordpol und Äquator, also bei ρ = 45°. Wie weit vom Mittelpunkt liegt sein Bild im Stereogramm?', 'On the sphere, a pole lies exactly halfway between the north pole and the equator, at ρ = 45°. How far from the centre is its image in the stereogram?'),
        guess: [t('41 % des Radius', '41% of the radius'), t('50 % des Radius', '50% of the radius'), t('71 % des Radius', '71% of the radius')], correct: 0,
        action: { text: t('Pol auf ρ = 45° setzen, mit Wulffschem Netz', 'Set the pole to ρ = 45°, with the Wulff net'), hash: '#m=group&g=1&rho=45&az=0&wulff=1' },
        observation: t('Das Bild liegt etwas näher am Mittelpunkt als am Rand, bei 41 % des Radius.', 'The image lies somewhat nearer to the centre than to the edge, at 41% of the radius.'),
        explanation: t('Projiziert wird vom Südpol aus. Der Abstand vom Mittelpunkt ist <i>R</i> · tan(ρ/2), hier tan 22,5° = 0,41.', 'The projection starts from the south pole. The distance from the centre is <i>R</i> · tan(ρ/2), here tan 22.5° = 0.41.'),
        notes: 'projizieren',
      },
      background('projizieren',
        'Gleiche Schritte in ρ werden im Stereogramm zum Rand hin länger: 10° sind dort fast doppelt so lang wie in der Mitte. Abstände im Stereogramm sind deshalb kein direktes Mass für Winkel. Dafür gibt es das Wulffsche Netz; seine Linien zeigen, wo gleiche Winkelschritte liegen.',
        'Equal steps in ρ become longer in the stereogram towards the edge: 10° are almost twice as long there as in the middle. Distances in the stereogram are therefore no direct measure of angles. That is what the Wulff net is for; its lines show where equal steps of the angle lie.'),
    ],
  },
  // ---------------------------------------------------------------- unit 3
  {
    id: 'normal-angle', mode: 'zones', chapter: 2, title: t('Welcher Winkel ist gemeint?', 'Which angle is meant?'),
    steps: [
      {
        question: t(`Am Oktaeder stossen die Flächen ${face(1, 1, 1)} und ${face(1, 1, -1)} an einer Kante zusammen, im Inneren mit einem Winkel von 109,5°. Wie weit liegen ihre Pole auseinander?`, `On the octahedron, the faces ${face(1, 1, 1)} and ${face(1, 1, -1)} meet in an edge, with an angle of 109.5° inside the crystal. How far apart are their poles?`),
        guess: [t('70,5°', '70.5°'), '90°', t('109,5°', '109.5°')], correct: 0,
        start: '#m=zones&g=m-3m&f=1,1,1', compare: [t('Oktaeder', 'Octahedron'), t('mit Messung', 'With the angle')],
        action: { text: t('Winkel zwischen den beiden Flächen messen', 'Measure the angle between the two faces'), hash: '#m=zones&g=m-3m&f=1,1,1&tool=angle&sel=1,1,1;1,1,-1' },
        observation: t('70,5° zwischen den Normalen. Die Kenndaten nennen beide Winkel.', '70.5° between the normals. The key data name both angles.'),
        explanation: t('Im Stereogramm stehen die Pole für die Flächennormalen. Normalenwinkel und Flächenwinkel ergänzen sich zu 180°: 180° − 109,5° = 70,5°.', 'In the stereogram the poles stand for the face normals. The angle between the normals and the angle between the faces add up to 180°: 180° − 109.5° = 70.5°.'),
        notes: 'koordinaten',
      },
      background('koordinaten',
        'Das Reflexionsgoniometer misst den Winkel zwischen den Normalen, denn es dreht den Kristall, bis eine Fläche nach der anderen das Licht reflektiert. Die Werte lassen sich deshalb unmittelbar ins Stereogramm eintragen. Vergleicht man Zahlen aus verschiedenen Quellen, muss man wissen, welcher der beiden Winkel gemeint ist.',
        'A reflecting goniometer measures the angle between the normals, since it turns the crystal until one face after the other reflects the light. The values can therefore be entered directly into the stereogram. When you compare numbers from different sources, you have to know which of the two angles is meant.'),
    ],
  },
  // ---------------------------------------------------------------- unit 4
  {
    id: 'rotoinversion', mode: 'group', chapter: 3, title: t(`Drehinversion ${hm('-4')} und ${hm('4/m')}`, `Rotoinversion ${hm('-4')} and ${hm('4/m')}`),
    steps: [
      {
        question: t(`Wie viele Pole erzeugt die Drehinversionsachse ${hm('-4')} aus einem Pol in allgemeiner Lage?`, `How many poles does the rotoinversion axis ${hm('-4')} generate from a pole in a general position?`),
        guess: ['2', '4', '8'], correct: 1,
        action: { text: choose('-4'), hash: '#m=group&g=-4' },
        observation: t('4 Pole, abwechselnd oben (Punkt) und unten (Kreis).', '4 poles, alternately above (dot) and below (circle).'),
        explanation: t('Jede Anwendung dreht um 90° und invertiert: Der Pol wechselt dabei die Halbkugel.', 'Each application rotates by 90° and inverts: the pole changes the hemisphere.'),
        notes: 'drehinversion',
      },
      {
        question: t(`Und ${hm('4/m')}, eine 4-zählige Drehachse mit Spiegelebene senkrecht dazu?`, `And ${hm('4/m')}, a fourfold rotation axis with a mirror plane perpendicular to it?`),
        guess: ['4', '8'], correct: 1,
        start: '#m=group&g=-4', compare: [hm('-4'), hm('4/m')],
        action: { text: choose('4/m'), hash: '#m=group&g=4/m' },
        observation: t('8 Pole: Um jeden Punkt liegt ein Kreis, das Spiegelbild in der unteren Halbkugel.', '8 poles: around every dot lies a circle, the mirror image in the lower hemisphere.'),
        explanation: t(`${hm('4/m')} hat 8 Operationen: die 4 von ${hm('-4')} und dazu die Drehungen um 90° und 270°, die Spiegelung ${hm('m')} und die Inversion ${hm('-1')}. Deshalb sind es doppelt so viele Pole.`, `${hm('4/m')} has 8 operations: the 4 of ${hm('-4')}, and in addition the rotations by 90° and 270°, the reflection ${hm('m')} and the inversion ${hm('-1')}. That is why there are twice as many poles.`),
        notes: 'drehinversion',
      },
      background('drehinversion',
        `Bei ${hm('-4')} sind Drehung und Inversion gekoppelt: Nur beide zusammen sind eine Symmetrieoperation, keine von ihnen für sich. In ${hm('4/m')} sind sie kombiniert: Jede gilt auch allein, und die Spiegelebene kommt dazu. Unter den fünf Drehinversionsachsen ist nur ${hm('-4')} nicht durch einfachere Elemente zu ersetzen: ${hm('-1')} ist die Inversion, ${hm('-2')} eine Spiegelung, ${hm('-3')} ist 3 und ${hm('-1')}, ${hm('-6')} ist ${hm('3/m')}.`,
        `In ${hm('-4')} rotation and inversion are coupled: only the two together are a symmetry operation, neither of them on its own. In ${hm('4/m')} they are combined: each also holds alone, and the mirror plane is added. Of the five rotoinversion axes only ${hm('-4')} cannot be replaced by simpler elements: ${hm('-1')} is the inversion, ${hm('-2')} a reflection, ${hm('-3')} is 3 and ${hm('-1')}, ${hm('-6')} is ${hm('3/m')}.`),
    ],
  },
  // ---------------------------------------------------------------- unit 5
  {
    id: 'order-432', mode: 'group', chapter: 3, title: t('Wie viele Operationen hat 432?', 'How many operations does 432 have?'),
    steps: [
      {
        question: t('432 hat 13 Drehachsen: drei 4-zählige, vier 3-zählige und sechs 2-zählige. Wie viele Symmetrieoperationen hat die Gruppe?', '432 has 13 rotation axes: three fourfold, four threefold and six twofold ones. How many symmetry operations does the group have?'),
        guess: ['13', '24', '48'], correct: 1,
        action: { text: choose('432'), hash: '#m=group&g=432' },
        observation: t('24 Pole aus einem Pol in allgemeiner Lage; die Kenndaten nennen die Ordnung 24.', '24 poles from a pole in a general position; the key data name the order 24.'),
        explanation: t('Eine <i>n</i>-zählige Achse trägt <i>n</i> − 1 Drehungen bei: 3 · 3 + 4 · 2 + 6 · 1 = 23. Dazu kommt die Identität, zusammen 24.', 'An <i>n</i>-fold axis contributes <i>n</i> − 1 rotations: 3 · 3 + 4 · 2 + 6 · 1 = 23. Together with the identity that makes 24.'),
        notes: 'punktgruppe',
      },
      background('punktgruppe',
        `Die Ordnung einer Gruppe zählt Operationen, nicht Symmetrieelemente. Sie ist auch die Flächenzahl der allgemeinen Form: So viele Bilder entstehen aus einer Fläche, deren Pol auf keinem Symmetrieelement liegt. 432 hat halb so viele Operationen wie ${hm('m-3m')}, die Gruppe des Würfels, nämlich genau deren Drehungen.`,
        `The order of a group counts operations, not symmetry elements. It is also the number of faces of the general form: that many images arise from a face whose pole lies on no symmetry element. 432 has half as many operations as ${hm('m-3m')}, the group of the cube, namely exactly its rotations.`),
    ],
  },
  {
    id: 'subgroup', mode: 'group', chapter: 3, title: t('Untergruppe oder nicht?', 'Subgroup or not?'),
    steps: [
      {
        question: t(`Die 6-zählige Achse von ${hm('6mm')} enthält eine 3-zählige. Ist 32 deshalb eine Untergruppe von ${hm('6mm')}?`, `The sixfold axis of ${hm('6mm')} contains a threefold one. Is 32 therefore a subgroup of ${hm('6mm')}?`),
        guess: YES_NO, correct: 1,
        action: { text: choose('6mm'), hash: '#m=group&g=6mm' },
        observation: t('Sechs Spiegelebenen durch die Achse, aber keine 2-zählige Achse in der Projektionsebene.', 'Six mirror planes through the axis, but no twofold axis in the projection plane.'),
        explanation: t(`32 braucht drei 2-zählige Achsen senkrecht zur 3-zähligen, und ${hm('6mm')} hat keine. Mit 3-zähliger Achse sind 3 und ${hm('3m')} Untergruppen von ${hm('6mm')}.`, `32 needs three twofold axes perpendicular to the threefold one, and ${hm('6mm')} has none. With a threefold axis, 3 and ${hm('3m')} are subgroups of ${hm('6mm')}.`),
        notes: 'punktgruppe',
      },
      {
        question: t('Zum Vergleich: das Symmetriegerüst von 32.', 'For comparison: the symmetry diagram of 32.'),
        start: '#m=group&g=6mm', compare: [hm('6mm'), '32'],
        action: { text: choose('32'), hash: '#m=group&g=321' },
        observation: t('Drei 2-zählige Achsen in der Projektionsebene, keine Spiegelebene.', 'Three twofold axes in the projection plane, no mirror plane.'),
      },
      background('punktgruppe',
        'Eine Untergruppe ist eine Teilmenge der Operationen, die für sich wieder eine Gruppe ist. Im Stereogramm erkennt man sie daran, dass ihr Symmetriegerüst ganz im Gerüst der grösseren Gruppe enthalten ist. Wichtig wird das bei Verzerrungen: Streckt man einen Kristall, kann seine Symmetrie auf eine Untergruppe sinken.',
        'A subgroup is a subset of the operations that is again a group by itself. In the stereogram you recognise it because its symmetry diagram is contained completely in that of the larger group. This matters for distortions: when a crystal is stretched, its symmetry can drop to a subgroup.'),
    ],
  },
  {
    id: 'metric', mode: 'forms', chapter: 3, title: t('Kubisch, wenn <i>c</i> = <i>a</i>?', 'Cubic if <i>c</i> = <i>a</i>?'),
    steps: [
      {
        question: t(`Eine Dipyramide ${form(1, 1, 1)} der Punktgruppe ${hm('4/mmm')} mit <i>c</i>/<i>a</i> = 1: Die drei Achsen sind gleich lang und stehen senkrecht aufeinander, die Pole liegen wie beim Oktaeder. Ist der Kristall damit kubisch?`, `A dipyramid ${form(1, 1, 1)} of the point group ${hm('4/mmm')} with <i>c</i>/<i>a</i> = 1: the three axes have the same length and are perpendicular to each other, and the poles lie as for the octahedron. Does that make the crystal cubic?`),
        guess: [t('ja', 'yes'), t('nein, er bleibt tetragonal', 'no, it stays tetragonal')], correct: 1,
        action: { text: t('<i>c</i>/<i>a</i> = 1, mit Flächenmuster', '<i>c</i>/<i>a</i> = 1, with the face pattern'), hash: '#m=forms&g=4/mmm&f=1,1,1&ca=1&pattern=1&bare=1' },
        observation: t('Das Symmetriegerüst hat eine 4-zählige Achse und keine 3-zähligen. Das Muster auf jeder Fläche hat nur eine Spiegelebene; die Punktgruppe bleibt tetragonal.', 'The symmetry diagram has one fourfold axis and no threefold ones. The pattern on every face has only one mirror plane; the point group stays tetragonal.'),
        explanation: t('Kubisch ist ein Kristall wegen der vier 3-zähligen Achsen entlang der Raumdiagonalen. Gleich lange Achsen allein machen ihn nicht kubisch.', 'A crystal is cubic because of the four threefold axes along the body diagonals. Axes of equal length alone do not make it cubic.'),
        notes: 'kristallsysteme',
      },
      {
        question: t(`Zum Vergleich das Oktaeder in ${hm('m-3m')}.`, `For comparison, the octahedron in ${hm('m-3m')}.`),
        start: '#m=forms&g=4/mmm&f=1,1,1&ca=1&pattern=1&bare=1', compare: [hm('4/mmm'), hm('m-3m')],
        action: { text: t('Oktaeder mit Flächenmuster', 'Octahedron with the face pattern'), hash: '#m=forms&g=m-3m&f=1,1,1&pattern=1&bare=1' },
        observation: t('Die Pole liegen gleich, aber das Gerüst hat vier 3-zählige Achsen, und das Muster auf jeder Fläche hat eine 3-zählige Achse und drei Spiegelebenen.', 'The poles lie in the same places, but the diagram has four threefold axes, and the pattern on every face has a threefold axis and three mirror planes.'),
      },
      background('kristallsysteme',
        'Das Kristallsystem folgt aus der Symmetrie, nicht aus den gemessenen Achsenlängen. Die Symmetrie schreibt vor, welche Achsen gleich lang sein müssen; im tetragonalen System sind das nur <i>a</i> und <i>b</i>. Ist dort auch <i>c</i> gleich lang, ist das ein Zufall, der keine neue Symmetrie bringt.',
        'The crystal system follows from the symmetry, not from the measured axis lengths. The symmetry prescribes which axes must have the same length; in the tetragonal system these are only <i>a</i> and <i>b</i>. If <i>c</i> has the same length there too, this is a coincidence that brings no new symmetry.'),
    ],
  },
  // ---------------------------------------------------------------- unit 6
  {
    id: 'above-below-222', mode: 'group', chapter: 4, title: t('Oben oder unten? (222)', 'Above or below? (222)'),
    steps: [
      {
        question: t('222 hat drei 2-zählige Achsen: eine senkrecht zur Projektionsebene, zwei in ihr. Der Ausgangspol liegt oben. Wo liegen die drei übrigen Pole?', '222 has three twofold axes: one perpendicular to the projection plane, two in it. The starting pole lies above. Where are the other three poles?'),
        guess: [t('alle oben', 'all above'), t('einer oben, zwei unten', 'one above, two below'), t('alle unten', 'all below')], correct: 1,
        action: { text: choose('222'), hash: '#m=group&g=222' },
        observation: t('4 Pole: zwei oben (Punkte), zwei unten (Kreise).', '4 poles: two above (dots), two below (circles).'),
        explanation: t('Die Drehung um die senkrechte Achse lässt den Pol oben. Die Drehungen um die beiden Achsen in der Projektionsebene bringen ihn auf die untere Halbkugel.', 'The rotation about the perpendicular axis leaves the pole above. The rotations about the two axes in the projection plane take it to the lower hemisphere.'),
        notes: 'abbilden',
      },
      background('abbilden',
        'Ob ein Element die Halbkugel wechselt, sieht man ihm im Stereogramm an. Oben bleibt der Pol bei einer senkrechten Drehachse und bei einer senkrechten Spiegelebene. Nach unten bringen ihn eine 2-zählige Achse oder eine Spiegelebene in der Projektionsebene und ein Inversionszentrum.',
        'In the stereogram you can see whether an element changes the hemisphere. The pole stays above with a perpendicular rotation axis and with a perpendicular mirror plane. A twofold axis or a mirror plane in the projection plane and an inversion centre take it below.'),
    ],
  },
  // ---------------------------------------------------------------- unit 7
  {
    id: 'inversion-2m', mode: 'group', chapter: 4, title: t(`${hm('2/m')} und die Inversion`, `${hm('2/m')} and the inversion`),
    steps: [
      {
        question: t(`${hm('2/m')} hat eine 2-zählige Drehachse und eine Spiegelebene senkrecht dazu. Wie viele Operationen hat die Gruppe?`, `${hm('2/m')} has a twofold rotation axis and a mirror plane perpendicular to it. How many operations does the group have?`),
        guess: ['2', '3', '4'], correct: 2,
        action: { text: t(`${hm('2/m')} mit Achse entlang <i>c</i> wählen`, `Choose ${hm('2/m')} with the axis along <i>c</i>`), hash: '#m=group&g=2/mc' },
        observation: t('4 Pole: an zwei gegenüberliegenden Stellen je ein Punkt in einem Kreis.', '4 poles: at two opposite places, a dot inside a circle each.'),
        explanation: t(`Zum Ausgangspol gehört ein Kreis genau gegenüber: die Inversion ${hm('-1')}. Sie entsteht, wenn man 2 und ${hm('m')} nacheinander ausführt. Die vier Operationen sind 1, 2, ${hm('m')} und ${hm('-1')}.`, `The starting pole has a circle exactly opposite: the inversion ${hm('-1')}. It arises when 2 and ${hm('m')} are carried out one after the other. The four operations are 1, 2, ${hm('m')} and ${hm('-1')}.`),
        notes: 'symmetriesaetze',
      },
      background('symmetriesaetze',
        `Das ist der Symmetriesatz I: Eine geradzählige Drehachse und eine Spiegelebene senkrecht dazu erzeugen ein Inversionszentrum. ${hm('2/m')}, ${hm('4/m')} und ${hm('6/m')} sind deshalb zentrosymmetrisch, ohne dass das Symbol ${hm('-1')} nennt. Bei einer 3-zähligen Achse gilt der Satz nicht: 3 mit ${hm('m')} senkrecht dazu ist ${hm('-6')}, und ${hm('-6')} hat kein Inversionszentrum.`,
        `This is symmetry theorem I: an even-fold rotation axis and a mirror plane perpendicular to it generate an inversion centre. ${hm('2/m')}, ${hm('4/m')} and ${hm('6/m')} are therefore centrosymmetric, although the symbol does not name ${hm('-1')}. For a threefold axis the theorem does not hold: 3 with ${hm('m')} perpendicular to it is ${hm('-6')}, and ${hm('-6')} has no inversion centre.`),
    ],
  },
  // ---------------------------------------------------------------- unit 8
  {
    id: 'mirrors-of-3bar', mode: 'group', chapter: 4, title: t(`Hat ${hm('-3')} Spiegelebenen?`, `Does ${hm('-3')} have mirror planes?`),
    steps: [
      {
        question: t(`Die 6 Pole von ${hm('-3')} bilden ein Sechseck, abwechselnd oben und unten; dieses Polmuster ist spiegelsymmetrisch. Hat ${hm('-3')} Spiegelebenen?`, `The 6 poles of ${hm('-3')} form a hexagon, alternately above and below; this pattern of poles is mirror-symmetric. Does ${hm('-3')} have mirror planes?`),
        guess: YES_NO, correct: 1,
        action: { text: choose('-3'), hash: '#m=group&g=-3' },
        observation: t(`Das Symmetriegerüst zeigt nur die ${hm('-3')}-Achse in der Mitte, keine Spiegelebene.`, `The symmetry diagram shows only the ${hm('-3')} axis in the centre, no mirror plane.`),
        explanation: t(`${hm('-3')} hat 6 Operationen: die Identität, zwei Drehungen um 120°, die Inversion und zwei Drehinversionen. Keine davon ist eine Spiegelung.`, `${hm('-3')} has 6 operations: the identity, two rotations by 120°, the inversion and two rotoinversions. None of them is a reflection.`),
        notes: 'speziell',
      },
      {
        question: t(`Wie viele Pole ergibt derselbe Ausgangspol in ${hm('-3m')}, das Spiegelebenen hat?`, `How many poles does the same starting pole give in ${hm('-3m')}, which has mirror planes?`),
        guess: ['6', '12'], correct: 1,
        start: '#m=group&g=-3', compare: [hm('-3'), hm('-3m')],
        action: { text: choose('-3m'), hash: '#m=group&g=-3m1' },
        observation: t('12 Pole.', '12 poles.'),
        explanation: t(`${hm('-3m')} hat 12 Operationen. Hätte ${hm('-3')} Spiegelebenen, ergäbe ein Pol in allgemeiner Lage auch dort 12 Pole.`, `${hm('-3m')} has 12 operations. If ${hm('-3')} had mirror planes, a pole in a general position would give 12 poles there too.`),
        notes: 'bahn',
      },
      background('speziell',
        `Die Pole einer einzigen Form können symmetrischer liegen als die Punktgruppe: Das Muster von ${hm('-3')} gleicht dem eines Rhomboeders, und ein Rhomboeder hat für sich die Symmetrie ${hm('-3m')}. Aus einer Form allein lässt sich die Punktgruppe deshalb nicht immer ablesen. Sicher wird der Schluss erst, wenn mehrere Formen zusammen oder die Symmetrie der Flächen die höhere Symmetrie ausschliessen.`,
        `The poles of a single form can lie more symmetrically than the point group: the pattern of ${hm('-3')} is that of a rhombohedron, and a rhombohedron by itself has the symmetry ${hm('-3m')}. So the point group cannot always be read off from one form alone. The conclusion is only safe when several forms together, or the symmetry of the faces, rule out the higher symmetry.`),
    ],
  },
  // ---------------------------------------------------------------- unit 9
  {
    id: 'symbol-432', mode: 'group', chapter: 5, title: t('Was bedeutet die 3 in 432?', 'What does the 3 in 432 mean?'),
    steps: [
      {
        question: t('Wofür steht die 3 im Symbol 432?', 'What does the 3 in the symbol 432 stand for?'),
        guess: [t('eine 3-zählige Achse entlang <i>c</i>', 'one threefold axis along <i>c</i>'), t('vier 3-zählige Achsen entlang der Raumdiagonalen', 'four threefold axes along the body diagonals'), t('drei 3-zählige Achsen entlang <i>a</i>, <i>b</i> und <i>c</i>', 'three threefold axes along <i>a</i>, <i>b</i> and <i>c</i>')], correct: 1,
        action: { text: t('432 wählen, in 3D nur die 2. Blickrichtung', 'Choose 432, in 3D only the 2nd viewing direction'), hash: '#m=group&g=432&hide=1,3' },
        observation: t('In 3D bleiben vier 3-zählige Achsen entlang der Raumdiagonalen; im Stereogramm haben sie die Farbe der 2. Blickrichtung.', 'In 3D four threefold axes along the body diagonals remain; in the stereogram they have the colour of the 2nd viewing direction.'),
        explanation: t('Jede Stelle des Symbols gehört zu einer Blickrichtung, kubisch der Reihe nach ⟨100⟩, ⟨111⟩ und ⟨110⟩. Die 3 an zweiter Stelle steht für die Achsen entlang ⟨111⟩.', 'Every position of the symbol belongs to a viewing direction, in cubic groups ⟨100⟩, ⟨111⟩ and ⟨110⟩ in this order. The 3 in the second position stands for the axes along ⟨111⟩.'),
        notes: 'symbol',
      },
      background('symbol',
        'Welche Richtung zu welcher Stelle gehört, hängt vom Kristallsystem ab. Darum ist die Reihenfolge wichtig: In 32 steht die 3 an erster Stelle, entlang der Hauptachse, und die Gruppe ist trigonal. In 23 steht sie an zweiter Stelle, entlang der Raumdiagonalen, und die Gruppe ist kubisch. Gleichwertige Achsen nennt das Symbol nur einmal.',
        'Which direction belongs to which position depends on the crystal system. That is why the order matters: in 32 the 3 is in the first position, along the main axis, and the group is trigonal. In 23 it is in the second position, along the body diagonals, and the group is cubic. The symbol names equivalent axes only once.'),
    ],
  },
  // ---------------------------------------------------------------- unit 10
  {
    id: 'chiral', mode: 'group', chapter: 5, title: t('Chiral trotz viel Symmetrie', 'Chiral in spite of much symmetry'),
    steps: [
      {
        question: t('422 hat 8 Operationen. Färbt man die Pole nach Händigkeit, wie viele haben die Händigkeit des Ausgangspols?', '422 has 8 operations. If you colour the poles by handedness, how many have the handedness of the starting pole?'),
        guess: [t('alle 8', 'all 8'), '4', '1'], correct: 0,
        action: { text: t('422, Pole nach Händigkeit gefärbt', '422, poles coloured by handedness'), hash: '#m=group&g=422&hands=1' },
        observation: t('Alle 8 Pole in derselben Farbe.', 'All 8 poles in the same colour.'),
        explanation: t('422 enthält nur Drehungen, und eine Drehung erhält die Händigkeit.', '422 contains only rotations, and a rotation keeps the handedness.'),
        notes: 'eigenschaften',
      },
      {
        question: t('Und 432, mit 24 Operationen?', 'And 432, with 24 operations?'),
        guess: [t('alle 24', 'all 24'), '12', '1'], correct: 0,
        action: { text: t('432, Pole nach Händigkeit gefärbt', '432, poles coloured by handedness'), hash: '#m=group&g=432&hands=1' },
        observation: t('Alle 24 Pole in derselben Farbe.', 'All 24 poles in the same colour.'),
        explanation: t('Auch 432 enthält nur Drehungen. Viel Symmetrie und Chiralität schliessen sich nicht aus.', '432 too contains only rotations. Much symmetry and chirality do not exclude each other.'),
        notes: 'eigenschaften',
      },
      {
        question: t(`Und ${hm('4/mmm')}, mit 16 Operationen?`, `And ${hm('4/mmm')}, with 16 operations?`),
        guess: [t('alle 16', 'all 16'), '8', '4'], correct: 1,
        action: { text: t(`${hm('4/mmm')}, Pole nach Händigkeit gefärbt`, `${hm('4/mmm')}, poles coloured by handedness`), hash: '#m=group&g=4/mmm&hands=1' },
        observation: t('8 Pole in der Farbe des Ausgangspols, 8 in der anderen.', '8 poles in the colour of the starting pole, 8 in the other.'),
        explanation: t('Die 8 Drehungen, die Identität mitgezählt, erhalten die Händigkeit. Die 8 Spiegelungen, Drehinversionen und die Inversion erzeugen Spiegelbilder.', 'The 8 rotations, counting the identity, keep the handedness. The 8 reflections, rotoinversions and the inversion produce mirror images.'),
        notes: 'eigenschaften',
      },
      background('eigenschaften',
        'Punktgruppen, die nur Drehungen enthalten, heissen enantiomorph oder chiral; es sind 11 von 32. Ein Kristall einer solchen Gruppe und sein Spiegelbild lassen sich durch keine Drehung zur Deckung bringen. Deshalb kann es ihn in einer Links- und einer Rechtsform geben, wie beim Quarz, und er kann die Ebene von polarisiertem Licht drehen.',
        'Point groups that contain only rotations are called enantiomorphous or chiral; they are 11 of 32. A crystal of such a group and its mirror image cannot be brought into coincidence by any rotation. It can therefore occur in a left and a right form, as with quartz, and it can rotate the plane of polarised light.'),
    ],
  },
  {
    id: 'laue', mode: 'group', chapter: 5, title: t(`Die Laue-Klasse von ${hm('-4')}`, `The Laue class of ${hm('-4')}`),
    steps: [
      {
        question: t(`Nimmt man zu einer Punktgruppe die Inversion hinzu, erhält man ihre Laue-Klasse. Zu welcher gehört ${hm('-4')}?`, `If you add the inversion to a point group, you get its Laue class. To which one does ${hm('-4')} belong?`),
        guess: [hm('-4'), hm('4/m'), hm('4/mmm')], correct: 1,
        action: { text: choose('-4'), hash: '#m=group&g=-4' },
        observation: t(`Die Kenndaten nennen die Laue-Klasse ${hm('4/m')}.`, `The key data name the Laue class ${hm('4/m')}.`),
        explanation: t(`Zu jedem der 4 Pole kommt der Gegenpol hinzu, zusammen 8: das Polmuster von ${hm('4/m')}. Auch 4 und ${hm('4/m')} selbst gehören zu dieser Laue-Klasse.`, `Each of the 4 poles gets its opposite pole, together 8: the pattern of poles of ${hm('4/m')}. 4 and ${hm('4/m')} itself belong to this Laue class too.`),
        notes: 'eigenschaften',
      },
      background('eigenschaften',
        `Die 32 Punktgruppen verteilen sich auf 11 Laue-Klassen. Wichtig sind sie für die Beugung: Röntgenstrahlen liefern meist ein zentrosymmetrisches Beugungsbild, auch wenn der Kristall kein Inversionszentrum hat. Aus seiner Symmetrie erfährt man deshalb in der Regel nur die Laue-Klasse; ob 4, ${hm('-4')} oder ${hm('4/m')} vorliegt, müssen andere Messungen zeigen.`,
        `The 32 point groups fall into 11 Laue classes. They matter for diffraction: X-rays mostly give a centrosymmetric diffraction pattern, even if the crystal has no inversion centre. From its symmetry you therefore usually learn only the Laue class; whether it is 4, ${hm('-4')} or ${hm('4/m')} has to be shown by other measurements.`),
    ],
  },
  // ---------------------------------------------------------------- unit 11
  {
    id: 'prism-pyramid', mode: 'forms', chapter: 6, title: t('Prisma, Pyramide, Dipyramide', 'Prism, pyramid, dipyramid'),
    steps: [
      {
        question: t('Wo liegen im Stereogramm die Pole eines tetragonalen Prismas?', 'Where in the stereogram are the poles of a tetragonal prism?'),
        guess: [t('auf dem Grundkreis', 'on the primitive circle'), t('nur in der oberen Halbkugel', 'only in the upper hemisphere'), t('oben und unten', 'above and below')], correct: 0,
        action: { text: t('Tetragonales Prisma zeigen', 'Show the tetragonal prism'), hash: '#m=forms&g=4/mmm&f=1,0,0&open=1' },
        observation: t('Auf dem Grundkreis.', 'On the primitive circle.'),
        explanation: t('Die Flächen sind parallel zur 4-zähligen Achse, ihre Normalen liegen in der Äquatorebene.', 'The faces are parallel to the fourfold axis, their normals lie in the equatorial plane.'),
        notes: 'form',
      },
      {
        question: t(`Und die Pole der tetragonalen Pyramide ${form(1, 1, 1)} in ${hm('4mm')}?`, `And the poles of the tetragonal pyramid ${form(1, 1, 1)} in ${hm('4mm')}?`),
        guess: [t('auf dem Grundkreis', 'on the primitive circle'), t('nur in der oberen Halbkugel', 'only in the upper hemisphere'), t('oben und unten', 'above and below')], correct: 1,
        start: '#m=forms&g=4/mmm&f=1,0,0&ca=1&open=1', compare: [t('Prisma', 'Prism'), t('Pyramide', 'Pyramid')],
        action: { text: t('Tetragonale Pyramide zeigen', 'Show the tetragonal pyramid'), hash: '#m=forms&g=4mm&f=1,1,1&open=1' },
        observation: t('Nur oben (Punkte).', 'Only above (dots).'),
        explanation: t(`Keine Operation von ${hm('4mm')} kehrt die Achse um. Die Pyramide ${form(1, 1, 1)} liegt ganz oben, ${form(1, 1, -1)} läge ganz unten.`, `No operation of ${hm('4mm')} reverses the axis. The pyramid ${form(1, 1, 1)} lies entirely above, ${form(1, 1, -1)} would lie entirely below.`),
        notes: 'form',
      },
      {
        question: t(`Und die Pole der tetragonalen Dipyramide ${form(1, 1, 1)} in ${hm('4/mmm')}?`, `And the poles of the tetragonal dipyramid ${form(1, 1, 1)} in ${hm('4/mmm')}?`),
        guess: [t('auf dem Grundkreis', 'on the primitive circle'), t('nur in der oberen Halbkugel', 'only in the upper hemisphere'), t('oben und unten', 'above and below')], correct: 2,
        start: '#m=forms&g=4mm&f=1,1,1&ca=1&open=1', compare: [t('Pyramide', 'Pyramid'), t('Dipyramide', 'Dipyramid')],
        action: { text: t('Tetragonale Dipyramide zeigen', 'Show the tetragonal dipyramid'), hash: '#m=forms&g=4/mmm&f=1,1,1' },
        observation: t('Oben und unten: Um jeden Punkt liegt ein Kreis.', 'Above and below: around every dot lies a circle.'),
        explanation: t('Die Spiegelebene senkrecht zur Achse bildet die obere Pyramide auf die untere ab.', 'The mirror plane perpendicular to the axis maps the upper pyramid onto the lower one.'),
        notes: 'form',
      },
      background('form',
        'Prisma und Pyramide sind offene Formen: Allein umschliessen sie keinen Raum. An einem Kristall treten sie deshalb immer zusammen mit anderen Formen auf, das Prisma zum Beispiel mit einem Pinakoid oben und unten. Die Dipyramide ist geschlossen und kann für sich allein einen Kristall begrenzen.',
        'Prism and pyramid are open forms: on their own they do not enclose a space. On a crystal they therefore always occur together with other forms, the prism for example with a pinacoid at the top and bottom. The dipyramid is closed and can bound a crystal by itself.'),
    ],
  },
  {
    id: 'face-symmetry', mode: 'forms', chapter: 6, title: t('Gleiche Form, andere Flächensymmetrie', 'Same form, different face symmetry'),
    steps: [
      {
        question: t(`Der Würfel kommt in allen fünf kubischen Punktgruppen vor, seine Pole liegen immer gleich. Zuerst der Würfel in ${hm('m-3m')}; ein Muster auf jeder Fläche zeigt ihre Symmetrie.`, `The cube occurs in all five cubic point groups, and its poles always lie in the same places. First the cube in ${hm('m-3m')}; a pattern on every face shows its symmetry.`),
        action: { text: t(`Würfel in ${hm('m-3m')} mit Flächenmuster`, `Cube in ${hm('m-3m')} with the face pattern`), hash: '#m=forms&g=m-3m&f=1,0,0&pattern=1&bare=1' },
        observation: t('Das Muster auf jeder Fläche hat eine 4-zählige Achse und Spiegelebenen.', 'The pattern on every face has a fourfold axis and mirror planes.'),
      },
      {
        question: t(`Hat der Würfel in 23 dieselbe Flächensymmetrie wie in ${hm('m-3m')}?`, `Does the cube in 23 have the same face symmetry as in ${hm('m-3m')}?`),
        guess: YES_NO, correct: 1,
        start: '#m=forms&g=m-3m&f=1,0,0&pattern=1&bare=1', compare: [hm('m-3m'), '23'],
        action: { text: t('Würfel in 23 mit Flächenmuster', 'Cube in 23 with the face pattern'), hash: '#m=forms&g=23&f=1,0,0&pattern=1&bare=1' },
        observation: t('Das Muster hat nur noch eine 2-zählige Achse. Die Pole liegen wie vorher.', 'The pattern now has only a twofold axis. The poles lie as before.'),
        explanation: t(`Entlang ⟨100⟩ hat ${hm('m-3m')} 4-zählige Achsen mit Spiegelebenen, 23 dagegen nur 2-zählige Achsen.`, `Along ⟨100⟩, ${hm('m-3m')} has fourfold axes with mirror planes, but 23 has only twofold axes.`),
        notes: 'allgemein',
      },
      background('allgemein',
        'Die Flächensymmetrie ist die Symmetrie, die eine einzelne Fläche innerhalb der Punktgruppe noch hat. Der Gestalt des Würfels sieht man sie nicht an, die Form allein legt die Punktgruppe also nicht fest. An wirklichen Kristallen verrät sie sich zum Beispiel an Ätzfiguren oder an einer Streifung der Flächen.',
        'The face symmetry is the symmetry that a single face still has within the point group. You cannot see it in the shape of the cube, so the form alone does not fix the point group. On real crystals it shows, for example, in etch figures or in a striation of the faces.'),
    ],
  },
  // ---------------------------------------------------------------- unit 12
  {
    id: 'cube-along-111', mode: 'forms', chapter: 6, title: t(`Würfel mit ${axis(1, 1, 1)} senkrecht`, `Cube with ${axis(1, 1, 1)} upright`),
    steps: [
      {
        question: t(`Der Würfel wird so gedreht, dass die Raumdiagonale ${axis(1, 1, 1)} senkrecht zur Projektionsebene steht. Welche Zähligkeit hat die Achse in der Mitte des Stereogramms?`, `The cube is turned so that the body diagonal ${axis(1, 1, 1)} is perpendicular to the projection plane. What is the order of the axis in the centre of the stereogram?`),
        guess: ['4', '3', '2'], correct: 1,
        // without the symmetry elements: their symbols would name the order of the axis
        start: '#m=forms&g=m-3m&f=1,0,0&elements=0', compare: [t(`${axis(0, 0, 1)} senkrecht`, `${axis(0, 0, 1)} upright`), t(`${axis(1, 1, 1)} senkrecht`, `${axis(1, 1, 1)} upright`)],
        action: { text: t(`Würfel mit ${axis(1, 1, 1)} senkrecht zeigen`, `Show the cube with ${axis(1, 1, 1)} upright`), hash: '#m=forms&g=m-3m&f=1,0,0&proj=111' },
        observation: t(`In der Mitte eine ${hm('-3')}-Achse. Drei Würfelpole liegen oben, drei unten dazwischen, alle gleich weit von der Mitte.`, `A ${hm('-3')} axis in the centre. Three poles of the cube lie above, three below in between, all at the same distance from the centre.`),
        explanation: t(`Entlang der Raumdiagonalen hat der Würfel ${hm('-3')}-Achsen. Die Pole der Würfelflächen liegen 54,7° von ihnen entfernt.`, `The cube has ${hm('-3')} axes along its body diagonals. The poles of the cube faces are 54.7° away from them.`),
        notes: 'lage',
      },
      background('lage',
        `Gleicher Kristall, andere Projektionsrichtung: Das Stereogramm sieht anders aus, aber die Winkel zwischen den Polen und die Punktgruppe bleiben. Man wählt die Richtung so, dass die Symmetrie sichtbar wird, die einen interessiert: mit ${axis(0, 0, 1)} die 4-zählige, mit ${axis(1, 1, 1)} die 3-zählige, mit ${axis(1, 1, 0)} die 2-zählige.`,
        `Same crystal, different projection direction: the stereogram looks different, but the angles between the poles and the point group stay. You choose the direction so that the symmetry you are interested in becomes visible: with ${axis(0, 0, 1)} the fourfold, with ${axis(1, 1, 1)} the threefold, with ${axis(1, 1, 0)} the twofold.`),
    ],
  },
  // ---------------------------------------------------------------- unit 13
  {
    id: 'zone-axis', mode: 'zones', chapter: 7, title: t('Zone und Zonenachse', 'Zone and zone axis'),
    steps: [
      {
        question: t(`Welche Flächen des Galenits gehören zur Zone ${axis(0, 0, 1)}?`, `Which faces of galena belong to the zone ${axis(0, 0, 1)}?`),
        guess: [t(`die Flächen parallel zu ${axis(0, 0, 1)}`, `the faces parallel to ${axis(0, 0, 1)}`), t(`die Flächen senkrecht zu ${axis(0, 0, 1)}`, `the faces perpendicular to ${axis(0, 0, 1)}`), t(`die Flächen mit Pol nahe ${axis(0, 0, 1)}`, `the faces with a pole near ${axis(0, 0, 1)}`)], correct: 0,
        start: '#m=zones&g=m-3m&ex=galena', compare: [t('ohne Zone', 'Without zone'), t('mit Zone', 'With zone')],
        action: { text: t(`Zone ${axis(0, 0, 1)} zeigen`, `Show the zone ${axis(0, 0, 1)}`), hash: '#m=zones&g=m-3m&ex=galena&zone=0,0,1' },
        observation: t(`Der Zonenkreis ist der Grundkreis. Auf ihm liegen 8 Pole: 4 von ${form(1, 0, 0)} und 4 von ${form(1, 1, 0)}.`, `The zone circle is the primitive circle. On it lie 8 poles: 4 of ${form(1, 0, 0)} and 4 of ${form(1, 1, 0)}.`),
        explanation: t('Die Normalen dieser Flächen stehen senkrecht auf der Zonenachse, also liegen ihre Pole auf einem Grosskreis.', 'The normals of these faces are perpendicular to the zone axis, so their poles lie on a great circle.'),
        notes: 'zone',
      },
      {
        question: t(`Liegen ${face(0, 0, 1)}, ${face(1, 1, 0)} und ${face(1, 1, 1)} in einer gemeinsamen Zone?`, `Do ${face(0, 0, 1)}, ${face(1, 1, 0)} and ${face(1, 1, 1)} lie in a common zone?`),
        guess: YES_NO, correct: 0,
        start: '#m=zones&g=m-3m&ex=galena', compare: [t('ohne Zone', 'Without zone'), t('mit Zone', 'With zone')],
        action: { text: t(`Zone durch ${face(0, 0, 1)} und ${face(1, 1, 0)} zeigen`, `Show the zone through ${face(0, 0, 1)} and ${face(1, 1, 0)}`), hash: '#m=zones&g=m-3m&ex=galena&sel=0,0,1;1,1,0&zone=-1,1,0' },
        observation: t(`Alle drei liegen auf dem Zonenkreis von ${axis(-1, 1, 0)}, einer Geraden durch die Mitte.`, `All three lie on the zone circle of ${axis(-1, 1, 0)}, a straight line through the centre.`),
        explanation: t('Ein Grosskreis durch die Projektionsrichtung erscheint im Stereogramm als Gerade.', 'A great circle through the projection direction appears in the stereogram as a straight line.'),
        notes: 'zonenkreis',
      },
      background('zone',
        `Am Kristall erkennt man eine Zone an parallelen Kanten; ihre Richtung ist die Zonenachse. Schon zwei nicht parallele Flächen legen eine Zone fest. Ob eine weitere Fläche dazugehört, kann man ohne Zeichnung prüfen: Für jede Fläche der Zone [<i>uvw</i>] ist <i>hu</i> + <i>kv</i> + <i>lw</i> = 0.`,
        `On the crystal you recognise a zone by parallel edges; their direction is the zone axis. Two faces that are not parallel already fix a zone. Whether another face belongs to it can be checked without a drawing: for every face of the zone [<i>uvw</i>], <i>hu</i> + <i>kv</i> + <i>lw</i> = 0.`),
    ],
  },
  // ---------------------------------------------------------------- unit 14
  {
    id: 'axis-and-normal', mode: 'forms', chapter: 7, title: t(`Liegt der Pol von ${face(0, 0, 1)} auf der <i>c</i>-Achse?`, `Is the pole of ${face(0, 0, 1)} on the <i>c</i> axis?`),
    steps: [
      {
        question: t(`Ein trikliner Kristall wird entlang der <i>c</i>-Achse projiziert; sie durchstösst das Stereogramm in der Mitte. Liegt der Pol der Fläche ${face(0, 0, 1)} ebenfalls in der Mitte?`, `A triclinic crystal is projected along the <i>c</i> axis, which meets the stereogram in the centre. Is the pole of the face ${face(0, 0, 1)} in the centre too?`),
        guess: [t('ja', 'yes'), t('nein, daneben', 'no, beside it')], correct: 1,
        action: { text: t('Triklinen Kristall mit Kristallachsen zeigen', 'Show a triclinic crystal with the crystal axes'), hash: '#m=forms&g=-1&ex=pinacoidal&axes=1' },
        observation: t(`Die <i>c</i>-Achse liegt in der Mitte, der Pol von ${face(0, 0, 1)} rund 15,5° daneben. Auch die <i>b</i>-Achse und der Pol von ${face(0, 1, 0)} liegen nicht aufeinander.`, `The <i>c</i> axis is in the centre, the pole of ${face(0, 0, 1)} about 15.5° beside it. The <i>b</i> axis and the pole of ${face(0, 1, 0)} do not coincide either.`),
        explanation: t(`${face(0, 0, 1)} ist parallel zu <i>a</i> und <i>b</i>, ihre Normale steht also senkrecht auf beiden. Die <i>c</i>-Achse tut das nur, wenn α = β = 90° ist; hier sind α = 82° und β = 104°.`, `${face(0, 0, 1)} is parallel to <i>a</i> and <i>b</i>, so its normal is perpendicular to both. The <i>c</i> axis is so only if α = β = 90°; here α = 82° and β = 104°.`),
        notes: 'nichtkubisch',
      },
      background('nichtkubisch',
        `[<i>uvw</i>] bezeichnet eine Richtung im Gitter, (<i>hkl</i>) eine Fläche. Dass die Richtung und die Flächennormale mit denselben Zahlen zusammenfallen, gilt nur im kubischen System für alle Indizes. Sonst kommt es nur in Sonderfällen vor, zum Beispiel bei ${axis(0, 0, 1)} und ${face(0, 0, 1)} im tetragonalen System.`,
        `[<i>uvw</i>] denotes a direction in the lattice, (<i>hkl</i>) a face. That the direction and the face normal with the same numbers coincide holds for all indices only in the cubic system. Otherwise it happens only in special cases, for example with ${axis(0, 0, 1)} and ${face(0, 0, 1)} in the tetragonal system.`),
    ],
  },
  // ---------------------------------------------------------------- unit 15
  {
    id: 'face-distance', mode: 'forms', chapter: 8, title: t('Andere Gestalt, andere Pole?', 'Another shape, other poles?'),
    steps: [
      {
        question: t('Ein Galenitkristall mit grossen Oktaederflächen.', 'A galena crystal with large octahedron faces.'),
        action: { text: t('Galenit mit grossem Oktaeder zeigen', 'Show galena with a large octahedron'), hash: '#m=forms&g=m-3m&ex=galena&dist=1,0.8,1&bare=1' },
        observation: t('Im Stereogramm liegen die Pole von Würfel, Oktaeder und Rhombendodekaeder.', 'The stereogram shows the poles of cube, octahedron and rhombic dodecahedron.'),
      },
      {
        question: t('Jetzt rücken die Oktaederflächen nach aussen und werden kleiner. Wandern ihre Pole?', 'Now the octahedron faces move outwards and become smaller. Do their poles move?'),
        guess: YES_NO, correct: 1,
        start: '#m=forms&g=m-3m&ex=galena&dist=1,0.8,1&bare=1', compare: [t('Oktaeder gross', 'Large octahedron'), t('klein', 'Small')],
        action: { text: t('Oktaeder weiter aussen', 'Octahedron further out'), hash: '#m=forms&g=m-3m&ex=galena&dist=1,1.05,1&bare=1' },
        observation: t('Der Kristall sieht anders aus, das Stereogramm ist gleich geblieben.', 'The crystal looks different, the stereogram has stayed the same.'),
        explanation: t('Ein Pol zeigt nur, wohin eine Fläche gerichtet ist, nicht, wie gross sie ist oder wie weit aussen sie liegt.', 'A pole only shows which way a face points, not how large it is or how far out it lies.'),
        notes: 'habitus-stereo',
      },
      {
        question: t('Und wenn die Oktaederflächen noch weiter nach aussen rücken?', 'And if the octahedron faces move out even further?'),
        guess: [t('Das Stereogramm bleibt gleich', 'The stereogram stays the same'), t('Acht Pole verschwinden', 'Eight poles disappear')], correct: 1,
        start: '#m=forms&g=m-3m&ex=galena&dist=1,1.05,1&bare=1', compare: [t('Oktaeder klein', 'Small octahedron'), t('verschwunden', 'Gone')],
        action: { text: t('Oktaeder noch weiter aussen', 'Octahedron further out still'), hash: '#m=forms&g=m-3m&ex=galena&dist=1,1.2,1&bare=1' },
        observation: t('Die Oktaederflächen sind vom Kristall verschwunden, und mit ihnen ihre acht Pole.', 'The octahedron faces have disappeared from the crystal, and with them their eight poles.'),
        explanation: t('Die übrigen Flächen schneiden sich schon, bevor sie das Oktaeder erreichen.', 'The other faces already meet before they reach the octahedron.'),
        notes: 'form-verschwindet',
      },
      background('wachstum',
        'Beim Wachstum verschieben sich Flächen parallel, deshalb bleiben die Winkel zwischen ihnen gleich. Das Stereogramm zeigt die Tracht, also welche Formen vorkommen, aber nicht den Habitus, die Gestalt. Schnell wachsende Flächen werden kleiner und verschwinden am Ende; am fertigen Kristall sieht man vor allem die langsam gewachsenen.',
        'During growth, faces shift parallel to themselves, so the angles between them stay the same. The stereogram shows the combination of forms, that is, which forms occur, but not the habit, the shape. Fast-growing faces become smaller and disappear in the end; on the finished crystal you mainly see those that have grown slowly.'),
    ],
  },
  // ---------------------------------------------------------------- unit 16
  {
    id: 'quartz', mode: 'forms', chapter: 9, title: t('Quarz sieht hexagonal aus', 'Quartz looks hexagonal'),
    steps: [
      {
        question: t('Im Stereogramm eines Quarzkristalls können oben sechs Pole liegen, um je 60° um <i>c</i> gegeneinander gedreht und alle gleich weit von der Mitte. Ist Quarz deshalb hexagonal?', 'In the stereogram of a quartz crystal, six poles can lie above, each turned by 60° about <i>c</i> from the next and all at the same distance from the centre. Is quartz therefore hexagonal?'),
        guess: YES_NO, correct: 1,
        action: { text: t('Quarz mit Prisma und zwei Rhomboedern zeigen', 'Show quartz with prism and two rhombohedra'), hash: '#m=forms&g=321&ex=quartz-right&dist=1,1.25,1.15,2,2' },
        observation: t('Das Symmetriegerüst hat in der Mitte eine 3-zählige Achse; die Punktgruppe ist 32.', 'The symmetry diagram has a threefold axis in the centre; the point group is 32.'),
        explanation: t(`Die sechs Pole gehören zu zwei Rhomboedern, ${form(1, 0, 1)} und ${form(0, 1, 1)}, um 60° gegeneinander gedreht. Zwei trigonale Formen ergeben zusammen ein sechszähliges Polmuster.`, `The six poles belong to two rhombohedra, ${form(1, 0, 1)} and ${form(0, 1, 1)}, turned by 60° against each other. Two trigonal forms together give a sixfold pattern of poles.`),
        notes: 'quarz',
      },
      background('quarz',
        'Gleichwertig sind die beiden Rhomboeder nicht, denn keine Operation von 32 führt das eine in das andere über. Deshalb dürfen sie verschieden gross sein, und an natürlichen Kristallen sind sie es meist: An der Spitze wechseln dann grosse und kleine Flächen ab. Erst daran, oder an weiteren kleinen Flächen, sieht man einem Quarzkristall die trigonale Symmetrie an.',
        'The two rhombohedra are not equivalent, since no operation of 32 takes one into the other. They may therefore differ in size, and on natural crystals they mostly do: large and small faces then alternate at the tip. Only by this, or by further small faces, can you see the trigonal symmetry of a quartz crystal.'),
    ],
  },
  // ---------------------------------------------------------------- unit 17
  {
    id: 'four-indices', mode: 'forms', chapter: 9, title: t(`Wie heisst ${face(1, 1, 0)} mit vier Indizes?`, `What is ${face(1, 1, 0)} with four indices?`),
    steps: [
      {
        question: t(`Ein hexagonales Prisma mit der Fläche ${face(1, 1, 0)}. Wie heisst sie mit vier Indizes (<i>hkil</i>)?`, `A hexagonal prism with the face ${face(1, 1, 0)}. What is it called with four indices (<i>hkil</i>)?`),
        guess: [face(1, 1, 0, 0), face(1, 1, -2, 0), face(1, 1, 2, 0)], correct: 1,
        start: '#m=forms&g=6/mmm&f=1,1,0&open=1', compare: [t('3 Indizes', '3 indices'), t('4 Indizes', '4 indices')],
        action: { text: t('Prisma mit vier Indizes zeigen', 'Show the prism with four indices'), hash: '#m=forms&g=6/mmm&f=1,1,0&hkil=1&open=1' },
        observation: t(`${face(1, 1, -2, 0)}. Alle sechs Prismenflächen haben dieselben Ziffern 1, 1 und 2 in verschiedener Reihenfolge.`, `${face(1, 1, -2, 0)}. All six prism faces have the same digits 1, 1 and 2 in different order.`),
        explanation: t('Der dritte Index folgt aus den beiden ersten: <i>i</i> = −(<i>h</i> + <i>k</i>), hier −2.', 'The third index follows from the first two: <i>i</i> = −(<i>h</i> + <i>k</i>), here −2.'),
        notes: 'hkil',
      },
      {
        question: t('Dasselbe Prisma mit drei Indizes.', 'The same prism with three indices.'),
        action: { text: t('Prisma mit drei Indizes zeigen', 'Show the prism with three indices'), hash: '#m=forms&g=6/mmm&f=1,1,0&open=1' },
        observation: t(`Jetzt stehen ${face(1, 1, 0)} und ${face(2, -1, 0)} nebeneinander. Dass sie gleichwertig sind, sieht man ihnen nicht mehr an.`, `Now ${face(1, 1, 0)} and ${face(2, -1, 0)} are neighbours. You can no longer see that they are equivalent.`),
      },
      background('hkil',
        `Der vierte Index bezieht sich auf eine dritte Achse in der Ebene von <i>a</i> und <i>b</i>, die mit beiden 120° einschliesst. Er bringt nichts Neues hinzu, aber gleichwertige Flächen haben damit immer die gleichen Ziffern. Umgekehrt gilt das nicht: Beim Quarz sind ${form(1, 0, -1, 1)} und ${form(0, 1, -1, 1)} zwei verschiedene Formen. Eine Richtung [<i>uvw</i>] lässt sich nicht auf dieselbe Weise umschreiben.`,
        `The fourth index refers to a third axis in the plane of <i>a</i> and <i>b</i> that makes 120° with both. It adds nothing new, but with it equivalent faces always have the same digits. The converse does not hold: in quartz, ${form(1, 0, -1, 1)} and ${form(0, 1, -1, 1)} are two different forms. A direction [<i>uvw</i>] cannot be rewritten in the same way.`),
    ],
  },
  // ---------------------------------------------------------------- unit 18
  {
    id: 'pole-position', mode: 'group', chapter: 10, title: t('Allgemeine und spezielle Lage', 'General and special position'),
    steps: [
      {
        question: t(`${hm('4mm')} hat 8 Operationen. Wie viele Pole ergibt ein Ausgangspol in allgemeiner Lage, also auf keinem Symmetrieelement?`, `${hm('4mm')} has 8 operations. How many poles does a starting pole in a general position give, that is, on no symmetry element?`),
        guess: ['4', '8', '16'], correct: 1,
        action: { text: choose('4mm'), hash: '#m=group&g=4mm' },
        observation: t('8 Pole.', '8 poles.'),
        explanation: t('Jede Operation bringt den Pol an eine andere Stelle: so viele Pole wie Operationen.', 'Every operation takes the pole to a different place: as many poles as operations.'),
        notes: 'lage-pol',
      },
      {
        question: t('Wie viele sind es, wenn der Pol auf einer Spiegelebene liegt?', 'How many are there if the pole lies on a mirror plane?'),
        guess: ['8', '4', '2'], correct: 1,
        start: '#m=group&g=4mm', compare: [t('allgemeine Lage', 'General position'), t('auf <i>m</i>', 'On <i>m</i>')],
        action: { text: t('Pol auf eine Spiegelebene setzen', 'Put the pole on a mirror plane'), hash: '#m=group&g=4mm&az=0' },
        observation: t('4 Pole: Je zwei sind auf der Spiegelebene zusammengefallen.', '4 poles: every two have merged on the mirror plane.'),
        explanation: t('Die Spiegelung hält den Pol fest. Je zwei der 8 Operationen bringen ihn an dieselbe Stelle.', 'The reflection leaves the pole in place. Every two of the 8 operations take it to the same place.'),
        notes: 'lage-pol',
      },
      {
        question: t('Und auf der 4-zähligen Drehachse, in der Mitte des Stereogramms?', 'And on the fourfold rotation axis, in the centre of the stereogram?'),
        guess: ['4', '2', '1'], correct: 2,
        start: '#m=group&g=4mm&az=0', compare: [t('auf <i>m</i>', 'On <i>m</i>'), t('auf der Achse', 'On the axis')],
        action: { text: t('Pol auf die Drehachse setzen', 'Put the pole on the rotation axis'), hash: '#m=group&g=4mm&rho=0' },
        observation: t('Ein einziger Pol: Alle 8 Operationen halten ihn fest.', 'A single pole: all 8 operations leave it in place.'),
        explanation: t(`Das ist die Form ${form(0, 0, 1)}, ein Pedion: eine einzelne Fläche.`, `This is the form ${form(0, 0, 1)}, a pedion: a single face.`),
        notes: 'lage-pol',
      },
      background('lage-pol',
        'Die Operationen, die einen Pol an seinem Platz lassen, bilden seine Lagesymmetrie. Bei einer Fläche heisst sie Flächensymmetrie. Festhalten können einen Pol nur Drehachsen und Spiegelebenen, die durch ihn hindurchgehen; die Inversion bringt ihn immer auf die andere Seite der Kugel. Deshalb gibt es für Pole nur zehn mögliche Lagesymmetrien, die zehn ebenen Punktgruppen.',
        'The operations that leave a pole in its place form its site symmetry. For a face it is called the face symmetry. Only rotation axes and mirror planes that pass through a pole can leave it in place; the inversion always takes it to the other side of the sphere. For poles there are therefore only ten possible site symmetries, the ten plane point groups.'),
    ],
  },
  // ---------------------------------------------------------------- unit 19
  {
    id: 'face-count', mode: 'forms', chapter: 10, title: t('Wie viele Flächen?', 'How many faces?'),
    steps: [
      {
        question: t(`Wie viele Flächen hat die Form ${form(0, 1, 1)} in ${hm('m-3m')}?`, `How many faces does the form ${form(0, 1, 1)} have in ${hm('m-3m')}?`),
        guess: ['6', '8', '12'], correct: 2,
        action: { text: t(`${form(0, 1, 1)} zeigen`, `Show ${form(0, 1, 1)}`), hash: '#m=forms&g=m-3m&f=0,1,1' },
        observation: t('12 Flächen: das Rhombendodekaeder.', '12 faces: the rhombic dodecahedron.'),
        explanation: t(`Alle Reihenfolgen und Vorzeichen von 0, 1 und 1 ergeben 12 Flächen. Dieselbe Form heisst deshalb auch ${form(1, 1, 0)}.`, `All orders and signs of 0, 1 and 1 give 12 faces. The same form is therefore also called ${form(1, 1, 0)}.`),
        notes: 'multiplizitaet',
      },
      {
        question: t(`${form(1, 1, 1)} ist in ${hm('m-3m')} ein Oktaeder mit 8 Flächen. Wie viele Flächen hat ${form(1, 1, 1)} in ${hm('-43m')}?`, `In ${hm('m-3m')}, ${form(1, 1, 1)} is an octahedron with 8 faces. How many faces does ${form(1, 1, 1)} have in ${hm('-43m')}?`),
        guess: ['8', '4'], correct: 1,
        action: { text: t(`${form(1, 1, 1)} in ${hm('-43m')} zeigen`, `Show ${form(1, 1, 1)} in ${hm('-43m')}`), hash: '#m=forms&g=-43m&f=1,1,1' },
        observation: t('4 Flächen: ein Tetraeder.', '4 faces: a tetrahedron.'),
        explanation: t(`Die Operationen von ${hm('-43m')} ändern immer eine gerade Zahl von Vorzeichen. Flächen wie ${face(-1, -1, -1)} gehören deshalb nicht zur Form von ${face(1, 1, 1)}; sie bilden ein zweites Tetraeder.`, `The operations of ${hm('-43m')} always change an even number of signs. Faces such as ${face(-1, -1, -1)} therefore do not belong to the form of ${face(1, 1, 1)}; they make a second tetrahedron.`),
        notes: 'multiplizitaet',
      },
      background('multiplizitaet',
        `Die Flächenzahl folgt in jeder Punktgruppe derselben Regel: Ordnung der Gruppe geteilt durch Ordnung der Flächensymmetrie. Für ${form(1, 1, 1)} ist die Flächensymmetrie in beiden Gruppen ${hm('3m')} mit 6 Operationen, also 48/6 = 8 in ${hm('m-3m')} und 24/6 = 4 in ${hm('-43m')}. Die Indizes allein sagen also nicht, wie viele Flächen eine Form hat.`,
        `The number of faces follows the same rule in every point group: order of the group divided by order of the face symmetry. For ${form(1, 1, 1)} the face symmetry is ${hm('3m')} with 6 operations in both groups, hence 48/6 = 8 in ${hm('m-3m')} and 24/6 = 4 in ${hm('-43m')}. So the indices alone do not say how many faces a form has.`),
    ],
  },
  // ---------------------------------------------------------------- unit 20
  {
    id: 'eigensymmetry', mode: 'forms', chapter: 10, title: t('Welche Symmetrie hat die Pyramide für sich allein?', 'What symmetry does the pyramid have by itself?'),
    steps: [
      {
        question: t('Die Operationen der Gruppe 4 erzeugen aus einer Fläche eine tetragonale Pyramide. Welche Symmetrie hat dieser Körper, wenn man ihn für sich allein betrachtet?', 'The operations of the group 4 generate a tetragonal pyramid from one face. What symmetry does this body have when you look at it by itself?'),
        guess: ['4', hm('4mm'), hm('4/m')], correct: 1,
        action: { text: t('Pyramide der Gruppe 4 zeigen', 'Show the pyramid of the group 4'), hash: '#m=forms&g=4&f=1,1,1&open=1' },
        observation: t(`Die Kenndaten nennen die Eigensymmetrie ${hm('4mm')}.`, `The key data name the eigensymmetry ${hm('4mm')}.`),
        explanation: t('Die vier gleichen Flächen lassen sich auch aneinander spiegeln. Die Gruppe 4 enthält diese Spiegelungen nicht, der Körper hat sie trotzdem.', 'The four equal faces can also be mapped onto each other by reflections. The group 4 does not contain these reflections, but the body has them all the same.'),
        notes: 'eigensymmetrie',
      },
      {
        question: t('Dieselbe Pyramide mit einem Muster auf jeder Fläche, das die Flächensymmetrie zeigt.', 'The same pyramid with a pattern on every face that shows the face symmetry.'),
        start: '#m=forms&g=4&f=1,1,1&ca=1&open=1&bare=1', compare: [t('ohne Muster', 'Without pattern'), t('mit Muster', 'With pattern')],
        action: { text: t('Flächenmuster zeigen', 'Show the face pattern'), hash: '#m=forms&g=4&f=1,1,1&open=1&pattern=1&bare=1' },
        observation: t('Das Muster ist auf keiner Fläche spiegelsymmetrisch: Mit ihm bleibt nur die 4-zählige Achse.', 'The pattern is not mirror-symmetric on any face: with it only the fourfold axis remains.'),
      },
      background('eigensymmetrie',
        `Die erzeugende Symmetrie bringt eine Form hervor, die Eigensymmetrie ist die des Körpers allein. Sie kann höher sein, aber nie niedriger. Ein Würfel lässt sich von allen fünf kubischen Punktgruppen erzeugen; seine Eigensymmetrie ist immer ${hm('m-3m')}. Darum genügt eine einzelne Form oft nicht, um die Punktgruppe eines Kristalls zu bestimmen.`,
        `The generating symmetry produces a form, the eigensymmetry is that of the body alone. It can be higher, but never lower. A cube can be generated by all five cubic point groups; its eigensymmetry is always ${hm('m-3m')}. That is why a single form is often not enough to determine the point group of a crystal.`),
    ],
  },
  // ---------------------------------------------------------------- unit 21
  {
    id: 'stretching', mode: 'forms', chapter: 11, title: t('Strecken ändert die Symmetrie', 'Stretching changes the symmetry'),
    steps: [
      {
        question: t(`Die tetragonale Dipyramide ${form(1, 1, 1)} hat die Punktgruppe ${hm('4/mmm')}. Ändert sich die Punktgruppe, wenn <i>c</i>/<i>a</i> auf 2 wächst?`, `The tetragonal dipyramid ${form(1, 1, 1)} has the point group ${hm('4/mmm')}. Does the point group change when <i>c</i>/<i>a</i> grows to 2?`),
        guess: [t('nein, nur die Lage der Pole', 'no, only the position of the poles'), t('ja, sie wird orthorhombisch', 'yes, it becomes orthorhombic')], correct: 0,
        start: '#m=forms&g=4/mmm&f=1,1,1&ca=1', compare: ['<i>c</i>/<i>a</i> = 1', '<i>c</i>/<i>a</i> = 2'],
        action: { text: '<i>c</i>/<i>a</i> = 2', hash: '#m=forms&g=4/mmm&f=1,1,1&ca=2' },
        observation: t(`Die Pole rücken zum Grundkreis; die Punktgruppe bleibt ${hm('4/mmm')}.`, `The poles move towards the primitive circle; the point group stays ${hm('4/mmm')}.`),
        explanation: t('Im tetragonalen System ist <i>c</i>/<i>a</i> frei: Eine Streckung entlang der 4-zähligen Achse nimmt keine Operation weg.', 'In the tetragonal system <i>c</i>/<i>a</i> is free: stretching along the fourfold axis takes no operation away.'),
        notes: 'verzerrung-prinzip',
      },
      {
        question: t(`Und wenn man den Kristall entlang ${axis(1, 0, 0)} streckt?`, `And if the crystal is stretched along ${axis(1, 0, 0)}?`),
        guess: [t(`${hm('4/mmm')} bleibt`, `${hm('4/mmm')} stays`), t(`es bleibt ${hm('mmm')}`, `${hm('mmm')} remains`), t(`es bleibt ${hm('4mm')}`, `${hm('4mm')} remains`)], correct: 1,
        start: '#m=forms&g=4/mmm&f=1,1,1&ca=2', compare: [t('unverzerrt', 'Undistorted'), t(`entlang ${axis(1, 0, 0)} gestreckt`, `Stretched along ${axis(1, 0, 0)}`)],
        action: { text: t(`Entlang ${axis(1, 0, 0)} strecken`, `Stretch along ${axis(1, 0, 0)}`), hash: '#m=forms&g=4/mmm&f=1,1,1&ca=2&distort=100&factor=1.3' },
        observation: t(`Die 4-zählige Achse geht verloren; die Kenndaten nennen ${hm('mmm')}.`, `The fourfold axis is lost; the key data name ${hm('mmm')}.`),
        explanation: t('<i>a</i> und <i>b</i> sind jetzt verschieden lang, eine Drehung um 90° bringt den Kristall nicht mehr zur Deckung.', '<i>a</i> and <i>b</i> now differ in length, and a rotation by 90° no longer brings the crystal into coincidence.'),
        notes: 'verzerrung-prinzip',
      },
      {
        question: t(`Ein Würfel wird entlang der Raumdiagonalen ${axis(1, 1, 1)} gestreckt. Welche Punktgruppe bleibt?`, `A cube is stretched along the body diagonal ${axis(1, 1, 1)}. Which point group remains?`),
        guess: [hm('m-3m'), hm('-3m'), hm('4/mmm')], correct: 1,
        start: '#m=forms&g=m-3m&f=1,0,0&proj=111', compare: [t('Würfel', 'Cube'), t(`entlang ${axis(1, 1, 1)} gestreckt`, `Stretched along ${axis(1, 1, 1)}`)],
        action: { text: t(`Würfel entlang ${axis(1, 1, 1)} strecken`, `Stretch the cube along ${axis(1, 1, 1)}`), hash: '#m=forms&g=m-3m&f=1,0,0&distort=111&factor=1.3&proj=111' },
        observation: t(`Der Würfel wird zum Rhomboeder; die Kenndaten nennen ${hm('-3m')}.`, `The cube becomes a rhombohedron; the key data name ${hm('-3m')}.`),
        explanation: t(`Von den vier ${hm('-3')}-Achsen bleibt nur die entlang der Streckrichtung, dazu die drei Spiegelebenen, die sie enthalten, und die drei 2-zähligen Achsen senkrecht zu ihr.`, `Of the four ${hm('-3')} axes only the one along the stretching direction remains, together with the three mirror planes that contain it and the three twofold axes perpendicular to it.`),
        notes: 'streck-111',
      },
      background('verzerrung-prinzip',
        'Erhalten bleiben genau die Operationen, die die Streckrichtung als Gerade in sich überführen. Sie bilden eine Untergruppe der alten Punktgruppe. So lässt sich vorhersagen, was eine Verzerrung mit einem Kristall macht, ohne zu rechnen: Man sucht im Symmetriegerüst, was zur Streckrichtung passt.',
        'Exactly those operations remain that map the stretching direction, as a line, onto itself. They form a subgroup of the old point group. So you can predict what a distortion does to a crystal without calculating: look in the symmetry diagram for what fits the stretching direction.'),
    ],
  },
  // ---------------------------------------------------------------- unit 22
  {
    id: 'batio3', mode: 'forms', chapter: 11, title: t('Wird BaTiO<sub>3</sub> durch Strecken polar?', 'Does stretching make BaTiO<sub>3</sub> polar?'),
    steps: [
      {
        question: t(`Bariumtitanat ist oberhalb von etwa 121 °C kubisch, ${hm('m-3m')}. Beim Abkühlen wird die Zelle entlang ${axis(0, 0, 1)} etwas länger, und die Punktgruppe ist dann ${hm('4mm')}. Genügt dafür die Streckung?`, `Above about 121 °C, barium titanate is cubic, ${hm('m-3m')}. On cooling, the cell becomes slightly longer along ${axis(0, 0, 1)}, and the point group is then ${hm('4mm')}. Is the stretching enough for that?`),
        guess: [t(`ja, es bleibt ${hm('4mm')}`, `yes, ${hm('4mm')} remains`), t(`nein, es bleibt ${hm('4/mmm')}`, `no, ${hm('4/mmm')} remains`)], correct: 1,
        start: '#m=forms&g=m-3m&f=1,0,0', compare: [t('Würfel', 'Cube'), t(`entlang ${axis(0, 0, 1)} gestreckt`, `Stretched along ${axis(0, 0, 1)}`)],
        action: { text: t(`Würfel entlang ${axis(0, 0, 1)} strecken`, `Stretch the cube along ${axis(0, 0, 1)}`), hash: '#m=forms&g=m-3m&f=1,0,0&distort=001&factor=1.3' },
        observation: t(`Die Kenndaten nennen ${hm('4/mmm')}: Oben und unten sind noch gleichwertig. Die Streckung ist hier stark übertrieben.`, `The key data name ${hm('4/mmm')}: above and below are still equivalent. The stretching is strongly exaggerated here.`),
        explanation: t('Eine Streckung hat keinen Richtungssinn. Die Spiegelebene senkrecht zu ihr und das Inversionszentrum bleiben.', 'A stretching has no sense of direction. The mirror plane perpendicular to it and the inversion centre stay.'),
        notes: 'polar',
      },
      {
        question: t(`Zum Vergleich das Symmetriegerüst von ${hm('4mm')}.`, `For comparison, the symmetry diagram of ${hm('4mm')}.`),
        start: '#m=group&g=4/mmm', compare: [hm('4/mmm'), hm('4mm')],
        action: { text: choose('4mm'), hash: '#m=group&g=4mm' },
        observation: t('Alle Pole liegen auf der oberen Halbkugel: Die beiden Enden der Achse sind nicht mehr gleichwertig.', 'All poles lie on the upper hemisphere: the two ends of the axis are no longer equivalent.'),
      },
      background('batio3',
        `Auf ${hm('4mm')} führt erst das Titan: Beim Abkühlen rückt es um etwa 0,1 Å aus der Mitte seines Sauerstoffoktaeders. Die Schwerpunkte der positiven und negativen Ladungen fallen dann nicht mehr zusammen, und der Kristall ist elektrisch polarisiert. Diese Polarisation ist ein Pfeil mit Spitze und Ende, und jede Operation, die ihn umkehrt, geht verloren.`,
        `It is the titanium that leads to ${hm('4mm')}: on cooling it moves by about 0.1 Å out of the centre of its octahedron of oxygen atoms. The centres of the positive and negative charges then no longer coincide, and the crystal is electrically polarised. This polarisation is an arrow with a head and a tail, and every operation that reverses it is lost.`),
    ],
  },
];

/** All experiments in the order of the units; the generated ones stand behind the fixed one of their unit. */
export const EXPERIMENTS: AppExperiment[] = FIXED.flatMap((x): AppExperiment[] => (x.id === 'face-count' ? [x, POLE_COUNT, FACE_COUNT] : [x]));
