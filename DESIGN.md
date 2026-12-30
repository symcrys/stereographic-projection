# Stereographic projection: design

The design language of the family is in
[symcrys/.github, DESIGN.md](https://github.com/symcrys/.github/blob/main/DESIGN.md) and applies
here. This file holds only what is specific to this app.

- Icon: `public/icons/favicon.svg`
- Family colours: `css/family.css`; rules of this app: `css/index.css`
- Layout: stereogram and 3D construction side by side (from 720 px width), controls in boxes under the
  drawings, one legend for both, key data in a right column from 1000 px width; on a screen of at least
  1000 × 620 px the page does not scroll.
- Two modes, as tabs in the header. “Crystal forms” has two menus in place of the point group, crystal system
  and form (the forms of the system, one row per point group), and no boxes under the drawings yet. Below
  720 px the name of the app is left out on screen, as in the plane-groups app.
- Point groups are listed once each. A second setting of a group is not a group of its own in the menus: the
  “Setting” switch beside the menu chooses it (shown only for the eight groups that have two), and the choice
  is kept until the page is loaded again (as on a change of language) or “Reset” is used. ‹ and › step through the 32 groups.
- Nothing above or between the drawings changes its height with the choice or with snapping: the toolbar is
  one line from 1000 px width (the name of a form is cut off first; the labels of the menus are left out on
  screen below 1300 px), the switches have a line of their own from 720 to 999 px, and the legend keeps two
  lines from 720 px width. Below 720 px the toolbar has two lines (point groups) or three (crystal forms).
- Crystal forms: the body is opaque in the crystal colours of the family, faces that only close an open form
  grey (also in the legend); the indices stand beside the poles, away from the centre, upper hemisphere above
  lower; in 3D each stands outside the sphere at its face pole and is left out while the body hides that pole. The axis cross shows the lattice axes, an oblique one as its projection.
- Switches that change only the 3D construction lie on it: viewing directions at the top, views at the
  bottom.
- As in the plane-groups app: zoom by wheel or two fingers (− / + / fit only for the keyboard, “fit” also
  while zoomed), snapping and “show alone” in the panel headers, export and “Copy link” under “Share”,
  full screen with the toolbar.
- Stereogram: an axis cross at the upper left gives the orientation (a down, b right, c towards the viewer; with hexagonal axes a₁
  to the lower left and a₂ right), also
  in a zoomed view and in the exported image. Filled dot upper hemisphere, open circle lower hemisphere; symmetry elements with the
  symbols of ITA Vol. A, optionally coloured by viewing direction (the same colours in 3D, in the
  switches and in the key data).
