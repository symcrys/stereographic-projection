# Stereographic projection: design

The design language of the family is in
[symcrys/.github, DESIGN.md](https://github.com/symcrys/.github/blob/main/DESIGN.md) and applies
here. This file holds only what is specific to this app.

- Icon: `public/icons/favicon.svg`
- Family colours: `css/family.css`; rules of this app: `css/index.css`
- Layout: stereogram and 3D construction side by side (from 720 px width), controls in boxes under the
  drawings, one legend for both, key data in a right column from 1000 px width; on a screen of at least
  1000 × 620 px the page does not scroll.
- Switches that change only the 3D construction lie on it: viewing directions at the top, views and zoom
  at the bottom.
- Stereogram: filled dot upper hemisphere, open circle lower hemisphere; symmetry elements with the
  symbols of ITA Vol. A, optionally coloured by viewing direction (the same colours in 3D, in the
  switches and in the key data).
