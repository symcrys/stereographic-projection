// The help page of a phone: it leaves out what a phone does not offer (DESIGN.md, “Phone”) or says that it is missing.
// Taken over from the plane-groups app (src/phone-scope.ts there). Without DOM; tested in tests/phone.test.ts.

import { t } from '@symcrys/app-kit/js/language.js';
import { ABOUT } from './help-data.ts';

import type { HelpArea, HelpData, HelpEntry } from '@symcrys/app-kit/js/help-page.js';

const p = (de: string, en: string) => t(`<p>${de}</p>`, `<p>${en}</p>`);

const IN_VIEW = ['Am Handy im Menü „Ansicht“.', 'On a phone in the menu “View”.'] as const;

/**
 * The help of a phone. The pictures are those of the larger screens, with numbered markers: an entry of such a list is
 * never dropped, it says where the control is or that it is missing.
 */
export function phoneHelp(help: HelpData): HelpData {
  const inView = t(...IN_VIEW);
  const inMenu = t('Am Handy im Menü „☰“.', 'On a phone in the menu “☰”.');
  const inData = t('Am Handy steht die Liste bei den Kenndaten.', 'On a phone the list is with the key data.');
  const missing = t('Am Handy nicht vorhanden.', 'Not available on a phone.');
  const oneDrawing = t('Am Handy ist eine Zeichnung zu sehen; ein Umschalter wechselt zur anderen.', 'A phone shows one drawing; a switch changes to the other.');
  const add = (e: HelpEntry, sentence: string): HelpEntry => ({ ...e, text: `${e.text} ${sentence}` });
  const say = (e: HelpEntry, de: string, en: string): HelpEntry => ({ ...e, text: t(de, en) });

  /** “Zones” on a phone: the tool for zones only. */
  const zones: Record<string, [de: string, en: string]> = {
    '#image-a': ['Antippen eines Pols wählt die Fläche, nochmaliges Antippen wählt sie ab. Man kann beliebig viele wählen: Jede weitere zeigt ihre Zonen mit allen schon gewählten. Liegen zwei Pole übereinander, nimmt das erste Antippen den oberen und das zweite den unteren; die nächsten beiden nehmen sie in derselben Reihenfolge zurück.', 'Tap a pole to choose the face, tap it again to drop it. Any number can be chosen: each further one shows its zones with all those already chosen. Where two poles lie on top of each other, the first tap takes the upper one and the second the lower one; the next two drop them in the same order.'],
    '#tools': ['Am Handy gibt es nur „Zone“: Zwei nicht parallele Flächen legen eine Zone fest. „Winkel“ und „Fläche“ brauchen ein Tablet oder einen Computer.', 'A phone has “Zone” only: two faces that are not parallel fix a zone. “Angle” and “Face” need a tablet or a computer.'],
    '#face-add': ['Dasselbe wie Antippen, aus der Liste.', 'The same as tapping, from a list.'],
    '#tool-all': ['Sobald eine Fläche gewählt ist: legt alle Zonen mit drei oder mehr Flächen, welche die erste gewählte Fläche hat, ins Bild (hat sie keine solche Zone, ihre Zonen mit zwei Flächen). Weitere Flächen werden dabei nicht gewählt. Zonen aus nur zwei Flächen kommen durch Antippen dazu.', 'Once a face is chosen: puts all zones of three or more faces that the first chosen face has into the picture (if it has no such zone, its zones of two faces). No further faces are chosen by this. Zones of only two faces are added by tapping.'],
    '#tool-clear': ['„Löschen“ nimmt alle Flächen und Zonen aus dem Bild.', '“Clear” takes all faces and zones out of the picture.'],
    '#info .facts': ['Zonenachse und Flächen der markierten Zone.', 'Zone axis and faces of the marked zone.'],
  };
  const zoneTexts: Record<string, string> = {
    construction: p('Der Kristall, dessen Flächen man antippt. Gewählte Flächen sind gelb, am Kristall und an ihren Polen im Stereogramm. Die Flächen der markierten Zone behalten die volle Farbe, die übrigen werden blass; dazu kommen Ring und Achse.', 'The crystal whose faces you tap. Chosen faces are yellow, on the crystal and at their poles in the stereogram. The faces of the marked zone keep their full colour and the others turn pale; a ring and an axis are added.')
      + p('Eine offene Form lässt sich auch hier mit dem Knopf „Offene Form“ durch graue Flächen schliessen.', 'Here too the button “Open form” closes an open form with grey faces.'),
    measure: p(`Unter „Messen“ wählt man Flächen und sieht ihre Zonen. Der Hinweis sagt, was zu tun ist. „Anzeigen“ bestimmt, was zusätzlich gezeichnet wird. ${IN_VIEW[0]}`, `Under “Measure” you choose faces and see their zones. The hint says what to do. “Show” sets what is drawn in addition. ${IN_VIEW[1]}`),
    keydata: p('Die Zonen im Bild und alle Zonen des Kristalls. Ein ⓘ oben erklärt jede Angabe.', 'The zones in the picture and all zones of the crystal. The ⓘ at the top explains each entry.'),
  };

  /** Entries of the areas for reference; the texts for larger screens name ▾ beside the switches, a phone has none. */
  const entry = (e: HelpEntry, mode: string | undefined): HelpEntry => {
    const z = mode === 'zones' ? zones[e.showIt ?? ''] : undefined;
    if (z) return { ...say(e, ...z), ...(e.showIt === '#tool-clear' ? { name: t('Löschen', 'Clear') } : {}) };
    switch (e.showIt) {
      case '.split:has(#opt-elements)': return say(e,
        `Die Symmetrieelemente in beiden Zeichnungen. ${inView}${mode === 'zones' ? '' : ' Dort auch „Nach Blickrichtung färben“.'}`,
        `The symmetry elements in both drawings. ${inView}${mode === 'zones' ? '' : ' “Colour by viewing direction” is there too.'}`);
      case '.split:has(#opt-object)': return say(e,
        `Der Ausgangspol, das Objekt dazu und alle ihre Bilder. ${inView} Dort lassen sich auch die Pole nach Händigkeit färben.`,
        `The starting pole, its object and all their images. ${inView} There you can also colour the poles by handedness.`);
      case '.split:has(#opt-poles)': return mode === 'group' ? add(e, inView) : say(e,
        `Die Normalen der Flächen auf der Kugel und im Stereogramm. ${inView} Dort auch die Indizes (hkl), bei hexagonalen Achsen auf Wunsch (hkil), und die Flächennormalen in 3D.`,
        `The normals of the faces on the sphere and in the stereogram. ${inView} There also the indices (hkl), with hexagonal axes on request (hkil), and the face normals in 3D.`);
      case '#m-display': case '#tool-unit': case '#tool-snap': case '#pole-rho': case '#pole-az': return add(e, inView);
      case '#ctl-form': return mode === 'forms' ? add(e, t('Am Handy steht die Wahl der Aufstellung oben im Menü.', 'On a phone the choice of the setting is at the top of the menu.')) : e;
      case '#reset-all': return add(e, inMenu);
      case '#zone-wulff': case '#opt-all': case '#opt-ball': case '#opt-edges': case '#opt-normals': return add(e, inView);
      case '#projection': return add(e, t('Am Handy unten rechts in der Zeichnung.', 'On a phone at the bottom right of the drawing.'));
      case '#elements-box': return add(e, inData);
      case '#m-share': case '#fullscreen-on': case '[data-large="a"]': return add(e, missing);
      default: return e;
    }
  };
  const area = (a: HelpArea): HelpArea => ({
    ...a,
    ...(a.mode === 'zones' && zoneTexts[a.id] ? { text: zoneTexts[a.id] } : {}),
    // on a phone nothing of this stands below the drawings
    ...(a.id === 'controls' ? { title: t('Ausgangspol und Symmetrieelemente', 'Starting pole and symmetry elements') } : {}),
    entryList: a.entryList.map((e) => entry(e, a.mode)),
  });

  /** The layout of the app. */
  const overview = (e: HelpEntry): HelpEntry => {
    switch (e.showIt) {
      case '#areas': return { ...e, name: t('Erkunden, Skript und Quiz', 'Explore, notes and quiz'), text: t('„Erkunden“ zeigt die Zeichnungen; „Skript“ und „Quiz“ führen zu den Texten und Fragen.', '“Explore” shows the drawings; “Notes” and “Quiz” lead to the texts and questions.') };
      case '#mode-slot': return say(e, 'Punktgruppen, Kristallformen oder Zonen; am Handy ein Menü über der Wahl der Gruppe bzw. Form.', 'Point groups, crystal forms or zones; on a phone a menu above the choice of group or form.');
      case '.headtools': return add(e, inMenu);
      case '.bars': return say(e, 'Oben der Modus, der Umschalter zwischen Stereogramm und 3D und der Knopf mit den zwei Reglern („Ansicht“) mit Schaltern, Optionen und Polreglern, darunter die Wahl der Gruppe bzw. Form.', 'At the top the mode, the switch between stereogram and 3D and the button with the two sliders (“View”) with switches, options and pole sliders, below it the choice of group or form.');
      case '.p-a': case '.p-b': return add(e, oneDrawing);
      case '.controls': return add(e, inView);
      case '#elements-box': return say(e, `Liste nach Blickrichtungen. ${inData} „Gitter“ und „Gestalt“ der Kristallformen gibt es dort nicht.`, `List by viewing direction. ${inData} “Lattice” and “Shape” of crystal forms are not there.`);
      default: return e;
    }
  };

  // in place of the concepts that describe controls of larger screens
  const concept: Record<string, { title?: string, text: string }> = {
    'one-state': { text: p('Stereogramm und 3D-Konstruktion gehören zusammen: Gruppe bzw. Form, Elemente, Objekt, Pole und Ausgangspol wirken auf beide, und die Kenndaten beschreiben das Ergebnis. Das Wulffsche Netz und der Zoom des Stereogramms betreffen nur dieses; Drehen, Blickrichtung und Zoom der 3D-Ansicht, ihre Teile unter „Darstellung“, ausgeblendete Blickrichtungen, „Offene Form“ und „Nur Gerüst“ bzw. „Nur Form“ nur die 3D-Konstruktion.', 'The stereogram and the 3D construction belong together: group or form, elements, object, poles and the starting pole act on both, and the key data describe the result. The Wulff net and the zoom of the stereogram concern only that one; turning, viewing direction and zoom of the 3D view, its parts under “View”, hidden viewing directions, “Open form” and “Framework only” or “Form only” concern only the 3D construction.') },
    zoom: { title: t('Vergrössern', 'Zoom'), text: p('Beide Zeichnungen lassen sich mit zwei Fingern vergrössern; „Einpassen“ zeigt wieder alles. Im vergrösserten Stereogramm verschiebt Ziehen neben dem Kreis den Ausschnitt. Es ist eine Zeichnung zu sehen; ein Umschalter wechselt zur anderen.', 'Both drawings can be zoomed with two fingers; “Fit” shows everything again. In the zoomed stereogram, dragging beside the circle moves the view. One drawing is shown; a switch changes to the other.') },
  };
  // the shared texts that name units, sliders of the lattice, “Share” or a wide window
  const replaced: Record<string, string> = {
    sections: p('Die Werkzeugzeile zeigt, was man meist braucht; die Schalter und Optionen liegen im Menü „Ansicht“. Das <b>ⓘ</b> eines Bereichs klappt dessen Erklärungen auf: eine Einleitung und die Sätze der Bedienelemente. „Mehr in der Hilfe“ am Ende führt an die passende Stelle dieser Seite.', 'The toolbar holds what you usually need; the switches and options are in the menu “View”. The <b>ⓘ</b> of an area opens its explanations: an introduction and the sentences of the controls. “More in Help” at the end leads to the matching place on this page.'),
    'toolbar-drawings': p('Die <b>Werkzeugzeile</b> bestimmt, was gezeigt wird: Modus, Zeichnung, Gruppe bzw. Form und im Menü „Ansicht“ die Schalter, Optionen und Polregler. Die <b>Legende</b> nennt die Zeichen der Zeichnung, die <b>Kenndaten</b> fassen zusammen, was man sieht.', 'The <b>toolbar</b> determines what is shown: mode, drawing, group or form, and in the menu “View” the switches, options and pole sliders. The <b>legend</b> names the symbols of the drawing, the <b>key data</b> sum up what you see.'),
    locked: p('Was gerade nicht wirken kann, ist blass und gesperrt, behält aber seine Einstellung: etwa „Flächenpole“ bei den Punktgruppen ohne Objekt oder „Indizes“ ohne Flächenpole.', 'What cannot take effect at the moment is faded and disabled but keeps its setting: for example “Face poles” in point groups without the object, or “Indices” without face poles.'),
    link: p('Die Adresse der App enthält die Ansicht in lesbarer Form (nach dem Zeichen #); wer den Link öffnet, sieht diese Ansicht. Am Handy führt ein Link auf eine Einheit von „Lernen“ zum ersten Abschnitt ihres Lesetexts im Skript, und ein Link auf einen gemessenen Winkel oder gemessene Flächen öffnet den Modus „Zonen“ mit dem Werkzeug „Zone“. Die App ist noch in Entwicklung: Ändert sich das Format der Adresse, gilt ein alter Link nicht mehr.', 'The address of the app contains the view in readable form (after the # sign); whoever opens the link sees this view. On a phone, a link to a unit of “Learn” leads to the first section of its reading text in the notes, and a link to a measured angle or to measured faces opens the mode “Zones” with the tool “Zone”. The app is still in development: if the format of the address changes, an old link no longer works.'),
    storage: p('Die App merkt sich im Browser die letzte Ansicht, die Sprache und Hell oder Dunkel, das Quiz seinen Stand. Nichts davon verlässt das Gerät; es gibt kein Konto. Ein anderer Browser oder ein anderes Gerät beginnt von vorn. Ändert sich in der Entwicklung das Format, geht die gespeicherte Ansicht verloren.', 'The app remembers the last view, the language and light or dark in the browser, and the quiz your progress. None of this leaves your device; there is no account. Another browser or another device starts afresh. If the format changes during development, the saved view is lost.'),
    reset: p('„Zurücksetzen“ im Menü „☰“ fragt nach und stellt beim zweiten Klick alle Einstellungen der Ansicht auf den Anfang. Modus, Sprache und Hell oder Dunkel bleiben.', '“Reset” in the menu “☰” asks first, and a second click puts all settings of the view back to the start. Mode, language and light or dark stay.'),
    devices: p('Mit Touch steht die Erklärung zu einem Bedienelement im ⓘ seines Bereichs. Sprache, Hell oder Dunkel, die Hilfe und „Zurücksetzen“ liegen im Menü „☰“. Am Handy fehlen die Einheiten von „Lernen“ mit ihren Experimenten, „Winkel“ und „Fläche“ im Modus „Zonen“, „Gitter“ und „Gestalt“ der Kristallformen, „Teilen“, Vollbild und „allein zeigen“; dafür braucht es ein Tablet oder einen Computer. Quer gehalten steht die Zeichnung links und alles andere rechts.', 'With touch, the explanation of a control is in the ⓘ of its area. Language, light or dark, help and “Reset” are in the menu “☰”. A phone does not have the units of “Learn” with their experiments, “Angle” and “Face” in the mode “Zones”, “Lattice” and “Shape” of crystal forms, “Share”, full screen or “show alone”; a tablet or a computer is needed for these. Held sideways, the drawing is at the left and everything else at the right.'),
  };

  // steps of the how-to on zones that name the tool or the box “Show”, by guide and number of the step
  const steps: Record<string, [de: string, en: string]> = {
    'zone-1': ['Die Würfelfläche (001) und die Oktaederfläche (111) antippen. Die Kenndaten nennen die Zonenachse und alle Flächen, die in dieser Zone liegen.', 'Tap the cube face (001) and the octahedron face (111). The key data name the zone axis and all faces that lie in this zone.'],
    'zone-2': ['Im Menü „Ansicht“ das Wulffsche Netz einschalten und drehen, bis beide Pole auf einem Grosskreis liegen: Die Grade dazwischen sind der Winkel der Normalen, hier 54,7°.', 'In the menu “View”, switch on the Wulff net and turn it until both poles lie on a great circle: the degrees between them are the angle between the normals, here 54.7°.'],
  };

  return {
    ...help,
    purpose: p('Mit dieser App kann man ansehen, wie die stereographische Projektion die Symmetrie eines Kristalls in eine flache Zeichnung bringt: als Stereogramm oder räumlich in der Umkugel, ein Umschalter wechselt. Die Kenndaten beschreiben, was gezeigt wird. Am Handy kann man die Punktgruppen, ihre Flächenformen und die Zonen eines Kristalls ansehen, das Skript lesen und das Quiz lösen. Die Bilder dieser Seite zeigen die App auf grösseren Bildschirmen.', 'With this app you can see how the stereographic projection puts the symmetry of a crystal into a flat drawing: as a stereogram or in space inside the sphere, a switch changes between them. The key data describe what is shown. On a phone you can look at the point groups, their face forms and the zones of a crystal, read the notes and do the quiz. The pictures on this page show the app on larger screens.') + ABOUT,
    // distortions belong to “Lattice”, angles and positions to the tools of “Zones” that a phone does not have
    modes: help.modes.map((m) => (m.id === 'zones' ? { ...m, purpose: t('Die Zonen eines Kristalls: Flächen antippen und sehen, in welchen Zonen sie liegen.', 'The zones of a crystal: tap faces and see in which zones they lie.') } : m.id === 'forms' ? { ...m, purpose: t('Die Flächenformen jeder Punktgruppe mit ihren Indizes und Beispielkristalle wie Quarz oder Topas, die mehrere Formen kombinieren.', 'The face forms of each point group with their indices, and example crystals such as quartz or topaz that combine several forms.') } : m)),
    overview: help.overview && { ...help.overview, entryList: help.overview.entryList.map(overview) },
    concepts: help.concepts?.map((c) => ({ ...c, ...concept[c.id] })),
    replaced: { ...help.replaced, ...replaced },
    without: [...(help.without ?? []), 'export', 'keyboard'],
    // “Lattice” and “Shape” are left out on a phone
    areas: help.areas?.filter((a) => a.id !== 'boxes').map(area),
    experiments: [],
    // the how-to on distortion needs “Lattice”
    guides: help.guides?.filter((g) => g.id !== 'distortion').map((g) => ({ ...g, steps: g.steps.map((s, i) => {
      const [de, en] = steps[`${g.id}-${i}`] ?? [];
      return de ? { ...s, question: t(de, en!) } : g.id === 'special-position' && s.showIt === '#image-a' ? { ...s, question: `${s.question} ${t('Am Handy steht „Einrasten“ im Menü „Ansicht“.', 'On a phone “Snap” is in the menu “View”.')}` } : s;
    }) })),
    // of “Learn” a phone has the notes and the quiz
    parts: help.parts?.map((part) => (part.id !== 'learn' ? part : {
      ...part,
      title: t('Skript und Quiz', 'Notes and quiz'),
      areas: part.areas.filter((a) => a.id === 'quiz'),
    })),
    // on the sliders of the lattice, size and distance
    questions: help.questions?.filter((q) => !['locked-sliders', 'same-stereogram'].includes(q.id)),
  };
}
