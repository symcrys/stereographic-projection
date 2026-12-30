// Tooltips of the controls (shared guide §5.3), by element id.

import { t } from '@symcrys/app-kit/js/language.js';

export const TIPS: Record<string, string> = {
  'tab-group': t('Symmetrie einer Punktgruppe an einem Objekt.', 'The symmetry of a point group on an object.'),
  'tab-forms': t('Die Kristallformen der Punktgruppen.', 'The crystal forms of the point groups.'),
  'form-back': t('Vorige Form.', 'Previous form.'),
  'form-forward': t('Nächste Form.', 'Next form.'),
  'opt-indices': t('Die Flächenpole mit ihren Indizes beschriften.', 'Label the face poles with their indices.'),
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
  'tool-snap': t('Der gezogene Pol rastet auf nahen Achsen und Spiegelebenen ein.', 'The dragged pole snaps onto axes and mirror planes nearby.'),
  'copy-link': t('Adresse dieses Zustands kopieren.', 'Copy the address of this state.'),
  'export-a': t('Stereogramm kopieren oder speichern.', 'Copy or save the stereogram.'),
  'fullscreen-on': t('Die Zeichnungen so gross wie möglich, mit der Werkzeugzeile.', 'The drawings as large as possible, with the toolbar.'),
  'fullscreen-off': t('Zurück zur ganzen App (auch mit Esc).', 'Back to the whole app (also with Esc).'),
  'opt-sphere': t('Umkugel mit Gradnetz zeigen.', 'Show the sphere with its grid.'),
  'opt-globe': t('Nord- und Südpol und den Äquator der Umkugel zeigen.', 'Show north and south pole and the equator of the sphere.'),
  'opt-plane': t('Das Stereogramm in die Äquatorebene legen.', 'Put the stereogram into the equator plane.'),
  'opt-rays': t('Strahlen von den Flächenpolen zum Süd- bzw. Nordpol zeigen.', 'Show the rays from the face poles to the south or north pole.'),
  'export-b': t('3D-Ansicht kopieren oder speichern.', 'Copy or save the 3D view.'),
  'view-oblique': t('Schräger Blick. Ziehen dreht die Konstruktion.', 'Oblique view. Drag to turn the construction.'),
  'zoom-a-out': t('Verkleinern.', 'Zoom out.'),
  'zoom-a-in': t('Vergrössern.', 'Zoom in.'),
  'zoom-a-fit': t('Wieder ganz zeigen.', 'Show the whole again.'),
  'zoom-b-out': t('Verkleinern.', 'Zoom out.'),
  'zoom-b-in': t('Vergrössern.', 'Zoom in.'),
  'zoom-b-fit': t('Wieder ganz zeigen.', 'Show the whole again.'),
  'reset-all': t('Alles auf die Anfangseinstellungen zurücksetzen (mit Rückfrage).', 'Reset everything to the initial settings (asks first).'),
  'menu-button': t('Hell oder Dunkel und die Sprache; in schmalen Fenstern auch Zurücksetzen.', 'Light or dark and the language; in narrow windows also Reset.'),
};

/** Tooltips of the switch of the drawings, shown where there is room for one of them only. */
export const FIG_TIPS = { a: t('Das Stereogramm zeigen.', 'Show the stereogram.'), b: t('Die 3D-Konstruktion zeigen.', 'Show the 3D construction.') };
