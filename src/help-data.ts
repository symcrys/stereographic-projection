// Data of the help page (built by @symcrys/app-kit js/help-page; shared guide §5.3): what the app is for, how to use it
// and the background on the subject. The explanations of the subject are those of the ⓘ (help-texts.ts, sources there);
// controls are described as the app behaves. That a stereogram keeps the angles between the face normals, whatever the
// size of the faces: Borchardt-Ott & Sowa, Kristallographie, 9th ed. (2018), 5.4. Zones, zone law and goniometry: the
// same book, 5.2, 3.5 and 5.4 to 5.6.

import type { HelpData } from '@symcrys/app-kit/js/help-page.js';
import { t } from '@symcrys/app-kit/js/language.js';
import { EXPERIMENTS } from './experiments.ts';
import { CONSTRUCTION, DIRECTIONS, FACTS, FRAME, HABIT_TYPES, HEXAGONAL, LATTICE, OPERATIONS, POSITIONS, SYMBOLS, TURNED } from './help-texts.ts';
import { CHAPTERS } from './quiz-chapters.ts';

const p = (...texts: string[]) => texts.map((x) => `<p>${x}</p>`).join('');

/** A paragraph of the background that names what it is about. */
const term = (name: [string, string], text: string) => `<b>${t(...name)}:</b> ${text}`;

const ISSUES = 'https://github.com/symcrys/stereographic-projection/issues';

const GROUP = '#m=group&g=mm2';
const SETTINGS = '#m=group&g=321';
const FORM = '#m=forms&g=m-3m&f=1,1,1';
const OPEN_FORM = '#m=forms&g=4/mmm&f=1,0,0'; // with the button “Open form”
const DISTORTED = '#m=forms&g=m-3m&f=1,1,1&distort=001&factor=1.4';
const QUARTZ = '#m=forms&ex=quartz-right';
const ZONE = '#m=zones&g=m-3m&ex=galena&sel=0,0,1;1,1,1&zone=-1,1,0';
// three faces with their three zones, for the list of the zones shown
const ZONES = '#m=zones&g=m-3m&ex=galena&sel=0,0,1;1,0,0;1,1,1&zone=-1,1,0';

/** The controls of the toolbar that both modes have. */
const TOOLBAR = [
  { showIt: '#m-display', name: t('Darstellung', 'View'), text: t('Die Namen der Kristallachsen, das Wulffsche Netz unter dem Stereogramm (auch gedreht) und die Teile der 3D-Konstruktion: Umkugel, Nord- und Südpol mit Äquator, das Stereogramm in der Äquatorebene und die Projektionsstrahlen; bei den Kristallformen ein Muster auf jeder Fläche, das die Flächensymmetrie zeigt.', 'The names of the crystal axes, the Wulff net under the stereogram (also turned) and the parts of the 3D construction: sphere, north and south pole with the equator, the stereogram in the equator plane and the projection rays; for crystal forms a pattern on every face that shows the face symmetry.') },
  { showIt: '#reset-all', name: t('Zurücksetzen', 'Reset'), text: t('Fragt nach und stellt beim zweiten Klick wieder den Anfang her.', 'Asks first, and a second click brings back the start.') },
  { showIt: '#m-share', name: t('Teilen', 'Share'), text: t('Link auf genau diese Ansicht kopieren oder eine Zeichnung als Bild speichern.', 'Copy a link to exactly this view or save a drawing as an image.') },
  { showIt: '#fullscreen-on', name: t('Vollbild', 'Full screen'), text: t('Nur die Zeichnungen mit der Werkzeugzeile, so gross wie möglich.', 'Only the drawings with the toolbar, as large as possible.') },
];

/** What the app covers and what it builds on: the second paragraph of its purpose, on a phone too. */
export const ABOUT = t(p(`Behandelt werden alle 32 kristallographischen Punktgruppen und ihre Flächenformen, dazu zwölf Beispielkristalle. Gerechnet wird mit der Bibliothek <a href="https://github.com/manganite/symcrys">symcrys</a>; die App ist eine von mehreren Anwendungen, die darauf aufbauen; das Portal dazu ist <a href="https://symcrys.org/">symcrys.org</a>. Sie ist noch in Entwicklung. Fehler und Vorschläge kann man als <a href="${ISSUES}">Issue auf GitHub</a> melden.`),
  p(`It covers all 32 crystallographic point groups and their face forms, together with twelve example crystals. The calculations are done with the library <a href="https://github.com/manganite/symcrys">symcrys</a>; the app is one of several applications that build on it; their portal is <a href="https://symcrys.org/">symcrys.org</a>. It is still in development. Mistakes and suggestions can be reported as an <a href="${ISSUES}">issue on GitHub</a>.`));

export const HELP: HelpData = {
  images: t('help/de/', 'help/'),
  ready: '#info .info-head',
  modes: [
    { id: 'group', name: t('Punktgruppen', 'Point groups'), hash: GROUP, purpose: t('Zu jeder der 32 Punktgruppen die Symmetrieelemente, ein Objekt in allgemeiner oder spezieller Lage mit seinen Bildern, die Symmetrieoperationen und alle Lagen.', 'For each of the 32 point groups the symmetry elements, an object in general or special position with its images, the symmetry operations and all positions.') },
    { id: 'forms', name: t('Kristallformen', 'Crystal forms'), hash: FORM, purpose: t('Die Flächenformen jeder Punktgruppe mit ihren Indizes, Verzerrungen des Gitters und Beispielkristalle wie Quarz oder Topas, die mehrere Formen kombinieren.', 'The face forms of each point group with their indices, distortions of the lattice and example crystals such as quartz or topaz that combine several forms.') },
    { id: 'zones', name: t('Zonen', 'Zones'), hash: ZONE, purpose: t('Einen Kristall vermessen: Zonen, Winkel zwischen zwei Flächen und die Lage jeder Fläche, wie am Goniometer.', 'Measure a crystal: zones, angles between two faces and the position of each face, as with a goniometer.') },
  ],
  purpose: t(p('Mit dieser App kann man ansehen, wie die stereographische Projektion die Symmetrie eines Kristalls in eine flache Zeichnung bringt. Links steht das Stereogramm, daneben dasselbe räumlich in der Umkugel, so dass man beides immer vergleichen kann. Rechts stehen die Kenndaten zu dem, was gezeigt wird. Im Modus „Zonen“ vermisst man die Flächen eines Kristalls und baut so sein Stereogramm auf.'), p('With this app you can see how the stereographic projection puts the symmetry of a crystal into a flat drawing. The stereogram is on the left, next to it the same thing in space inside the sphere, so that you can always compare the two. The key data on the right describe what is shown. In the mode “Zones” you measure the faces of a crystal and so build up its stereogram.')) + ABOUT,
  overview: {
    id: 'layout',
    title: t('Aufbau der App', 'Layout of the app'),
    viewport: 'body',
    urlState: GROUP,
    entryList: [
      { showIt: '#areas', name: t('Bereich', 'Area'), text: t('„Erkunden“ zeigt die Zeichnungen, „Lernen“ die Einheiten zu Skript und Quiz.', '“Explore” shows the drawings, “Learn” the units with notes and quiz.') },
      { showIt: '#mode-slot', name: t('Modus', 'Mode'), text: t('Punktgruppen, Kristallformen oder Zonen.', 'Point groups, crystal forms or zones.') },
      { showIt: '.headtools', name: t('Kopfzeile', 'Header'), text: t('Hell oder Dunkel, Sprache und diese Hilfe.', 'Light or dark, language and this help.') },
      { showIt: '.bars', name: t('Werkzeugzeile', 'Toolbar'), text: t('Was gezeigt wird.', 'What is shown.') },
      { showIt: '.p-a', name: t('Stereogramm', 'Stereogram'), text: t('Die flache Zeichnung.', 'The flat drawing.') },
      { showIt: '.p-b', name: t('3D-Konstruktion', '3D construction'), text: t('Dasselbe räumlich.', 'The same in space.') },
      { showIt: '#legend', name: t('Legende', 'Legend'), text: t('Die Zeichen der Zeichnungen.', 'The symbols of the drawings.') },
      { showIt: '.controls', name: t('Ausgangspol', 'Starting pole'), text: t('Seine Lage mit zwei Reglern (Punktgruppen).', 'Its position with two sliders (point groups).') },
      { showIt: '#elements-box', name: t('Symmetrieelemente', 'Symmetry elements'), text: t('Liste nach Blickrichtungen (Punktgruppen). Bei den Kristallformen stehen hier Gitter und Gestalt, bei den Zonen „Messen“ und „Anzeigen“.', 'List by viewing direction (point groups). In crystal forms, lattice and shape are here, in zones “Measure” and “Show”.') },
      { showIt: '#info', name: t('Kenndaten', 'Key data'), text: t('Was die Zeichnungen zeigen, als Text und Tabellen.', 'What the drawings show, as text and tables.') },
    ],
  },
  concepts: [
    {
      id: 'one-state',
      title: t('Eine Ansicht, zwei Zeichnungen', 'One view, two drawings'),
      text: t(p('Stereogramm und 3D-Konstruktion gehören zusammen: Gruppe bzw. Form, Elemente, Objekt, Pole sowie die Regler für den Ausgangspol und das Gitter wirken auf beide, und die Kenndaten beschreiben das Ergebnis.', 'Einiges betrifft nur eine Zeichnung: das Wulffsche Netz und der Zoom des Stereogramms nur dieses; Drehen, Blickrichtung und Zoom der 3D-Ansicht, ihre Teile unter „Darstellung“, ausgeblendete Blickrichtungen und „Nur Gerüst“ bzw. „Nur Form“ nur die 3D-Konstruktion, ebenso „Offene Form“ sowie „Grösse“ und „Abstand“ unter „Gestalt“ (ausser wenn beim Beispielkristall eine Fläche ganz weggeschnitten wird).'),
        p('The stereogram and the 3D construction belong together: group or form, elements, object, poles and the sliders for the starting pole and the lattice act on both, and the key data describe the result.', 'Some things concern one drawing only: the Wulff net and the zoom of the stereogram only that one; turning, viewing direction and zoom of the 3D view, its parts under “View”, hidden viewing directions and “Framework only” or “Form only” only the 3D construction, as do “Open form” and “Size” and “Distance” under “Shape” (unless a face of an example crystal is cut away completely).')),
    },
    {
      id: 'frame',
      title: t('Aufstellung und Achsen', 'Frame and axes'),
      text: t(p(FRAME, 'Das Achsenkreuz oben links im Stereogramm zeigt, wie die Achsen liegen. „Kristallachsen“ unter „Darstellung“ schreibt ihre Namen zusätzlich an den Kreis und in die 3D-Konstruktion. Hat eine Punktgruppe mehrere übliche Aufstellungen, etwa mit der ausgezeichneten Achse b oder c im monoklinen System oder wie 321 und 312, wählt man sie neben der Gruppe. Die Gruppe bleibt dieselbe, nur ihre Lage zu den Achsen ist eine andere.'),
        p(FRAME, 'The axis cross at the top left of the stereogram shows how the axes lie. “Crystal axes” under “View” also writes their names at the circle and into the 3D construction. If a point group has several usual settings, such as with the unique axis b or c in the monoclinic system, or 321 and 312, you choose one next to the group. The group stays the same, only its orientation to the axes differs.')),
    },
    {
      id: 'zoom',
      title: t('Vergrössern, allein zeigen, Vollbild', 'Zoom, show alone, full screen'),
      text: t(p('Beide Zeichnungen lassen sich mit dem Mausrad oder zwei Fingern vergrössern; „Einpassen“ zeigt wieder alles. Im vergrösserten Stereogramm verschiebt Ziehen neben dem Kreis den Ausschnitt.', 'In breiteren Fenstern zeigt ⤢ im Kopf einer Zeichnung nur diese, nochmals wieder beide. „Vollbild“ zeigt nur die Zeichnungen mit der Werkzeugzeile (bei den Punktgruppen auch die Polregler); zurück mit „Zurück“ oder Esc. In schmalen Fenstern sieht man eine Zeichnung und wechselt mit dem Umschalter darüber.'),
        p('Both drawings can be zoomed with the mouse wheel or two fingers; “Fit” shows everything again. In the zoomed stereogram, dragging beside the circle moves the view.', 'In wider windows, ⤢ in the header of a drawing shows that one only, and again both. “Full screen” shows only the drawings with the toolbar (in point groups also the pole sliders); “Back” or Esc leads back. In narrow windows one drawing is shown, and the switch above it changes to the other.')),
    },
  ],
  areas: [
    {
      mode: 'group', id: 'toolbar', viewport: '.bars', urlState: SETTINGS,
      title: t('Werkzeugzeile', 'Toolbar'),
      entryList: [
        { showIt: '#ctl-group', name: t('Punktgruppe', 'Point group'), text: t('Im Menü nach Kristallsystemen geordnet; ‹ und › gehen der Reihe nach durch.', 'In the menu ordered by crystal system; ‹ and › step through them.') },
        { showIt: '#settings', name: t('Aufstellung', 'Setting'), text: t('Nur bei Gruppen mit mehreren Aufstellungen.', 'Only for groups with several settings.') },
        { showIt: '.split:has(#opt-elements)', name: t('Elemente', 'Elements'), text: t('Die Symmetrieelemente in beiden Zeichnungen. Unter ▾ lassen sie sich nach Blickrichtung färben.', 'The symmetry elements in both drawings. Under ▾ they can be coloured by viewing direction.') },
        { showIt: '.split:has(#opt-object)', name: t('Objekt', 'Object'), text: t('Der Ausgangspol, das Objekt dazu und alle ihre Bilder. Unter ▾ die Pole nach Händigkeit färben: Dann sieht man, welche Bilder gespiegelt sind.', 'The starting pole, its object and all their images. Under ▾ colour the poles by handedness: this shows which images are mirrored.') },
        { showIt: '.split:has(#opt-poles)', name: t('Flächenpole', 'Face poles'), text: t('Die Pole zum Objekt.', 'The poles of the object.') },
        ...TOOLBAR,
      ],
    },
    {
      mode: 'group', id: 'stereogram', viewport: '.p-a', urlState: GROUP,
      title: t('Stereogramm', 'Stereogram'),
      text: t(p('Die Symmetrieelemente und die Pole von oben gesehen. Punkt: Pol auf der oberen Halbkugel, Ring: auf der unteren.'),
        p('The symmetry elements and the poles seen from above. Dot: pole on the upper hemisphere, circle: on the lower one.')),
      entryList: [
        { showIt: '#image-a', name: t('Ausgangspol ziehen', 'Drag the starting pole'), text: t('Der gestrichelte Ring lässt sich ziehen; Antippen setzt ihn auf die andere Halbkugel. Die anderen Pole folgen.', 'The dashed ring can be dragged; a tap puts it on the other hemisphere. The other poles follow.') },
        { showIt: '#tool-unit', name: t('Asym. Flächeneinheit', 'Asym. face unit'), text: t('Tönt in beiden Zeichnungen die asymmetrische Flächeneinheit: den Teil der Kugel, aus dem die Gruppe alles Übrige erzeugt. Von jeder allgemeinen Form liegt ein Pol darin oder gleichwertige auf ihrem Rand. Wo keine Spiegelebenen sie begrenzen, ist ihre Lage teilweise frei gewählt.', 'Tints the asymmetric face unit in both drawings: the part of the sphere from which the group generates all the rest. Of every general form one pole lies in it, or equivalent ones on its edge. Where no mirror planes bound it, its place is partly a free choice.') },
        { showIt: '#tool-snap', name: t('Einrasten', 'Snap'), text: t('Der gezogene Pol springt auf nahe Achsen und Spiegelebenen, so trifft man die speziellen Lagen genau.', 'The dragged pole jumps onto axes and mirror planes nearby, so you hit the special positions exactly.') },
        { showIt: '[data-large="a"]', name: t('Allein zeigen', 'Show alone'), text: t('Nur das Stereogramm; nochmals für beide.', 'The stereogram only; again for both.') },
        { showIt: '.p-a .infobtn', name: 'ⓘ', text: t('Kurze Erklärung zu dieser Zeichnung und ihren Zeichen.', 'A short explanation of this drawing and its symbols.') },
      ],
    },
    {
      mode: 'group', id: 'construction', viewport: '.p-b', urlState: GROUP,
      title: t('3D-Konstruktion', '3D construction'),
      text: t(p('Die Umkugel mit den Symmetrieelementen und ein Objekt ohne eigene Symmetrie, das jede Operation abbildet. Die Projektionsstrahlen zeigen, wie aus einem Pol auf der Kugel der Punkt im Stereogramm wird.'),
        p('The sphere with the symmetry elements and an object without symmetry of its own, mapped by every operation. The projection rays show how a pole on the sphere becomes the point in the stereogram.')),
      entryList: [
        { showIt: '#image-b', name: t('Ansicht drehen', 'Turn the view'), text: t('Ziehen dreht die Konstruktion, Mausrad oder zwei Finger vergrössern.', 'Drag to turn the construction, mouse wheel or two fingers to zoom.') },
        { showIt: '#view-oblique', name: t('Blickrichtung', 'Viewing direction'), text: t('Schräg oder genau entlang einer Richtung; entlang [001] sieht man das Bild wie im Stereogramm.', 'Oblique or exactly along a direction; along [001] you see the picture as in the stereogram.') },
        { showIt: '#dir-chips', name: t('Blickrichtungen ausblenden', 'Hide viewing directions'), text: t('Bei mehreren Richtungen lassen sich die Elemente einzelner ausblenden.', 'With several directions, the elements of single ones can be hidden.') },
        { showIt: '#tool-bare', name: t('Nur Gerüst', 'Framework only'), text: t('Blendet alles ausser den Symmetrieelementen aus; das Stereogramm bleibt, wie es ist.', 'Hides everything but the symmetry elements; the stereogram stays as it is.') },
      ],
    },
    {
      mode: 'group', id: 'controls', urlState: GROUP,
      title: t('Unter den Zeichnungen', 'Below the drawings'),
      entryList: [
        { showIt: '#pole-rho', name: t('Poldistanz ρ', 'Pole distance ρ'), text: t('Abstand des Ausgangspols vom Nordpol (positiv) bzw. vom Südpol (negativ).', 'Distance of the starting pole from the north pole (positive) or the south pole (negative).') },
        { showIt: '#pole-az', name: t('Azimut φ', 'Azimuth φ'), text: t('Gemessen von b im Uhrzeigersinn.', 'Measured clockwise from b.') },
        { showIt: '#elements-box', name: t('Symmetrieelemente nach Blickrichtung', 'Symmetry elements by viewing direction'), text: t('Je Richtung des Symbols die Achsen und Spiegelebenen. In schmalen oder niedrigen Fenstern steht die Liste bei den Kenndaten.', 'Axes and mirror planes for each direction of the symbol. In narrow or low windows the list is with the key data.') },
      ],
    },
    {
      mode: 'group', id: 'keydata', viewport: '#info', urlState: GROUP,
      title: t('Kenndaten', 'Key data'),
      text: t(p('Ein ⓘ oben erklärt jede Angabe.'), p('The ⓘ at the top explains each entry.')),
      entryList: [
        { showIt: '#info .info-head', name: t('Symbol', 'Symbol'), text: t('Kurzes Hermann-Mauguin-Symbol, Kristallsystem und Schoenflies-Symbol.', 'Short Hermann–Mauguin symbol, crystal system and Schoenflies symbol.') },
        { showIt: '#info .facts', name: t('Eigenschaften', 'Properties'), text: t('Volles Symbol, Ordnung, Laue-Klasse, ob die Gruppe zentrosymmetrisch, enantiomorph oder polar ist, und die Lage des Ausgangspols.', 'Full symbol, order, Laue class, whether the group is centrosymmetric, enantiomorphic or polar, and the position of the starting pole.') },
        { showIt: '#info .oplist', name: t('Symmetrieoperationen', 'Symmetry operations'), text: t('Je Richtung alle Operationen; der Knopf mit der Richtung hebt ihre Elemente in beiden Zeichnungen hervor.', 'All operations for each direction; the button with the direction marks its elements in both drawings.') },
        { showIt: '#info .postab', name: t('Allgemeine und spezielle Lagen', 'General and special positions'), text: t('Eine Zeile setzt den Pol in diese Lage. Der Name der Flächenform führt zu ihr bei den Kristallformen; „Zurück“ im Browser führt wieder hierher.', 'A row puts the pole into this position. The name of the face form opens it in crystal forms; “Back” in the browser leads here again.') },
      ],
    },
    {
      mode: 'forms', id: 'toolbar', viewport: '.bars', urlState: FORM,
      title: t('Werkzeugzeile', 'Toolbar'),
      entryList: [
        { showIt: '#m-system', name: t('Kristallsystem', 'Crystal system'), text: t('Schränkt die Auswahl der Formen ein.', 'Restricts the choice of forms.') },
        { showIt: '#ctl-form', name: t('Form', 'Form'), text: t('Im Menü stehen oben die Beispielkristalle des Systems, darunter die Formen je Punktgruppe; ‹ und › gehen der Reihe nach durch. Hat die Gruppe zwei Aufstellungen, steht die Wahl daneben (nicht bei den Beispielkristallen).', 'The menu shows the example crystals of the system at the top, below them the forms of each point group; ‹ and › step through. If the group has two settings, the choice is next to it (not for the example crystals).') },
        { showIt: '.split:has(#opt-elements)', name: t('Elemente', 'Elements'), text: t('Die Symmetrieelemente in beiden Zeichnungen. Unter ▾ lassen sie sich nach Blickrichtung färben.', 'The symmetry elements in both drawings. Under ▾ they can be coloured by viewing direction.') },
        { showIt: '.split:has(#opt-poles)', name: t('Flächenpole', 'Face poles'), text: t('Die Normalen der Flächen auf der Kugel und im Stereogramm. Unter ▾: die Indizes (hkl) an die Pole schreiben, bei hexagonalen Achsen auf Wunsch mit vier Indizes (hkil), und die Flächennormalen in 3D ein- oder ausblenden.', 'The normals of the faces on the sphere and in the stereogram. Under ▾: write the indices (hkl) at the poles, with hexagonal axes on request with four indices (hkil), and show or hide the face normals in 3D.') },
        ...TOOLBAR,
      ],
    },
    {
      mode: 'forms', id: 'stereogram', viewport: '.p-a', urlState: FORM,
      title: t('Stereogramm', 'Stereogram'),
      text: t(p('Jeder Pol ist die Normale einer Fläche. Bei einem Beispielkristall haben die Formen verschiedene Farben.'),
        p('Each pole is the normal of a face. In an example crystal the forms have different colours.')),
      entryList: [
        { showIt: '#projection', name: t('Projektionsrichtung', 'Projection direction'), text: TURNED },
        { showIt: '[data-large="a"]', name: t('Allein zeigen', 'Show alone'), text: t('Nur das Stereogramm; nochmals für beide.', 'The stereogram only; again for both.') },
        { showIt: '.p-a .infobtn', name: 'ⓘ', text: t('Kurze Erklärung zu dieser Zeichnung und ihren Zeichen.', 'A short explanation of this drawing and its symbols.') },
      ],
    },
    {
      mode: 'forms', id: 'construction', viewport: '.p-b', urlState: OPEN_FORM,
      title: t('3D-Konstruktion', '3D construction'),
      text: t(p('Der Kristall in der Umkugel: seine Flächen, deren Normalen und die Flächenpole auf der Kugel. Eine offene Form wie ein Prisma umschliesst allein keinen Raum; sie endet in der Zeichnung dort, wo graue Flächen sie schliessen würden.'),
        p('The crystal inside the sphere: its faces, their normals and the face poles on the sphere. An open form such as a prism does not enclose a space on its own; in the drawing it ends where grey faces would close it.')),
      entryList: [
        { showIt: '#image-b', name: t('Ansicht drehen', 'Turn the view'), text: t('Ziehen dreht die Ansicht, Mausrad oder zwei Finger vergrössern.', 'Drag to turn the view, mouse wheel or two fingers to zoom.') },
        { showIt: '#view-oblique', name: t('Blickrichtung', 'Viewing direction'), text: t('Schräg oder genau entlang einer Richtung.', 'Oblique or exactly along a direction.') },
        { showIt: '#dir-chips', name: t('Blickrichtungen ausblenden', 'Hide viewing directions'), text: t('Blendet die Elemente einzelner Richtungen in der 3D-Konstruktion aus.', 'Hides the elements of single directions in the 3D construction.') },
        { showIt: '#tool-open', name: t('Offene Form', 'Open form'), text: t('Nur bei offenen Formen: Ausgeschaltet schliessen graue Flächen den Körper. Sie gehören nicht zur Form.', 'Only for open forms: switched off, grey faces close the body. They are not part of the form.') },
        { showIt: '#tool-bare', name: t('Nur Form', 'Form only'), text: t('Blendet alles ausser dem Kristall aus.', 'Hides everything but the crystal.') },
      ],
    },
    {
      mode: 'forms', id: 'boxes', viewport: '.shapeboxes', urlState: DISTORTED,
      title: t('Gitter und Gestalt', 'Lattice and shape'),
      text: t(p(LATTICE, 'Die Gestalt ändert den Körper, nicht die Richtungen der Flächennormalen; nur wenn beim Beispielkristall eine Fläche ganz weggeschnitten wird, verschwindet auch ihr Pol. „Zurücksetzen“ stellt die Werte seines Kastens zurück; solange eine Streckung gewählt ist, führt unter „Verzerrung“ die Wahl „Keine Verzerrung“ zurück.'),
        p(LATTICE, 'The shape changes the body, not the directions of the face normals; only if a face of an example crystal is cut away completely does its pole disappear too. “Reset” restores the values of its box; while a stretching is selected, “No distortion” under “Distortion” leads back.')),
      entryList: [
        { showIt: '.latticebox', name: t('Gitter', 'Lattice'), text: t('Achsenverhältnisse b/a und c/a, Winkel α, β und γ.', 'Axial ratios b/a and c/a, angles α, β and γ.') },
        { showIt: '#distort', name: t('Verzerrung', 'Distortion'), text: t('Entlang einer Richtung strecken oder alle Parameter freigeben. Sinkt dabei die Symmetrie, nennen die Kenndaten die verbleibende Gruppe und die Formen, in die die Form zerfällt. Mit „Faktor“ wird gestreckt (über 1) oder gestaucht (unter 1).', 'Stretch along a direction, or set all parameters free. If the symmetry is lowered, the key data name the group that is left and the forms into which the form splits. “Factor” stretches (above 1) or compresses (below 1).') },
        { showIt: '.crystalbox', name: t('Gestalt', 'Shape'), text: t('„Grösse“ ist die Grösse des Kristalls in der Kugel. „Abstand“ ist der Abstand vom Zentrum, in dem eine offene Form endet: Ein Prisma wird damit länger oder kürzer. Eine Pyramide behält ihre Gestalt, der Regler ist dort gesperrt. Beim Beispielkristall ist es der Abstand der gewählten Form.', '“Size” is the size of the crystal inside the sphere. “Distance” is the distance from the centre at which an open form ends: it makes a prism longer or shorter. A pyramid keeps its shape, and the slider is disabled there. In an example crystal it is the distance of the chosen form.') },
      ],
    },
    {
      mode: 'forms', id: 'keydata', viewport: '#info', urlState: FORM,
      title: t('Kenndaten einer Form', 'Key data of a form'),
      text: t(p('Eine Form besteht aus allen Flächen, die durch die Symmetrie der Punktgruppe auseinander hervorgehen.'),
        p('A form consists of all faces that the symmetry of the point group maps onto one another.')),
      entryList: [
        { showIt: '#info .info-head', name: t('Form', 'Form'), text: t('Indizes, Name, Punktgruppe und Kristallsystem.', 'Indices, name, point group and crystal system.') },
        { showIt: '#info .facts', name: t('Eigenschaften', 'Properties'), text: t('Zahl der Flächen, Flächensymmetrie, Eigensymmetrie, Lage und ob die Form geschlossen ist.', 'Number of faces, face symmetry, eigensymmetry, position and whether the form is closed.') },
      ],
    },
    {
      mode: 'forms', id: 'example', viewport: '#info', urlState: QUARTZ,
      title: t('Kenndaten eines Beispielkristalls', 'Key data of an example crystal'),
      entryList: [
        { showIt: '#info .formtab', name: t('Tracht', 'Combination of forms'), text: t('Die Formen des Kristalls mit Symbol, Zahl der Flächen und Eigensymmetrie; die Farbe verbindet Zeile und Flächen.', 'The forms of the crystal with symbol, number of faces and eigensymmetry; the colour links row and faces.') },
        { showIt: '#info .facts', name: t('Flächen und Habitus', 'Faces and habit'), text: t('Darunter folgen eine Beschreibung des Kristalls und die Literatur.', 'Below follow a description of the crystal and the references.') },
      ],
    },
    {
      mode: 'zones', id: 'toolbar', viewport: '.bars', urlState: ZONE,
      title: t('Werkzeugzeile', 'Toolbar'),
      entryList: [
        { showIt: '#m-system', name: t('Kristallsystem', 'Crystal system'), text: t('Schränkt die Auswahl der Kristalle ein.', 'Restricts the choice of crystals.') },
        { showIt: '#ctl-form', name: t('Kristall', 'Crystal'), text: t('Wie bei den Kristallformen: oben die Beispielkristalle, darunter die Formen. Der Modus beginnt mit Galenit.', 'As in crystal forms: the example crystals at the top, the forms below. The mode starts with galena.') },
        { showIt: '.split:has(#opt-elements)', name: t('Elemente', 'Elements'), text: t('Die Symmetrieelemente in beiden Zeichnungen; hier zu Beginn aus.', 'The symmetry elements in both drawings; off at first in this mode.') },
        { showIt: '#m-display', name: t('Darstellung', 'View'), text: t('Die Namen der Kristallachsen.', 'The names of the crystal axes.') },
        ...TOOLBAR.slice(1),
      ],
    },
    {
      mode: 'zones', id: 'stereogram', viewport: '.p-a', urlState: ZONE,
      title: t('Stereogramm', 'Stereogram'),
      text: t(p('Jeder Pol ist die Normale einer Fläche. Die Pole einer Zone liegen auf dem Zonenkreis; die übrigen sind dann blass. Ein × zeigt, wo die Zonenachse die Kugel durchstösst, 90° von jedem Pol der Zone; angeschrieben ist die Richtung, die zur oberen Halbkugel zeigt, also unter Umständen die Gegenrichtung zu den Kenndaten. Bei mehr als drei Zonen ist nur die Achse der markierten angeschrieben.'),
        p('Each pole is the normal of a face. The poles of a zone lie on the zone circle; the others are then faded. A × shows where the zone axis pierces the sphere, 90° from every pole of the zone; its name is that of the direction pointing to the upper hemisphere, which may be opposite to the one in the key data. With more than three zones only the axis of the marked one is named.')),
      entryList: [
        { showIt: '#image-a', name: t('Flächen wählen', 'Choose faces'), text: t('Antippen eines Pols wählt die Fläche; bei „Zone“ und „Winkel“ wählt nochmaliges Antippen sie ab. Bei „Zone“ kann man beliebig viele wählen: Jede weitere zeigt ihre Zonen mit allen schon gewählten. Bei „Fläche“ kommt sie zu den gemessenen; nochmaliges Antippen markiert die Messung nur, „Von vorn“ verwirft alle. Liegen zwei Pole übereinander, nimmt das erste Antippen den oberen und das zweite den unteren; bei „Zone“ und „Winkel“ nehmen die nächsten beiden sie in derselben Reihenfolge zurück.', 'Tap a pole to choose the face; with “Zone” and “Angle”, tapping again drops it. With “Zone” any number can be chosen: each further one shows its zones with all those already chosen. With “Face” it joins the measured faces; tapping again only marks the measurement, and “Start again” discards them all. Where two poles lie on top of each other, the first tap takes the upper one and the second the lower one; with “Zone” and “Angle” the next two drop them in the same order.') },
        { showIt: '[data-large="a"]', name: t('Allein zeigen', 'Show alone'), text: t('Nur das Stereogramm; nochmals für beide.', 'The stereogram only; again for both.') },
        { showIt: '.p-a .infobtn', name: 'ⓘ', text: t('Kurze Erklärung zu dieser Zeichnung.', 'A short explanation of this drawing.') },
      ],
    },
    {
      mode: 'zones', id: 'construction', viewport: '.p-b', urlState: ZONE,
      title: t('Kristall', 'Crystal'),
      text: t(p('Der Kristall, dessen Flächen man antippt. Gewählte Flächen sind gelb, am Kristall und an ihren Polen im Stereogramm. Bei einer Zone behalten ihre Flächen die volle Farbe, die übrigen werden blass; dazu kommen Ring und Achse. Einen Winkel zeigt er mit den beiden Flächennormalen und dem Bogen dazwischen.', 'Eine offene Form lässt sich auch hier mit dem Knopf „Offene Form“ durch graue Flächen schliessen.'),
        p('The crystal whose faces you tap. Chosen faces are yellow, on the crystal and at their poles in the stereogram. With a zone its faces keep their full colour and the others turn pale; a ring and an axis are added. An angle is shown with the two face normals and the arc between them.', 'Here too the button “Open form” closes an open form with grey faces.')),
      entryList: [
        { showIt: '#image-b', name: t('Fläche antippen', 'Tap a face'), text: t('Wählt die Fläche; Ziehen dreht den Kristall, Mausrad oder zwei Finger vergrössern.', 'Chooses the face; drag to turn the crystal, mouse wheel or two fingers to zoom.') },
        { showIt: '#view-oblique', name: t('Blickrichtung', 'Viewing direction'), text: t('Schräg oder genau entlang einer Richtung.', 'Oblique or exactly along a direction.') },
        { showIt: '#view-zone', name: t('Zonenachse', 'Zone axis'), text: t('Blickt entlang der Achse der gewählten Zone. Der Zonenkreis erscheint dann als Kreis, und die Flächennormalen der Zone liegen in der Bildebene: Die Winkel zwischen ihnen sieht man unverzerrt.', 'Looks along the axis of the chosen zone. The zone circle is then seen as a circle, and the face normals of the zone lie in the image plane: the angles between them are seen undistorted.') },
      ],
    },
    {
      mode: 'zones', id: 'measure', viewport: '.zoneboxes', urlState: ZONE,
      title: t('Messen und Anzeigen', 'Measure and show'),
      text: t(p('Unter „Messen“ stehen drei Werkzeuge: „Zone“, „Winkel“ und „Fläche“. Der Hinweis darunter sagt, was zu tun ist. Unter „Anzeigen“ steht, was zusätzlich gezeichnet wird.'),
        p('“Measure” has three tools: “Zone”, “Angle” and “Face”. The hint below says what to do. “Show” sets what is drawn in addition.')),
      entryList: [
        { showIt: '#tools', name: t('Werkzeug', 'Tool'), text: t('„Zone“: zwei nicht parallele Flächen legen eine Zone fest. „Winkel“: zwei Flächen, der Winkel dazwischen. „Fläche“: Fläche für Fläche, mit φ und ρ; so entsteht das Stereogramm.', '“Zone”: two faces that are not parallel fix a zone. “Angle”: two faces and the angle between them. “Face”: face by face, with φ and ρ; this builds up the stereogram.') },
        { showIt: '#face-add', name: t('Fläche wählen', 'Choose a face'), text: t('Dasselbe wie Antippen, aus der Liste. Mit der Tastatur: mit den Pfeiltasten wählen, dann Eingabetaste.', 'The same as tapping, from a list. With the keyboard: step through it with the arrow keys, then press Enter.') },
        { showIt: '#tool-all', name: t('Alle Zonen', 'All zones'), text: t('Bei „Zone“, sobald eine Fläche gewählt ist: legt alle Zonen mit drei oder mehr Flächen, welche die erste gewählte Fläche hat, ins Bild (hat sie keine solche Zone, ihre Zonen mit zwei Flächen). Weitere Flächen werden dabei nicht gewählt. Zonen aus nur zwei Flächen kommen durch Antippen dazu.', 'With “Zone”, once a face is chosen: puts all zones of three or more faces that the first chosen face has into the picture (if it has no such zone, its zones of two faces). No further faces are chosen by this. Zones of only two faces are added by tapping.') },
        { showIt: '#tool-clear', name: t('Löschen bzw. Von vorn', 'Clear or Start again'), text: t('„Löschen“ nimmt alle Flächen und Zonen aus dem Bild, „Von vorn“ verwirft die Messungen. Bei „Fläche“ zeigt „Alle zeigen“ alle Flächen auf einmal.', '“Clear” takes all faces and zones out of the picture, “Start again” discards the measurements. With “Face”, “Show all” shows all faces at once.') },
        { showIt: '#zone-wulff', name: t('Wulffsches Netz', 'Wulff net'), text: t('Unter dem Stereogramm, mit „Netz drehen“; darauf liest man Winkel auf Grosskreisen ab.', 'Under the stereogram, turned with “Turn the net”; on it you read angles on great circles.') },
        { showIt: '#opt-all', name: t('Alle Indizes', 'All indices'), text: t('Beschriftet alle Pole.', 'Labels all poles.') },
        { showIt: '#opt-ball', name: t('Umkugel und Pole', 'Sphere and poles'), text: t('Zeigt in 3D die Kugel mit den Flächennormalen und Polen.', 'Shows in 3D the sphere with the face normals and poles.') },
        { showIt: '#opt-edges', name: t('Parallele Kanten', 'Parallel edges'), text: t('Zeichnet auf dem Kristall die Kanten dick, in denen sich Flächen der gewählten Zone schneiden. Sie sind der Zonenachse parallel. Treffen sich keine zwei Flächen der Zone an einer Kante, gibt es nichts zu zeigen.', 'Draws thick the edges of the crystal in which faces of the chosen zone meet. They are parallel to the zone axis. Where no two faces of the zone meet in an edge, there is nothing to show.') },
        { showIt: '#opt-normals', name: t('Normalen der Zone', 'Zone normals'), text: t('Zeigt in 3D nur für die Flächen der gewählten Zone die Normalen, Pole und Indizes. Die Pole liegen auf dem Zonenring.', 'Shows in 3D the normals, poles and indices of the faces of the chosen zone only. The poles lie on the zone ring.') },
      ],
    },
    {
      mode: 'zones', id: 'keydata', viewport: '#info', urlState: ZONES,
      title: t('Kenndaten', 'Key data'),
      text: t(p('Die Ergebnisse des gewählten Werkzeugs. Ein ⓘ oben erklärt jede Angabe.'), p('The results of the chosen tool. The ⓘ at the top explains each entry.')),
      entryList: [
        { showIt: '#info .facts', name: t('Ergebnis', 'Result'), text: t('Zonenachse und Flächen der markierten Zone, die beiden Winkel oder φ und ρ. Bei „Fläche“ folgt das Messprotokoll: die Flächen in der Reihenfolge des Messens; × nimmt eine Messung weg.', 'Zone axis and faces of the marked zone, the two angles, or φ and ρ. With “Face” the measurements follow: the faces in the order of measuring; × removes one.') },
        { showIt: '#info .shownzones', name: t('Im Bild', 'In the picture'), text: t('Die Zonen, die gezeichnet sind: direkt gewählte und die aus den gewählten Flächen. Die markierte ist dick gezeichnet; auf sie beziehen sich ihre Angaben, der Blick „Zonenachse“, die Normalen der Zone und die parallelen Kanten. Antippen markiert eine Zone, × nimmt sie weg; die gewählten Flächen bleiben. Eine so weggenommene Zone kommt zurück, wenn man eine ihrer Flächen ab- und wieder antippt oder eine weitere Fläche der Zone wählt; eine Zone mit drei oder mehr Flächen auch über die Liste der Zonen.', 'The zones that are drawn: those picked directly and those of the chosen faces. The marked one is drawn thick; its data, the view “Zone axis”, the zone normals and the parallel edges belong to it. Tap a zone to mark it, × takes it away; the chosen faces stay. A zone taken away in this way comes back by tapping one of its faces off and on again or by choosing a further face of the zone; a zone of three or more faces also from the list of zones.') },
        { showIt: '#info .catalogue', name: t('Zonen dieses Kristalls', 'Zones of this crystal'), text: t('Alle Zonen mit drei oder mehr Flächen, gleichwertige Achsen ⟨<i>uvw</i>⟩ zusammen. Eine Zeile öffnet die Achsen, ohne am Bild etwas zu ändern; ein Knopf legt diese Zone ins Bild oder nimmt sie weg.', 'All zones with three or more faces, equivalent axes ⟨<i>uvw</i>⟩ together. A row opens the axes without changing the picture; a button puts that zone into the picture or takes it away.') },
      ],
    },
  ],
  firstStepsList: [],
  experiments: EXPERIMENTS,
  chapter: CHAPTERS,
  guides: [
    {
      id: 'special-position', mode: 'group',
      title: t('Vom allgemeinen zum speziellen Pol', 'From the general to a special pole'),
      steps: [
        { question: t('Die Gruppe <i>mm</i>2 wählen. Im Stereogramm stehen der Ausgangspol (gestrichelt) und seine drei Bilder: vier Pole in allgemeiner Lage.', 'Choose the group <i>mm</i>2. The stereogram shows the starting pole (dashed) and its three images: four poles in a general position.'), action: { text: t('Gruppe mm2', 'Group mm2'), hash: GROUP } },
        { question: t('Den Ausgangspol auf eine Spiegelebene ziehen. Mit „Einrasten“ springt er genau darauf, und aus vier Polen werden zwei. Die Kenndaten nennen jetzt eine spezielle Lage.', 'Drag the starting pole onto a mirror plane. With “Snap” it jumps exactly onto it, and the four poles become two. The key data now name a special position.'), showIt: '#image-a', image: '#m=group&g=mm2&rho=59&az=0', action: { text: t('Pol auf der Spiegelebene', 'Pole on the mirror plane'), hash: '#m=group&g=mm2&rho=59&az=0' } },
        { question: t('In der Tabelle „Allgemeine und spezielle Lagen“ auf den Namen der Flächenform tippen: Die App zeigt diese Form bei den Kristallformen.', 'In the table “General and special positions”, tap the name of the face form: the app shows this form in crystal forms.') },
      ],
    },
    {
      id: 'distortion', mode: 'forms',
      title: t('Eine Form verzerren', 'Distorting a form'),
      steps: [
        { question: t('Das Oktaeder {111} in <i>m</i><span class="ov">3</span><i>m</i> wählen: acht gleichwertige Flächen.', 'Choose the octahedron {111} in <i>m</i><span class="ov">3</span><i>m</i>: eight equivalent faces.'), action: { text: t('Oktaeder', 'Octahedron'), hash: FORM } },
        { question: t('Unter „Gitter“ die Verzerrung entlang [001] wählen und den Faktor ändern. Die Symmetrie sinkt auf 4/<i>mmm</i>, aus dem Oktaeder wird eine tetragonale Dipyramide.', 'Under “Lattice”, choose the distortion along [001] and change the factor. The symmetry drops to 4/<i>mmm</i>, and the octahedron becomes a tetragonal dipyramid.'), showIt: '#distort', image: DISTORTED, action: { text: t('Entlang [001] gestreckt', 'Stretched along [001]'), hash: DISTORTED } },
      ],
    },
    {
      id: 'zone', mode: 'zones',
      title: t('Eine Zone finden und messen', 'Finding and measuring a zone'),
      steps: [
        { question: t('Den Modus „Zonen“ öffnen. Er beginnt mit einem Galenitkristall aus Würfel, Oktaeder und Rhombendodekaeder.', 'Open the mode “Zones”. It starts with a galena crystal of cube, octahedron and rhombic dodecahedron.'), action: { text: t('Galenit', 'Galena'), hash: '#m=zones&g=m-3m&ex=galena' } },
        { question: t('Mit dem Werkzeug „Zone“ die Würfelfläche (001) und die Oktaederfläche (111) antippen. Die Kenndaten nennen die Zonenachse und alle Flächen, die in dieser Zone liegen.', 'With the tool “Zone”, tap the cube face (001) and the octahedron face (111). The key data name the zone axis and all faces that lie in this zone.'), showIt: '#image-b', image: ZONE, action: { text: t('Die Zone zeigen', 'Show the zone'), hash: ZONE } },
        { question: t('Das Wulffsche Netz einschalten und drehen, bis beide Pole auf einem Grosskreis liegen: Die Grade dazwischen sind der Winkel der Normalen, hier 54,7°.', 'Switch on the Wulff net and turn it until both poles lie on a great circle: the degrees between them are the angle between the normals, here 54.7°.') },
      ],
    },
    {
      id: 'quartz', mode: 'forms',
      title: t('Rechts- und Linksquarz vergleichen', 'Comparing right and left quartz'),
      steps: [
        { question: t('Im Menü der Formen den Beispielkristall „Rechtsquarz“ wählen.', 'In the menu of forms, choose the example crystal “Right quartz”.'), action: { text: t('Rechtsquarz', 'Right quartz'), hash: QUARTZ } },
        { question: t('Dann „Linksquarz“ wählen und die Stereogramme vergleichen: Das eine ist das Spiegelbild des anderen.', 'Then choose “Left quartz” and compare the stereograms: one is the mirror image of the other.'), action: { text: t('Linksquarz', 'Left quartz'), hash: '#m=forms&ex=quartz-left' } },
      ],
    },
  ],
  parts: [
    {
      id: 'background', urlState: GROUP,
      title: t('Fachlicher Hintergrund', 'Background'),
      areas: [
        { id: 'projection', title: t('Die stereographische Projektion', 'The stereographic projection'), entryList: [], text: p(CONSTRUCTION, t('Ein Pol steht für die Normale einer Kristallfläche. Das Stereogramm zeigt so die Winkel zwischen den Flächen, unabhängig davon, wie gross die einzelnen Flächen sind.', 'A pole stands for the normal of a crystal face. The stereogram thus shows the angles between the faces, whatever the size of the single faces.')) },
        { id: 'elements', title: t('Zeichen der Symmetrieelemente', 'Symbols of the symmetry elements'), entryList: [], text: p(SYMBOLS) },
        { id: 'symbol', title: t('Das Symbol der Punktgruppe', 'The symbol of the point group'), entryList: [], text: p(DIRECTIONS, HEXAGONAL, term(['Volles Symbol', 'Full symbol'], FACTS.full.tip)) },
        { id: 'operations', title: t('Operationen und Lagen', 'Operations and positions'), entryList: [], text: p(OPERATIONS, POSITIONS) },
        { id: 'classes', title: t('Laue-Klasse, Enantiomorphie, Polarität', 'Laue class, enantiomorphism, polarity'), entryList: [], text: p(term(['Laue-Klasse', 'Laue class'], FACTS.laue.more!), term(['Zentrosymmetrisch', 'Centrosymmetric'], FACTS.centro.tip), term(['Enantiomorph', 'Enantiomorphic'], FACTS.enantio.more!), term(['Polar', 'Polar'], FACTS.polar.more!)) },
        { id: 'forms', title: t('Flächenformen', 'Face forms'), entryList: [], text: p(t('Eine Form besteht aus allen Flächen, die durch die Symmetrie der Punktgruppe auseinander hervorgehen.', 'A form consists of all faces that the symmetry of the point group maps onto one another.'), term(['Allgemeine und spezielle Lage', 'General and special position'], FACTS.position.tip), term(['Offene und geschlossene Formen', 'Open and closed forms'], FACTS.closed.more!), term(['Eigensymmetrie', 'Eigensymmetry'], FACTS.eigen.tip)) },
        { id: 'habit', title: t('Tracht und Habitus', 'Combination of forms and habit'), entryList: [], text: p(t('Die Tracht ist die Gesamtheit der Formen, die ein Kristall kombiniert; der Habitus ist seine Gestalt nach den Ausdehnungen.', 'The combination of forms is the set of forms a crystal shows; the habit is its shape by its extents.'), HABIT_TYPES) },
        { id: 'zones', title: t('Zonen und Winkel', 'Zones and angles'), entryList: [], text: p(
          t('Eine Zone ist eine Schar von Flächen, deren Schnittkanten parallel sind; die Richtung der Kanten ist die Zonenachse [<i>uvw</i>]. Schon zwei nicht parallele Flächen legen eine Zone fest. Eine Fläche (<i>hkl</i>) gehört dazu, wenn <i>hu</i> + <i>kv</i> + <i>lw</i> = 0 (Zonengleichung). Die Flächennormalen einer Zone liegen in einer Ebene, ihre Pole also auf einem Grosskreis.', 'A zone is a set of faces whose intersection edges are parallel; the direction of the edges is the zone axis [<i>uvw</i>]. Two faces that are not parallel already fix a zone. A face (<i>hkl</i>) belongs to it if <i>hu</i> + <i>kv</i> + <i>lw</i> = 0 (zone law). The face normals of a zone lie in one plane, so their poles lie on a great circle.'),
          t('Das Reflexionsgoniometer misst den Winkel zwischen zwei Flächennormalen. Er ist 180° minus der Winkel zwischen den Flächen. Mit dem zweikreisigen Goniometer erhält man für jede Fläche Azimut φ und Poldistanz ρ, die man mit dem Wulffschen Netz in das Stereogramm einträgt.', 'A reflecting goniometer measures the angle between two face normals. It is 180° minus the angle between the faces. With a two-circle goniometer you get azimuth φ and pole distance ρ for each face, which you plot in the stereogram with the Wulff net.')) },
      ],
    },
    {
      id: 'learn', urlState: GROUP,
      title: t('Lernen, Skript und Quiz', 'Learn, notes and quiz'),
      areas: [
        { id: 'start', title: t('Lernen', 'Learn'), entryList: [], text: p(
          t('„Lernen“ oben neben „Erkunden“ zeigt 22 Einheiten, nach den Kapiteln des <a href="notes.de.html">Skripts</a> geordnet. „Anfangen“ öffnet die erste Einheit, später führt „Weiterlernen“ zur zuletzt geöffneten; daneben liegen das ganze Skript und das Quiz über mehrere Kapitel.', '“Learn” at the top, next to “Explore”, shows 22 units, ordered by the chapters of the <a href="notes.html">lecture notes</a>. “Start” opens the first unit, later “Continue” leads to the one opened last; next to it are the whole notes and the quiz across chapters.'),
          t('Bei jeder Einheit steht, wie viele ihrer Fragen zuletzt richtig beantwortet sind. Gezählt werden die Stufen 1 und 2, bei Einheiten mit Fragen nur der Stufe 3 diese. Auf dem Handy führen „Skript“ und „Quiz“ oben direkt zu den Texten und Fragen.', 'Each unit shows how many of its questions were last answered correctly. Levels 1 and 2 count, in units with questions of level 3 only, those. On a phone, “Notes” and “Quiz” at the top lead directly to the texts and questions.')) },
        { id: 'unit', title: t('Eine Einheit', 'A unit'), entryList: [], text: p(
          t('In einer Einheit bleiben Werkzeugzeile und Zeichnungen wie unter „Erkunden“. Darunter liegen die Daten und Werkzeuge in Reitern, rechts (in schmalen Fenstern unten) die drei Schritte „Lesen“, „Ausprobieren“ und „Prüfen“. Beim Öffnen stellt die Einheit die erste Abbildung ihres Lesetexts in der Zeichnung ein; „In der Zeichnung zeigen“ tut das bei jeder weiteren.', 'In a unit the toolbar and the drawings stay as in “Explore”. Below them are the data and tools as tabs, on the right (below in narrow windows) the three steps “Read”, “Try” and “Test”. On opening, the unit puts the first figure of its reading text into the drawing; “Show in the drawing” does so for every other one.'),
          t('„Ausprobieren“ enthält die Experimente der Einheit: zuerst vermuten, dann auf den Knopf drücken, der die Zeichnung einstellt, und vergleichen. Geht eine Frage von einem Bild aus, stellt die App es beim Öffnen des Schritts ein; nach dem Knopf wechselt ein Schalter zwischen diesem Bild und dem Ergebnis. Am Ende steht der Hintergrund: warum es so ist und wozu man es braucht. Die mit ↻ markierten stellen stattdessen jedes Mal eine neue Aufgabe. In der Liste bedeutet ✓, dass die Vermutungen zuletzt zutrafen, und ○, dass das Experiment durchgespielt wurde.', '“Try” holds the experiments of the unit: guess first, then press the button that sets the drawing, and compare. Where a question starts from a picture, the app sets it when the step opens; after the button a switch changes between that picture and the result. At the end comes the background: why it is so and what it is needed for. Those marked ↻ set a new task each time instead. In the list, ✓ means that your guesses were last right, and ○ that the experiment was played through.'),
          t('„Prüfen“ stellt die Fragen der Einheit, nach Stufen getrennt und höchstens fünf je Runde, mit demselben Lernstand wie das Quiz. Mit „⤢“ stehen Text und Fragen über die ganze Breite. Die Nummer der Einheit steht in der Adresse, so lässt sich eine Einheit als Link weitergeben.', '“Test” asks the questions of the unit, by level and at most five per round, with the same progress as the quiz. With “⤢”, text and questions take the whole width. The number of the unit is in the address, so a unit can be passed on as a link.')) },
        { id: 'quiz', title: t('Quiz', 'Quiz'), entryList: [], text: p(
          t('Das <a href="quiz.html">Quiz</a> prüft die Lernziele des <a href="notes.de.html">Skripts</a>. Man wählt eine Stufe, die Kapitel und die Anzahl der Fragen. Nach jeder Antwort folgen eine Erklärung, der passende Abschnitt im Skript, Literatur zum Nachlesen und, wo es passt, ein Link, der die Ansicht in der App öffnet. Am Ende jedes Skriptkapitels führen Links zu seinen Fragen.', 'The <a href="quiz.html">quiz</a> checks the learning objectives of the <a href="notes.html">lecture notes</a>. You choose a level, the chapters and the number of questions. After each answer come an explanation, the matching section of the notes, references for further reading and, where it fits, a link that opens the view in the app. At the end of each chapter of the notes, links lead to its questions.'),
          t('Welche Fragen zuletzt richtig beantwortet waren, merkt sich nur dieser Browser. Auf der Auswahlseite des Quiz lässt sich dieser Stand unten löschen.', 'Which questions were last answered correctly is remembered in this browser only. It can be deleted at the bottom of the quiz’s start page.')) },
      ],
    },
  ],
  questions: [
    { id: 'fewer-poles', question: t('Warum sehe ich weniger Pole, als die Gruppe Operationen hat?', 'Why do I see fewer poles than the group has operations?'), app: '#m=group&g=mm2&rho=59&az=0', answer: t(p('Der Ausgangspol liegt dann auf einem Symmetrieelement. Mehrere Operationen lassen ihn an seinem Platz, deshalb fallen Bilder zusammen. Die Kenndaten sagen, wie viele.'), p('The starting pole then lies on a symmetry element. Several operations leave it in place, so images coincide. The key data say how many.')) },
    { id: 'dot-in-circle', question: t('Was bedeutet ein Punkt in einem Ring?', 'What does a dot inside a circle mean?'), app: '#m=group&g=mmm', answer: t(p('Zwei Pole liegen genau übereinander, einer auf der oberen und einer auf der unteren Halbkugel.'), p('Two poles lie exactly on top of each other, one on the upper and one on the lower hemisphere.')) },
    { id: 'greyed', question: t('Warum sind „Flächenpole“ oder „Einrasten“ grau?', 'Why are “Face poles” or “Snap” greyed out?'), answer: t(p('Bei den Punktgruppen gehören die Pole zum Objekt: Ohne „Objekt“ lassen sich die Flächenpole nicht einschalten. „Einrasten“ braucht beides, „Objekt“ und „Flächenpole“, denn ohne Pol gibt es nichts zu ziehen.'), p('In point groups the poles belong to the object: without “Object”, the face poles cannot be switched on. “Snap” needs both, “Object” and “Face poles”, since without a pole there is nothing to drag.')) },
    { id: 'locked-sliders', question: t('Warum lassen sich manche Regler im Gitter nicht bewegen?', 'Why can some sliders of the lattice not be moved?'), answer: t(p('Das Kristallsystem legt diese Werte fest, zum Beispiel alle Winkel auf 90° im kubischen System. Neben „Gitter“ steht, was gilt. Bei den Formen kann man unter „Verzerrung“ alle Parameter freigeben und sehen, wie die Symmetrie sinkt.'), p('The crystal system fixes these values, for example all angles to 90° in the cubic system. Next to “Lattice” you can see what holds. For the forms you can set all parameters free under “Distortion” and watch the symmetry drop.')) },
    { id: 'same-stereogram', question: t('Warum ändert sich das Stereogramm nicht, wenn ich Grösse oder Abstand ändere?', 'Why does the stereogram not change when I change size or distance?'), app: FORM, answer: t(p('Die Pole hängen nur von den Richtungen der Flächennormalen ab. Ändern lässt sich das Stereogramm über die Winkel und Achsenverhältnisse des Gitters. Eine Ausnahme: Wird beim Beispielkristall eine Fläche ganz weggeschnitten, verschwindet auch ihr Pol.'), p('The poles depend on the directions of the face normals only. The stereogram changes with the angles and axial ratios of the lattice. One exception: if in an example crystal a face is cut away completely, its pole disappears too.')) },
    { id: 'missing-zone', question: t('Warum fehlt eine Zone in der Liste?', 'Why is a zone missing from the list?'), app: '#m=zones&g=321&ex=quartz-right', answer: t(p('Die Liste nennt nur Zonen mit drei oder mehr Flächen dieses Kristalls; so bleibt sie kurz. Zonen mit nur zwei Flächen gibt es nur bei Kristallen ohne Inversionszentrum, etwa bei Quarz. Zwei nicht parallele Flächen legen immer eine Zone fest: Man wählt sie an, dann zeigt die App Achse und Zonenkreis.'), p('The list names only the zones with three or more faces of this crystal, which keeps it short. Zones with only two faces occur only for crystals without an inversion centre, quartz for example. Two faces that are not parallel always fix a zone: choose them, and the app shows the axis and the zone circle.')) },
  ],
  replaced: {
    'toolbar-drawings': t(
      p('Die <b>Werkzeugzeile</b> bestimmt, was gezeigt wird. Knöpfe, die nur eine Zeichnung betreffen, stehen an dieser. Die <b>Legende</b> unter den Zeichnungen nennt die Zeichen. Darunter liegen die Regler, rechts (in schmalen Fenstern unten) die <b>Kenndaten</b>.'),
      p('The <b>toolbar</b> determines what is shown. Buttons that concern one drawing only are at that drawing. The <b>legend</b> below the drawings names the symbols. Below are the sliders, and on the right (below in narrow windows) the <b>key data</b>.')),
    'locked': t(
      p('Was gerade nicht wirken kann, ist blass und gesperrt, behält aber seine Einstellung: etwa „Flächenpole“ bei den Punktgruppen ohne Objekt, „Indizes“ ohne Flächenpole, Regler im Gitter, die das Kristallsystem festlegt, oder „Abstand“ bei einer geschlossenen Form.'),
      p('What cannot take effect at the moment is faded and disabled but keeps its setting: for example “Face poles” in point groups without the object, “Indices” without face poles, sliders of the lattice that the crystal system fixes, or “Distance” for a closed form.')),
    'colors': t(
      p('Die Zeichen der Symmetrieelemente folgen den <i>International Tables for Crystallography</i>. Mit „Nach Blickrichtung färben“ hat jede Blickrichtung ihre Farbe, in den Zeichnungen wie in den Kenndaten. Die Formen eines Beispielkristalls haben eigene Farben, und die Pole lassen sich nach Händigkeit färben. Die Symmetrieelemente erkennt man auch ohne Farbe an Zeichen und Linien. Die Händigkeit und die Formen eines Beispielkristalls unterscheidet in den Zeichnungen die Farbe; die Legende nennt, was welche bedeutet.'),
      p('The symbols of the symmetry elements follow the <i>International Tables for Crystallography</i>. With “Colour by viewing direction” each viewing direction has its colour, in the drawings as in the key data. The forms of an example crystal have their own colours, and the poles can be coloured by handedness. The symmetry elements can be told apart without colour, by their symbols and lines. Handedness and the forms of an example crystal are told apart in the drawings by colour; the legend says which is which.')),
    'storage': t(
      p('Die App merkt sich im Browser die letzte Ansicht, die zuletzt geöffnete Einheit, die Sprache und Hell oder Dunkel, dazu den Stand von Quiz und Experimenten. Nichts davon verlässt das Gerät; es gibt kein Konto. Ein anderer Browser oder ein anderes Gerät beginnt von vorn. Ändert sich in der Entwicklung das Format, geht die gespeicherte Ansicht verloren.'),
      p('The app remembers the last view, the unit opened last, the language and light or dark in the browser, and the progress of quiz and experiments. None of this leaves your device; there is no account. Another browser or another device starts afresh. If the format changes during development, the saved view is lost.')),
    'reset': t(
      p('„Zurücksetzen“ in der Werkzeugzeile (in schmalen Fenstern im ☰-Menü) fragt nach und stellt beim zweiten Klick alle Einstellungen der Ansicht auf den Anfang. Modus, Sprache, Hell oder Dunkel und der Stand von Quiz und Experimenten bleiben. „Zurücksetzen“ unter „Gitter“ bzw. „Gestalt“ stellt nur die Werte dieses Kastens zurück.'),
      p('“Reset” in the toolbar (in narrow windows in the ☰ menu) asks first, and a second click puts all settings of the view back to the start. Mode, language, light or dark and the progress of quiz and experiments stay. “Reset” under “Lattice” and “Shape” restores only those values.')),
    'offline': t(
      p('Nach dem ersten Aufruf funktionieren App und Hilfe auch ohne Netz; eine neue Version wird beim nächsten Öffnen mit Netz geladen. Über das Menü des Browsers lässt sich die App auf dem Home-Bildschirm ablegen (Safari: „Zum Home-Bildschirm“) oder installieren. Sie lädt keine Schriften oder Skripte von Dritten und sendet keine Daten.'),
      p('After the first visit, the app and this help also work without a network; a new version is loaded the next time you open the app with a network. Through the menu of the browser you can put the app on the home screen (Safari: “Add to Home Screen”) or install it. It loads no fonts or scripts from third parties and sends no data.')),
    'export': t(
      p('Das Menü „Teilen“ speichert das Stereogramm als PNG oder SVG oder legt es als Bild in die Zwischenablage; die 3D-Konstruktion gibt es als PNG. Exportiert wird immer in den hellen Farben mit durchsichtigem Hintergrund. Auf dem Telefon gibt es das Menü nicht.'),
      p('The “Share” menu saves the stereogram as PNG or SVG or puts it on the clipboard as an image; the 3D construction is available as PNG. Export always uses the light colours with a transparent background. On a phone the menu is not there.')),
    'devices': t(
      p('Gedacht ist die App für Laptop und iPad; auf dem Telefon kann man sie ansehen. Mit der Maus erscheint ein Tooltip nach kurzem Verweilen; mit Touch stehen die Erklärungen im ⓘ der Bereiche. In schmalen oder niedrigen Fenstern liegen Sprache, Hell/Dunkel, Hilfe und „Zurücksetzen“ im Menü „☰“. Auf dem Telefon wählt man den Modus in einem Menü, sieht eine Zeichnung und findet Schalter und Polregler unter „Ansicht“; im Modus „Zonen“ gibt es dort nur das Werkzeug „Zone“.'),
      p('The app is meant for laptop and iPad; on a phone you can look at it. With the mouse a tooltip appears after resting briefly; with touch the explanations are in the ⓘ of the areas. In narrow or low windows, language, light or dark, help and “Reset” are in the “☰” menu. On a phone you choose the mode in a menu, one drawing is shown, and switches and pole sliders are under “View”; the mode “Zones” has only the tool “Zone” there.')),
    'keyboard': t(
      p('Die Tabulatortaste führt durch die Bedienelemente; das Element mit dem Fokus zeigt seinen Tooltip, Escape schliesst ihn und ein offenes Menü und verlässt das Vollbild. Liegt der Fokus auf dem Stereogramm, vergrössern + und −, 0 zeigt wieder alles, und die Pfeiltasten verschieben den vergrösserten Ausschnitt. Den Ausgangspol bewegt man mit den Reglern ρ und φ.', 'Die Kenndaten fassen als Text zusammen, was die Zeichnungen zeigen, auch für Screenreader.'),
      p('The tab key moves through the controls; the element with the focus shows its tooltip, Escape closes it and an open menu and leaves full screen. With the focus on the stereogram, + and − zoom, 0 shows everything again, and the arrow keys move the zoomed view. The starting pole is moved with the sliders ρ and φ.', 'The key data sum up as text what the drawings show, also for screen readers.')),
  },
  without: ['parts', 'family', 'tools', 'firstSteps'],
};
