// Tooltips of the controls (shared guide §5.3), by element id.

import { t } from '@symcrys/app-kit/js/language.js';

export const TIPS: Record<string, string> = {
  'group-back': t('Vorige Punktgruppe.', 'Previous point group.'),
  'group-forward': t('Nächste Punktgruppe.', 'Next point group.'),
  'opt-elements': t('Symmetrieelemente im Stereogramm zeigen.', 'Show the symmetry elements in the stereogram.'),
  'opt-object': t('Objekt in allgemeiner oder spezieller Lage und seine Bilder zeigen.', 'Show an object in general or special position and its images.'),
  'opt-poles': t('Flächenpole der Objekte zeigen.', 'Show the face poles of the objects.'),
  'opt-hands': t('Pole nach der Händigkeit ihres Objekts färben.', 'Colour the poles by the handedness of their object.'),
  'opt-colors': t('Symmetrieelemente nach Blickrichtung färben.', 'Colour the symmetry elements by viewing direction.'),
  'opt-axes': t('Kristallachsen beschriften.', 'Label the crystal axes.'),
  'opt-wulff': t('Wulffsches Netz unter das Stereogramm legen.', 'Put the Wulff net under the stereogram.'),
  'wulff-rot': t('Wulffsches Netz um die Blickrichtung drehen.', 'Turn the Wulff net about the viewing direction.'),
  'pole-rho': t('Poldistanz ρ vom Nordpol (positiv) bzw. vom Südpol (negativ).', 'Pole distance ρ from the north pole (positive) or from the south pole (negative).'),
  'pole-az': t('Azimut φ, gemessen von b im Uhrzeigersinn.', 'Azimuth φ, measured clockwise from b.'),
  'export-a': t('Stereogramm kopieren oder speichern.', 'Copy or save the stereogram.'),
  'opt-sphere': t('Umkugel mit Gradnetz zeigen.', 'Show the sphere with its grid.'),
  'opt-globe': t('Nord- und Südpol und den Äquator der Umkugel zeigen.', 'Show north and south pole and the equator of the sphere.'),
  'opt-plane': t('Das Stereogramm in die Äquatorebene legen.', 'Put the stereogram into the equator plane.'),
  'opt-rays': t('Strahlen von den Flächenpolen zum Süd- bzw. Nordpol zeigen.', 'Show the rays from the face poles to the south or north pole.'),
  'export-b': t('3D-Ansicht kopieren oder speichern.', 'Copy or save the 3D view.'),
  'view-oblique': t('Schräger Blick. Ziehen dreht die Konstruktion.', 'Oblique view. Drag to turn the construction.'),
  'zoom-in': t('Näher heran.', 'Closer.'),
  'zoom-out': t('Weiter weg.', 'Farther away.'),
  'reset': t('Wieder mit den Anfangseinstellungen beginnen.', 'Start again with the initial settings.'),
};
