// Tooltips of the controls (shared guide §5.3), by element id, and the explanations behind the ⓘ of each area.
//
// Sources of the statements on the subject (not shown in the app):
// - ITA = International Tables for Crystallography, Vol. A, 6th ed. (2016): frame of the drawings, dots and circles
//   (3.2.1.2.1); positions of the Hermann–Mauguin symbol (Table 2.1.3.1); general and special forms, limiting forms,
//   face symmetry, eigensymmetry (3.2.1.2.2, 3.2.1.2.3); open and closed forms (3.2.1.2.4); enantiomorphism, polar
//   directions, pyroelectric classes (3.2.2.1.3, 3.2.2.1.4, 3.2.2.5); Laue classes (Table 3.2.2.1); sense of a rotation
//   as in the general positions of the space-group tables (Part 2); four indices (hkil) of hexagonal axes with
//   i = −(h + k) (Table 3.2.3.2).
// - Borchardt-Ott & Sowa, Kristallographie, 9th ed. (2018): construction of the stereogram, zone circle, angle between
//   the normals (5.4); zone and zone axis (5.2); zone law and the axis of two faces (3.5); reflection goniometer (5.5);
//   Wulff net, azimuth φ and pole distance ρ (5.6); Laue groups and what X-ray diffraction shows (13.4, 13.5).

import type { Section } from '@symcrys/app-kit/js/help.js';
import { t } from '@symcrys/app-kit/js/language.js';

export const TIPS: Record<string, string> = {
  'area-explore': t('Die Zeichnungen: Punktgruppen, Kristallformen und Zonen.', 'The drawings: point groups, crystal forms and zones.'),
  'area-learn': t('Die Einheiten mit Skript und Quiz.', 'The units with notes and quiz.'),
  'area-notes': t('Das Skript zum Stoff.', 'The notes on the subject.'),
  'area-quiz': t('Fragen zum Stoff.', 'Questions on the subject.'),
  'e-overview': t('Zurück zur Übersicht der Einheiten.', 'Back to the overview of the units.'),
  'e-back': t('Vorige Einheit.', 'Previous unit.'),
  'e-forward': t('Nächste Einheit.', 'Next unit.'),
  'e-large': t('Text und Fragen über die ganze Breite; nochmals mit den Zeichnungen.', 'Show text and questions over the whole width; again with the drawings.'),
  'e-tab-keyData': t('Die Kenndaten zur Zeichnung.', 'The key data of what is drawn.'),
  'e-tab-operations': t('Die Symmetrieoperationen nach Richtungen.', 'The symmetry operations by direction.'),
  'e-tab-positions': t('Die allgemeinen und speziellen Lagen.', 'The general and special positions.'),
  'e-tab-shape': t('Gitter und Gestalt des Kristalls.', 'Lattice and shape of the crystal.'),
  'e-tab-read': t('Der Lesetext der Einheit.', 'The reading text of the unit.'),
  'e-tab-try': t('Die Experimente der Einheit.', 'The experiments of the unit.'),
  'e-tab-check': t('Die Fragen zur Einheit.', 'The questions on the unit.'),
  'e-next': t('Zum nächsten Abschnitt oder zu den Experimenten.', 'On to the next section or to the experiments.'),
  'tab-group': t('Symmetrie einer Punktgruppe an einem Objekt.', 'The symmetry of a point group on an object.'),
  'tab-forms': t('Die Kristallformen der Punktgruppen.', 'The crystal forms of the point groups.'),
  'tab-zones': t('Zonen, Winkel und Flächen an einem Kristall messen.', 'Measure zones, angles and faces on a crystal.'),
  'face-add': t('Eine Fläche des Kristalls aus der Liste wählen.', 'Choose a face of the crystal from the list.'),
  'tool-all': t('„Fläche“: alle Flächen zeigen. „Zone“: Zonen mit 3+ Flächen der ersten gewählten Fläche.', '“Face”: show all faces. “Zone”: the first chosen face’s zones of three or more faces.'),
  'tool-clear': t('Die Wahl bzw. die Messungen verwerfen.', 'Discard the choice or the measurements.'),
  'zone-wulff': t('Wulffsches Netz unter das Stereogramm legen.', 'Put the Wulff net under the stereogram.'),
  'zone-wulff-rot': t('Wulffsches Netz um die Blickrichtung drehen.', 'Turn the Wulff net about the viewing direction.'),
  'opt-all': t('Alle Flächenpole mit ihren Indizes beschriften.', 'Label all face poles with their indices.'),
  'opt-ball': t('Umkugel und Flächenpole in der 3D-Konstruktion zeigen.', 'Show the sphere and the face poles in the 3D construction.'),
  'opt-edges': t('Die Schnittkanten der gewählten Zone auf dem Kristall dick zeichnen.', 'Draw the intersection edges of the chosen zone thick on the crystal.'),
  'opt-normals': t('Nur die Flächen der gewählten Zone: Normalen, Pole und Indizes in 3D.', 'Only the faces of the chosen zone: normals, poles and indices in 3D.'),
  'form-back': t('Vorige Form.', 'Previous form.'),
  'form-forward': t('Nächste Form.', 'Next form.'),
  'opt-indices': t('Die Flächenpole mit ihren Indizes beschriften.', 'Label the face poles with their indices.'),
  'opt-fourindex': t('Flächen mit (hkil), i = −(h + k). Zonenachsen [uvw] und (hkl) × (hkl) bleiben dreistellig.', 'Faces as (hkil), i = −(h + k). Zone axes [uvw] and (hkl) × (hkl) keep three.'),
  'opt-facenormals': t('Die Flächennormalen in 3D. Ihr Durchstosspunkt durch die Kugel ist der Flächenpol.', 'The face normals in 3D. Where one pierces the sphere is the face pole.'),
  'opt-pattern': t('Ein Muster ohne eigene Symmetrie auf jeder Fläche: Seine Wiederholung zeigt die Flächensymmetrie.', 'A pattern without symmetry of its own on every face: its repetition shows the face symmetry.'),
  'group-back': t('Vorige Punktgruppe.', 'Previous point group.'),
  'group-forward': t('Nächste Punktgruppe.', 'Next point group.'),
  'opt-elements': t('Symmetrieelemente im Stereogramm zeigen.', 'Show the symmetry elements in the stereogram.'),
  'opt-object': t('Objekt in allgemeiner oder spezieller Lage und seine Bilder zeigen.', 'Show an object in general or special position and its images.'),
  'opt-poles': t('Flächenpole zeigen.', 'Show the face poles.'),
  'opt-hands': t('Pole nach der Händigkeit ihres Objekts färben.', 'Colour the poles by the handedness of their object.'),
  'opt-colors': t('Symmetrieelemente nach Blickrichtung färben.', 'Colour the symmetry elements by viewing direction.'),
  'opt-axes': t('Kristallachsen beschriften.', 'Label the crystal axes.'),
  'opt-wulff': t('Wulffsches Netz unter das Stereogramm legen.', 'Put the Wulff net under the stereogram.'),
  'wulff-rot': t('Wulffsches Netz um die Blickrichtung drehen.', 'Turn the Wulff net about the viewing direction.'),
  'pole-rho': t('Poldistanz ρ vom Nordpol (positiv) bzw. vom Südpol (negativ).', 'Pole distance ρ from the north pole (positive) or from the south pole (negative).'),
  'pole-az': t('Azimut φ, gemessen von b im Uhrzeigersinn.', 'Azimuth φ, measured clockwise from b.'),
  'lat-ba': t('Achsenverhältnis b/a.', 'Axial ratio b/a.'),
  'lat-ca': t('Achsenverhältnis c/a.', 'Axial ratio c/a.'),
  'lat-alpha': t('Winkel α zwischen b und c.', 'Angle α between b and c.'),
  'lat-beta': t('Winkel β zwischen a und c.', 'Angle β between a and c.'),
  'lat-gamma': t('Winkel γ zwischen a und b.', 'Angle γ between a and b.'),
  'distort': t('Gitter verzerren: entlang einer Richtung strecken oder alle Parameter freigeben.', 'Distort the lattice: stretch along a direction, or set all parameters free.'),
  'factor': t('Faktor der Streckung entlang der gewählten Richtung; unter 1 wird gestaucht.', 'Factor of the stretching along the chosen direction; below 1 compresses.'),
  'lattice-reset': t('Das Anfangsgitter dieses Kristallsystems, ohne Verzerrung.', 'The initial lattice of this crystal system, without distortion.'),
  'size': t('Grösse des Kristalls in der 3D-Konstruktion.', 'Size of the crystal in the 3D construction.'),
  'distance': t('Abstand vom Zentrum, in dem die offene Form endet, beim Beispielkristall der gewählten Form (Faktor).', 'Distance from the centre at which the open form ends, in an example crystal of the chosen form (factor).'),
  'factor-form': t('Die Form, deren Abstand der Regler ändert.', 'The form whose distance the slider changes.'),
  'projection': t('Die Richtung, die zum Betrachter zeigt: der Kristall dreht sich in der Umkugel.', 'The direction that points to the viewer: the crystal turns inside the sphere.'),
  'shape-reset': t('Die Anfangswerte der Gestalt.', 'The initial shape.'),
  'tool-snap': t('Der gezogene Pol rastet auf nahen Achsen und Spiegelebenen ein.', 'The dragged pole snaps onto axes and mirror planes nearby.'),
  'tool-unit': t('Asymmetrische Flächeneinheit tönen: Von jeder allgemeinen Form liegt ein Pol darin oder gleichwertige auf ihrem Rand.', 'Tint the asymmetric face unit: of every general form one pole lies in it, or equivalent ones on its edge.'),
  'copy-link': t('Adresse dieses Zustands kopieren.', 'Copy the address of this state.'),
  'export-a': t('Stereogramm kopieren oder speichern.', 'Copy or save the stereogram.'),
  'fullscreen-on': t('Die Zeichnungen so gross wie möglich, mit der Werkzeugzeile.', 'The drawings as large as possible, with the toolbar.'),
  'fullscreen-off': t('Zurück zur ganzen App (auch mit Esc).', 'Back to the whole app (also with Esc).'),
  'opt-sphere': t('Umkugel mit Gradnetz zeigen.', 'Show the sphere with its grid.'),
  'opt-globe': t('Nord- und Südpol und den Äquator der Umkugel zeigen.', 'Show north and south pole and the equator of the sphere.'),
  'opt-plane': t('Das Stereogramm in die Äquatorebene legen.', 'Put the stereogram into the equator plane.'),
  'tool-open': t('An: nur die Flächen der Form. Aus: graue Flächen schliessen den Körper, sie gehören nicht zur Form.', 'On: only the faces of the form. Off: grey faces close the body, they are not part of the form.'),
  'tool-bare': t('In 3D nur die Symmetrieelemente bzw. nur die Form. Stereogramm und Einstellungen bleiben.', 'In 3D only the symmetry elements, or only the form. Stereogram and options stay.'),
  'opt-rays': t('Strahlen von den Flächenpolen zum Süd- bzw. Nordpol zeigen.', 'Show the rays from the face poles to the south or north pole.'),
  'export-b': t('3D-Ansicht kopieren oder speichern.', 'Copy or save the 3D view.'),
  'view-oblique': t('Schräger Blick. Ziehen dreht die Konstruktion.', 'Oblique view. Drag to turn the construction.'),
  'view-zone': t('Blick entlang der Zonenachse: Der Zonenkreis erscheint als Kreis, die Flächennormalen der Zone liegen in der Bildebene.', 'Along the zone axis: the zone circle is seen as a circle, and the face normals of the zone lie in the image plane.'),
  'zoom-a-out': t('Verkleinern.', 'Zoom out.'),
  'zoom-a-in': t('Vergrössern.', 'Zoom in.'),
  'zoom-a-fit': t('Wieder ganz zeigen.', 'Show the whole again.'),
  'zoom-b-out': t('Verkleinern.', 'Zoom out.'),
  'zoom-b-in': t('Vergrössern.', 'Zoom in.'),
  'zoom-b-fit': t('Wieder ganz zeigen.', 'Show the whole again.'),
  'reset-all': t('Alles auf die Anfangseinstellungen zurücksetzen (mit Rückfrage).', 'Reset everything to the initial settings (asks first).'),
  'menu-button': t('Hell oder Dunkel, Sprache und Hilfe; in schmalen Fenstern auch Zurücksetzen.', 'Light or dark, language and Help; in narrow windows also Reset.'),
  'help-open': t('Hilfe zur Bedienung und zum Hintergrund.', 'Help on how to use the app and on the background.'),
};

/** Tooltips of the switch of the drawings, shown where there is room for one of them only. */
export const FIG_TIPS = { a: t('Das Stereogramm zeigen.', 'Show the stereogram.'), b: t('Die 3D-Konstruktion zeigen.', 'Show the 3D construction.') };

// ------------------------------------------------------------------ the facts of the key data

export type FactKey = 'full' | 'order' | 'laue' | 'centro' | 'enantio' | 'polar' | 'start' | 'indices' | 'faces' | 'faceSym' | 'eigen' | 'position' | 'closed' | 'closing' | 'total' | 'habit' | 'zoneAxis' | 'normalAngle' | 'zoneFaces' | 'anglePair' | 'interfacial' | 'azimuth' | 'polarDistance';

/** Per fact of the key data its tooltip and, where one sentence is not enough, the longer text of the ⓘ. */
export const FACTS: Record<FactKey, { tip: string, more?: string }> = {
  full: { tip: t('Zu jeder Blickrichtung Achse und Ebene; das kurze Symbol lässt weg, was daraus folgt.', 'Axis and plane of every viewing direction; the short symbol leaves out what follows from them.') },
  order: { tip: t('Zahl der Symmetrieoperationen; so viele Flächen hat die allgemeine Form.', 'Number of symmetry operations; the general form has that many faces.') },
  laue: {
    tip: t('Die Punktgruppe, um das Inversionszentrum ergänzt; es gibt 11 Laue-Klassen.', 'The point group with the inversion centre added; there are 11 Laue classes.'),
    more: t('Die Punktgruppe, um das Inversionszentrum ergänzt; es gibt 11 Laue-Klassen. Solange Friedels Gesetz gilt (ohne anomale Streuung), zeigt die Symmetrie der Röntgenreflexe nur die Laue-Klasse. Auslöschungen oder die Intensitätsstatistik können manchmal trotzdem zwischen Gruppen einer Klasse entscheiden.', 'The point group with the inversion centre added; there are 11 Laue classes. As long as Friedel’s law holds (without anomalous scattering), the symmetry of the X-ray reflections shows only the Laue class. Systematic absences or intensity statistics can sometimes still decide between groups of one class.'),
  },
  centro: { tip: t('Ja, wenn die Gruppe ein Inversionszentrum enthält: 11 der 32 Punktgruppen.', 'Yes if the group contains an inversion centre: 11 of the 32 point groups.') },
  enantio: {
    tip: t('Nur Drehungen: Der Kristall kann rechts- und linkshändig vorkommen.', 'Rotations only: the crystal can occur in a right- and a left-handed form.'),
    more: t('Die Gruppe enthält nur Drehungen, also weder Inversionszentrum noch Spiegelebene noch Inversionsachse. Solche Kristalle können in einer rechten und einer linken Form vorkommen, wie Quarz. Das gilt für 11 der 32 Punktgruppen.', 'The group contains rotations only, so neither an inversion centre nor a mirror plane nor a rotoinversion axis. Such crystals can occur in a right and a left form, like quartz. This holds for 11 of the 32 point groups.'),
  },
  polar: {
    tip: t('Es gibt eine polare Richtung ohne gleichwertige: nur dann ein bleibendes Dipolmoment.', 'There is a polar direction without equivalent ones: only then a permanent dipole moment.'),
    more: t('Die Gruppe hat eine Richtung, deren beide Enden verschieden sind und zu der es keine symmetrisch gleichwertige gibt. Nur entlang einer solchen Richtung kann ein Kristall ein bleibendes elektrisches Dipolmoment haben (Pyroelektrizität). Das sind 10 Punktgruppen: 1, 2, <i>m</i>, <i>mm</i>2, 3, 3<i>m</i>, 4, 4<i>mm</i>, 6, 6<i>mm</i>. Manchmal werden alle 21 Gruppen ohne Inversionszentrum polar genannt; das ist hier nicht gemeint.', 'The group has a direction whose two ends differ and to which no other direction is equivalent by symmetry. Only along such a direction can a crystal have a permanent electric dipole moment (pyroelectricity). These are 10 point groups: 1, 2, <i>m</i>, <i>mm</i>2, 3, 3<i>m</i>, 4, 4<i>mm</i>, 6, 6<i>mm</i>. Sometimes all 21 groups without inversion centre are called polar; that is not meant here.'),
  },
  start: {
    tip: t('Allgemein, wenn nur die Identität den Pol festlässt; speziell, wenn er auf einem Element liegt.', 'General if only the identity keeps the pole in place; special if it lies on an element.'),
    more: t('Allgemein, wenn nur die Identität den Pol festlässt; speziell, wenn er auf einem Symmetrieelement liegt. Die Zahl nennt die gleichwertigen Pole, der Buchstabe ist der Wyckoff-Buchstabe der Lage, und die Lagesymmetrie nennt die Operationen, die den Pol festlassen.', 'General if only the identity keeps the pole in place; special if it lies on a symmetry element. The number gives the equivalent poles, the letter is the Wyckoff letter of the position, and the site symmetry names the operations that keep the pole in place.'),
  },
  indices: { tip: t('Die Indizes aller gleichwertigen Flächen; Buchstaben stehen für freie Werte.', 'The indices of all equivalent faces; letters stand for free values.') },
  faces: { tip: t('Zahl der symmetrisch gleichwertigen Flächen.', 'Number of faces equivalent by symmetry.') },
  faceSym: { tip: t('Die Operationen, die eine Fläche auf sich selbst abbilden.', 'The operations that map a face onto itself.') },
  eigen: { tip: t('Symmetrie der Form als Körper für sich; sie kann höher sein als die der Punktgruppe.', 'Symmetry of the form as a body of its own; it can be higher than that of the point group.') },
  position: { tip: t('Allgemein, wenn nur die Identität eine Fläche festlässt; speziell, wenn ihr Pol auf einem Element liegt.', 'General if only the identity keeps a face in place; special if its pole lies on an element.') },
  closed: {
    tip: t('Geschlossen, wenn die Flächen der Form allein einen Körper umhüllen.', 'Closed if the faces of the form alone enclose a body.'),
    more: t('Geschlossen, wenn die Flächen der Form allein einen Körper umhüllen. Offene Formen (Pedion, Pinakoid, Sphenoid bzw. Dom, Prismen, Pyramiden) kommen nur zusammen mit anderen Formen vor.', 'Closed if the faces of the form alone enclose a body. Open forms (pedion, pinacoid, sphenoid or dome, prisms, pyramids) occur only together with other forms.'),
  },
  closing: { tip: t('Graue Flächen: nicht Teil der Form, sie schliessen nur den Körper der Zeichnung.', 'Grey faces: not part of the form, they only close the body in the drawing.') },
  total: { tip: t('Alle Flächen des gezeichneten Kristalls, über alle Formen.', 'All faces of the crystal drawn, of all its forms.') },
  habit: { tip: t('Grundtyp nach den drei Hauptausdehnungen; Näheres im Text darunter.', 'Basic type by the three principal extents; more in the text below.') },
  // Borchardt-Ott & Sowa 2018: zones 5.2 and 3.5, goniometry and Wulff net 5.4 to 5.6
  zoneAxis: { tip: t('Die Richtung [uvw], der die Schnittkanten aller Flächen der Zone parallel sind.', 'The direction [uvw] to which the intersection edges of all faces of the zone are parallel.') },
  zoneFaces: { tip: t('Alle Flächen (hkl) mit hu + kv + lw = 0 (Zonengleichung); ihre Pole liegen auf einem Grosskreis.', 'All faces (hkl) with hu + kv + lw = 0 (zone law); their poles lie on one great circle.') },
  anglePair: { tip: t('Die beiden gewählten Flächen.', 'The two faces chosen.') },
  normalAngle: { tip: t('Winkel zwischen den Flächennormalen; diesen Winkel misst das Reflexionsgoniometer, und er steht zwischen den Polen.', 'Angle between the face normals; a reflecting goniometer measures this angle, and it lies between the poles.') },
  interfacial: { tip: t('Der Winkel zwischen den Flächen selbst: 180° minus der Winkel der Normalen.', 'The angle between the faces themselves: 180° minus the angle between the normals.') },
  azimuth: { tip: t('Azimut des Flächenpols, im Uhrzeigersinn gezählt vom rechten Rand der Zeichnung (bei Blick entlang c die Richtung b).', 'Azimuth of the face pole, counted clockwise from the right of the drawing (the direction b when viewed along c).') },
  polarDistance: { tip: t('Winkel des Pols von der Mitte des Stereogramms; auf der unteren Halbkugel vom Südpol, mit Minus.', 'Angle of the pole from the centre of the stereogram; lower hemisphere: from the south pole, with a minus.') },
};

// ------------------------------------------------------------------ the explanations behind the ⓘ

export const CONSTRUCTION = t('Ein Pol auf der oberen Halbkugel wird mit dem Südpol verbunden, einer auf der unteren mit dem Nordpol; wo die Gerade die Äquatorebene schneidet, liegt sein Bild. Punkt: obere Halbkugel, Ring: untere.', 'A pole on the upper hemisphere is joined to the south pole, one on the lower hemisphere to the north pole; its image lies where the line crosses the equatorial plane. Dot: upper hemisphere, circle: lower.');
export const FRAME = t('Aufstellung wie in den International Tables, Vol. A: <i>c</i> zeigt zum Betrachter, <i>a</i> nach unten, <i>b</i> nach rechts; mit hexagonalen Achsen zeigt <i>a</i>₁ nach links unten und <i>a</i>₂ nach rechts.', 'The frame is that of the International Tables, Vol. A: <i>c</i> points towards the viewer, <i>a</i> down, <i>b</i> to the right; with hexagonal axes <i>a</i>₁ points to the lower left and <i>a</i>₂ to the right.');
export const SYMBOLS = t('Dicke Linien sind Spiegelebenen. Linse, Dreieck, Quadrat und Sechseck sind 2-, 3-, 4- und 6-zählige Achsen; ein Dreieck mit hellem Punkt (<span class="ov">3</span>) und ein hohles Quadrat oder Sechseck (<span class="ov">4</span>, <span class="ov">6</span>) sind Inversionsachsen. Ein heller Punkt im Zeichen oder in der Mitte zeigt das Inversionszentrum. Dünne Linien sind Achsen in der Zeichenebene, bei kubischen Gruppen auch Grosskreise zur Orientierung, die keine Symmetrieelemente sind.', 'Bold lines are mirror planes. Lens, triangle, square and hexagon are 2-, 3-, 4- and 6-fold axes; a triangle with a light dot (<span class="ov">3</span>) and an open square or hexagon (<span class="ov">4</span>, <span class="ov">6</span>) are rotoinversion axes. A light dot in a symbol or at the centre marks the inversion centre. Thin lines are axes in the plane of the drawing, in cubic groups also great circles for orientation, which are not symmetry elements.');
export const DIRECTIONS = t('Die Stellen des Hermann-Mauguin-Symbols gehören zu Blickrichtungen des Kristallsystems. Eine Drehachse oder Inversionsachse liegt entlang der Richtung, eine Spiegelebene <i>m</i> steht senkrecht zu ihr; 4/<i>m</i> nennt beides. ⟨ ⟩ steht für alle gleichwertigen Richtungen.', 'The positions of the Hermann–Mauguin symbol belong to viewing directions of the crystal system. A rotation or rotoinversion axis lies along the direction, a mirror plane <i>m</i> is perpendicular to it; 4/<i>m</i> names both. ⟨ ⟩ stands for all equivalent directions.');
export const HEXAGONAL = t('Bei trigonalen und hexagonalen Gruppen: Die Richtungen ⟨210⟩ schreiben die International Tables als [1<span class="ov">1</span>0], [120] und [<span class="ov">2</span><span class="ov">1</span>0].', 'In trigonal and hexagonal groups: the International Tables write the directions ⟨210⟩ as [1<span class="ov">1</span>0], [120] and [<span class="ov">2</span><span class="ov">1</span>0].');
export const OPERATIONS = t('<b>Symmetrieoperationen:</b> je Richtung alle Drehungen, Spiegelungen und Drehinversionen. <sup>+</sup> und <sup>−</sup> geben den Drehsinn an: <sup>+</sup> ist gegen den Uhrzeigersinn, von der Spitze der Richtung aus gesehen. Ein Knopf [<i>uvw</i>] hebt die Elemente dieser Richtung in beiden Zeichnungen hervor.', '<b>Symmetry operations:</b> for each direction all rotations, reflections and rotoinversions. <sup>+</sup> and <sup>−</sup> give the sense of rotation: <sup>+</sup> is counterclockwise, seen from the tip of the direction. A button [<i>uvw</i>] marks the elements of this direction in both drawings.');
export const POSITIONS = t('<b>Lagen:</b> Eine Zeile je Art von Flächenform. In der allgemeinen Lage lässt nur die Identität eine Fläche fest; in einer speziellen liegt ihr Pol auf einem Symmetrieelement, und die Form hat weniger Flächen. „Symm.“ ist die Symmetrie der Fläche, mit den Stellen wie im Symbol; ein Punkt heisst: in dieser Richtung kein Element.', '<b>Positions:</b> one row per kind of face form. In the general position only the identity keeps a face in place; in a special one its pole lies on a symmetry element, and the form has fewer faces. “Sym.” is the symmetry of the face, its places as in the symbol; a dot means: no element in this direction.');

/** How the app tells the three types of habit apart; used by the key data and the help page. */
export const HABIT_TYPES = t('Die App teilt den Habitus nach den drei Hauptausdehnungen L₁ ≥ L₂ ≥ L₃ in drei Grundtypen ein: Sind alle ähnlich gross (L₃/L₁ mindestens ⅔), ist der Kristall isometrisch. Sonst heisst er prismatisch, wenn eine Richtung deutlich länger ist als die beiden anderen (L₂/L₁ unter ⅔), und planar, wenn eine deutlich kürzer ist (L₃/L₂ unter ⅔). Trifft beides oder keines zu, entscheidet das kleinere der beiden Verhältnisse.', 'The app sorts the habit into three basic types by the three principal extents L₁ ≥ L₂ ≥ L₃: if all are similar (L₃/L₁ at least ⅔), the crystal is isometric. Otherwise it is called prismatic if one direction is markedly longer than the other two (L₂/L₁ below ⅔), and planar if one is markedly shorter (L₃/L₂ below ⅔). If both or neither holds, the smaller of the two ratios decides.');
export const HABIT_DRAWN = t('Angegeben ist der Habitus des gezeichneten Kristalls: Die Abstände der Formen sind, wenn nichts anderes gesagt ist, nach Lehrbuchabbildungen gewählt und nicht gemessen.', 'The habit given is that of the crystal drawn: unless said otherwise, the distances of the forms are chosen after textbook figures, not measured.');

/** The facts of the key data as they are shown now, each with its explanation: with touch there is no tooltip. */
function factsList() {
  const rows = [...document.querySelectorAll<HTMLElement>('#info .facts > [data-fact]')].map((d) => {
    const fact = FACTS[d.dataset.fact as FactKey];
    return `<dt>${d.querySelector('dt')?.innerHTML}</dt><dd>${fact.more ?? fact.tip}</dd>`;
  }).join('');
  return rows ? `<dl>${rows}</dl>` : '';
}
/** Where the box under the drawings is missing, the list of the elements stands with the key data. */
const groupKeyData = () => {
  const inKeyData = document.body.classList.contains('boxed') ? [] : [DIRECTIONS, HEXAGONAL];
  return factsList() + [...inKeyData, OPERATIONS, POSITIONS].map((p) => `<p>${p}</p>`).join('');
};

const PANEL_A = '.p-a > .panel-head';
const PANEL_B = '.p-b > .panel-head';
const KEY_DATA = '#info > .info-head';

const IDS_A = ['projection', 'opt-elements', 'opt-colors', 'opt-poles', 'opt-indices', 'opt-fourindex', 'opt-axes', 'opt-wulff', 'wulff-rot', 'export-a'];
const IDS_B = ['tool-open', 'tool-bare', 'opt-sphere', 'opt-globe', 'opt-plane', 'opt-rays', 'opt-facenormals', 'opt-pattern', 'view-oblique', 'export-b'];
const IDS_LATTICE = ['lat-ba', 'lat-ca', 'lat-alpha', 'lat-beta', 'lat-gamma', 'lattice-reset'];
const IDS_SHAPE = ['size', 'distance', 'factor-form', 'shape-reset'];

export const ZOOM_A = t('Mausrad oder zwei Finger zoomen. Vergrössert verschieben Ziehen neben dem Kreis oder die Pfeiltasten den Ausschnitt; „Einpassen“ zeigt wieder alles.', 'Mouse wheel or two fingers zoom. When zoomed, dragging beside the circle or the arrow keys move the view; “Fit” shows everything again.');
export const BUTTONS_B = t('Ziehen dreht die Ansicht, Mausrad oder zwei Finger zoomen. Die Knöpfe unten wählen den Blick: schräg oder entlang einer Richtung. Haben mehrere Blickrichtungen Elemente, blenden die Knöpfe oben einzelne davon aus.', 'Drag to turn the view, mouse wheel or two fingers zoom. The buttons at the bottom choose the view: oblique or along a direction. If several viewing directions have elements, the buttons at the top hide single ones.');
const STEREOGRAM_CRYSTAL = t('Das Stereogramm des Kristalls: Jeder Pol ist die Normale einer Fläche. Bei mehreren Formen unterscheiden die Farben sie.', 'The stereogram of the crystal: each pole is the normal of a face. With several forms the colours tell them apart.');
export const TURNED = t('Mit der Projektionsrichtung dreht sich der Kristall in der Umkugel; dann zeigt die gewählte Richtung statt <i>c</i> zum Betrachter.', 'The projection direction turns the crystal inside the sphere; then the chosen direction points towards the viewer instead of <i>c</i>.');
const CRYSTAL_3D = t('Der Kristall in der Umkugel: seine Flächen, deren Normalen und die Flächenpole auf der Kugel.', 'The crystal inside the sphere: its faces, their normals and the face poles on the sphere.');
export const LATTICE = t('Achsenverhältnisse und Winkel lassen sich innerhalb des Kristallsystems ändern; die Symmetrie bleibt. Was das System festlegt, ist gesperrt.', 'Axial ratios and angles can be changed within the crystal system; the symmetry stays. What the system fixes is locked.');

const ZONE_TOOL = t('<b>Zone:</b> Zwei nicht parallele Flächen legen eine Zone fest. Ihre Schnittkante gibt die Zonenachse [<i>uvw</i>]; jede Fläche (<i>hkl</i>) der Zone erfüllt <i>hu</i> + <i>kv</i> + <i>lw</i> = 0. Jede weitere gewählte Fläche zeigt ihre Zonen mit allen schon gewählten. Zonen lassen sich auch in den Kenndaten direkt wählen; beide stehen dort zusammen unter „Im Bild“.', '<b>Zone:</b> two faces that are not parallel fix a zone. Their intersection edge gives the zone axis [<i>uvw</i>]; every face (<i>hkl</i>) of the zone satisfies <i>hu</i> + <i>kv</i> + <i>lw</i> = 0. Each further face chosen shows its zones with all those already chosen. Zones can also be picked directly in the key data; both are listed there under “In the picture”.');
const WULFF_ANGLES = t('Auf dem Wulffschen Netz werden Winkel nur auf Grosskreisen abgelesen: Das Netz drehen, bis beide Pole auf einem liegen. Liegt einer der beiden Pole auf der unteren Halbkugel, spiegelt man ihn an der Mitte und liest 180° − n ab; liegen beide unten, spiegelt man beide und liest n ab.', 'On the Wulff net angles are read on great circles only: turn the net until both poles lie on one. If one of the two poles is on the lower hemisphere, mirror it through the centre and read 180° − n; if both are, mirror both and read n.');
const IDS_SHOW = ['zone-wulff', 'zone-wulff-rot', 'opt-all', 'opt-ball', 'opt-normals', 'opt-edges'];

/** One ⓘ per visible area; the modes are 'group', 'forms', 'example' (an example crystal in the mode of the forms) and 'zones'. */
export const SECTIONS: Section[] = [
  // the mode "Zones" stands first: the first section that fits counts, and some below are for every mode
  { heading: PANEL_A, mode: 'zones', overlay: true, help: 'zones-stereogram', intro: [
      STEREOGRAM_CRYSTAL,
      t('Die Flächen einer Zone haben ihre Pole auf einem Grosskreis, dem Zonenkreis: durchgezogen auf der oberen Halbkugel, gestrichelt auf der unteren. Die Zonenachse steht senkrecht auf ihm; das × zeigt, wo sie die Kugel durchstösst.', 'The faces of a zone have their poles on one great circle, the zone circle: solid on the upper hemisphere, dashed on the lower one. The zone axis is perpendicular to it; the × shows where it pierces the sphere.'),
      t('Antippen eines Pols wählt die Fläche. Liegen zwei Pole übereinander, wählt das erste Antippen den oberen, das nächste den unteren.', 'Tap a pole to choose the face. Where two poles lie on top of each other, the first tap chooses the upper one, the next the lower one.'),
      CONSTRUCTION, FRAME, TURNED, ZOOM_A,
    ], ids: ['projection', 'opt-elements', 'opt-colors', 'export-a'] },
  { heading: PANEL_B, mode: 'zones', overlay: true, help: 'zones-construction', intro: [
      t('Der Kristall, dessen Flächen man antippt. Bei einer Zone zeigt der Ring den Zonenkreis und der Stab die Zonenachse; beim Winkel stehen die beiden Flächennormalen mit dem Bogen dazwischen.', 'The crystal whose faces you tap. For a zone the ring shows the zone circle and the rod the zone axis; for an angle the two face normals are shown with the arc between them.'),
      BUTTONS_B,
    ], ids: ['tool-open', 'view-oblique', 'view-zone', 'export-b'] },
  { heading: '.measurebox .boxhead', mode: 'zones', overlay: true, help: 'zones-measure', intro: [
      ZONE_TOOL,
      t('<b>Winkel:</b> der Winkel zwischen den Flächennormalen, wie ihn das Reflexionsgoniometer misst.', '<b>Angle:</b> the angle between the face normals, as a reflecting goniometer measures it.'),
      t('<b>Fläche:</b> Fläche für Fläche wie am zweikreisigen Goniometer messen. Azimut φ und Poldistanz ρ legen den Pol fest; so entsteht das Stereogramm. Das Messprotokoll in den Kenndaten behält die Reihenfolge.', '<b>Face:</b> measure face by face as on a two-circle goniometer. Azimuth φ and pole distance ρ fix the pole; this builds up the stereogram. The measurements in the key data keep their order.'),
    ], ids: ['face-add', 'tool-all', 'tool-clear'] },
  { heading: '.showbox .boxhead', mode: 'zones', overlay: true, help: 'zones-measure', intro: WULFF_ANGLES, ids: IDS_SHOW },
  { heading: KEY_DATA, mode: 'zones', help: 'zones-keydata', intro: t('Die Ergebnisse des gewählten Werkzeugs. Bei „Zone“ stehen oben die Zonen im Bild, darunter die Zonen dieses Kristalls mit drei oder mehr Flächen, gleichwertige Zonenachsen ⟨<i>uvw</i>⟩ zusammen.', 'The results of the chosen tool. With “Zone” the zones in the picture come first, then the zones of this crystal with three or more faces, equivalent zone axes ⟨<i>uvw</i>⟩ together.'), body: factsList, ids: [] },
  { heading: PANEL_A, mode: 'group', overlay: true, help: 'group-stereogram', intro: [
      t('Das Stereogramm der Punktgruppe: ihre Symmetrieelemente und der Ausgangspol mit seinen Bildern. Jeder Pol steht für die Normale einer Kristallfläche.', 'The stereogram of the point group: its symmetry elements and the starting pole with its images. Each pole stands for the normal of a crystal face.'),
      CONSTRUCTION, SYMBOLS, FRAME,
      t('Der gestrichelte Ring ist der Ausgangspol. Ziehen verschiebt ihn, Antippen setzt ihn auf die andere Halbkugel.', 'The dashed ring is the starting pole. Drag to move it, tap it to put it on the other hemisphere.'),
      ZOOM_A,
    ], ids: ['opt-elements', 'opt-colors', 'opt-object', 'opt-hands', 'opt-poles', 'opt-axes', 'opt-wulff', 'wulff-rot', 'tool-unit', 'tool-snap', 'pole-rho', 'pole-az', 'export-a'] },
  { heading: PANEL_A, overlay: true, help: 'forms-stereogram', intro: [STEREOGRAM_CRYSTAL, CONSTRUCTION, SYMBOLS, FRAME, TURNED, ZOOM_A], ids: IDS_A },
  { heading: PANEL_B, mode: 'group', overlay: true, help: 'group-construction', intro: [
      t('Dasselbe räumlich: die Umkugel mit den Symmetrieelementen und ein Objekt ohne eigene Symmetrie, das jede Operation abbildet. Die Projektionsstrahlen zeigen, wie aus einem Pol auf der Kugel der Punkt im Stereogramm wird.', 'The same in space: the sphere with the symmetry elements and an object without symmetry of its own, mapped by every operation. The projection rays show how a pole on the sphere becomes the point in the stereogram.'),
      BUTTONS_B,
    ], ids: IDS_B },
  { heading: PANEL_B, mode: 'forms', overlay: true, help: 'forms-construction', intro: [
      CRYSTAL_3D,
      t('Eine offene Form umschliesst allein keinen Raum. Sie endet in der Zeichnung dort, wo graue Flächen sie schliessen würden.', 'An open form alone does not enclose a space. In the drawing it ends where grey faces would close it.'),
      BUTTONS_B,
    ], ids: IDS_B },
  { heading: PANEL_B, mode: 'example', overlay: true, help: 'forms-construction', intro: [CRYSTAL_3D, BUTTONS_B], ids: IDS_B },
  { heading: '#elements-box .boxhead', overlay: true, help: 'group-controls', intro: [DIRECTIONS, HEXAGONAL], ids: [] },
  { heading: KEY_DATA, mode: 'group', help: 'group-keydata', intro: t('Die Kenndaten der Punktgruppe.', 'The key data of the point group.'), body: groupKeyData, ids: [] },
  { heading: KEY_DATA, mode: 'forms', help: 'forms-keydata', intro: t('Die Kenndaten der Form. Eine Form besteht aus allen Flächen, die durch die Symmetrie der Punktgruppe auseinander hervorgehen.', 'The key data of the form. A form consists of all faces that the symmetry of the point group maps onto one another.'), body: factsList, ids: [] },
  { heading: KEY_DATA, mode: 'example', help: 'forms-example', intro: t('Ein Beispielkristall mit seiner Tracht (den Formen, die er kombiniert) und seinem Habitus (der Gestalt nach den Ausdehnungen). Die Tabelle nennt je Form ihr Symbol, die Zahl der Flächen und die Eigensymmetrie, also die Symmetrie der Form als Körper für sich.', 'An example crystal with the forms it combines and its habit (the shape by its extents). The table gives for each form its symbol, the number of faces and the eigensymmetry, the symmetry of the form as a body of its own.'), body: factsList, ids: [] },
  { heading: '.latticebox .boxhead', mode: 'forms', overlay: true, help: 'forms-boxes', intro: [
      LATTICE,
      t('Die Verzerrung streckt oder staucht den Kristall entlang einer Richtung oder gibt alle Parameter frei. Dabei kann die Symmetrie sinken, und die Form kann in mehrere zerfallen.', 'A distortion stretches or compresses the crystal along a direction or sets all parameters free. This can lower the symmetry, and the form can split into several.'),
    ], ids: ['distort', 'factor', ...IDS_LATTICE] },
  { heading: '.latticebox .boxhead', mode: 'example', overlay: true, help: 'forms-boxes', intro: LATTICE, ids: IDS_LATTICE },
  { heading: '.crystalbox .boxhead', mode: 'forms', overlay: true, help: 'forms-boxes', intro: t('Die Gestalt ändert nur den Körper, nicht das Stereogramm: Die Pole hängen allein von den Richtungen der Flächennormalen ab. Der Abstand ändert nur Formen, deren Gestalt von ihm abhängt: Ein Prisma wird länger oder kürzer, eine Pyramide hat in jeder Grösse dieselbe Gestalt.', 'The shape changes the body only, not the stereogram: the poles depend on the directions of the face normals alone. The distance changes only forms whose shape depends on it: a prism becomes longer or shorter, a pyramid has the same shape at every size.'), ids: IDS_SHAPE },
  { heading: '.crystalbox .boxhead', mode: 'example', overlay: true, help: 'forms-boxes', intro: t('Grösse und Abstände der Formen ändern die Gestalt, nicht die Richtungen der Flächennormalen. Wird eine Fläche ganz weggeschnitten, verschwindet aber auch ihr Pol im Stereogramm.', 'Size and distances of the forms change the shape, not the directions of the face normals. If a face is cut away completely, however, its pole also disappears from the stereogram.'), ids: IDS_SHAPE },
];

/** Label in the ⓘ explanation where the text of the element does not fit. */
export const LABELS: Record<string, string> = {
  'projection': t('Projektionsrichtung', 'Projection direction'),
  'tool-snap': t('Einrasten (Magnet)', 'Snap (magnet)'),
  'tool-bare': t('Nur Gerüst bzw. Form', 'Framework or form only'),
  'distort': t('Verzerrung', 'Distortion'),
  'factor-form': t('Form', 'Form'),
  'face-add': t('Fläche wählen', 'Choose a face'),
};

const PHONE_ZONES: Record<string, Partial<Section>> = {
  [PANEL_B]: { intro: [
    t('Der Kristall, dessen Flächen man antippt. Der Ring zeigt den Zonenkreis der markierten Zone, der Stab ihre Zonenachse.', 'The crystal whose faces you tap. The ring shows the zone circle of the marked zone, the rod its zone axis.'),
    BUTTONS_B,
  ] },
  // the options of “Show” are in the sheet “View”, which has no ⓘ of its own
  '.measurebox .boxhead': { intro: [ZONE_TOOL, WULFF_ANGLES], ids: ['face-add', 'tool-all', 'tool-clear', ...IDS_SHOW] },
  [KEY_DATA]: { intro: t('Oben stehen die Zonen im Bild, darunter die Zonen dieses Kristalls mit drei oder mehr Flächen, gleichwertige Zonenachsen ⟨<i>uvw</i>⟩ zusammen.', 'The zones in the picture come first, then the zones of this crystal with three or more faces, equivalent zone axes ⟨<i>uvw</i>⟩ together.') },
};
/** Tooltips of a phone: those of the controls in “Zones” name no other tool. */
export const PHONE_TIPS: Record<string, string> = {
  ...TIPS,
  'tab-zones': t('Zonen an einem Kristall finden.', 'Find zones on a crystal.'),
  'tool-all': t('Alle Zonen mit 3+ Flächen der ersten gewählten Fläche.', 'The first chosen face’s zones of three or more faces.'),
  'tool-clear': t('Alle Flächen und Zonen aus dem Bild nehmen.', 'Take all faces and zones out of the picture.'),
};

/** The same on a phone, whose “Zones” have neither the other tools nor a box “Show” (DESIGN.md, “A phone”). */
export const PHONE_SECTIONS: Section[] = SECTIONS.filter((s) => s.heading !== '.showbox .boxhead')
  .map((s) => (s.mode === 'zones' ? { ...s, ...PHONE_ZONES[s.heading] } : s));
