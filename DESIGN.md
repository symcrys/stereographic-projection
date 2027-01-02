# Stereographic projection: design

The design language of the family is in
[symcrys/.github, DESIGN.md](https://github.com/symcrys/.github/blob/main/DESIGN.md) and applies
here. This file holds only what is specific to this app.

- Icon: `public/icons/favicon.svg`
- Family colours: `css/family.css`; rules of this app: `css/index.css`
- Header, toolbar, menus and the frame around the drawings (one drawing alone, full screen, a phone held sideways) come
  from [`@symcrys/app-kit`](https://github.com/symcrys/app-kit) (`css/header.css`, `css/menus.css`, `css/frame.css`,
  `js/menus.js`, `js/frame.js`) and are changed there.
- Class names and HTML structure of the frame are those of the
  [plane-groups app](https://github.com/symcrys/plane-groups). The rules for narrow windows and phones that are left in
  `css/index.css` follow that app too; where this app differs, the content demands it.
- Layout: stereogram and 3D construction side by side (from 720 px width), the pole sliders in a box under
  the drawings, one legend for both, key data in a right column from 1000 px width; on a screen of at least
  1000 × 620 px the page does not scroll. Below 720 px one drawing at a time, chosen by a switch.
- “Point groups” on such a screen: where the window has room, the drawings are at most square and a third box under
  them holds the symmetry elements by viewing direction, the inversion centre beside its title; else they stay
  with the key data. This depends on the window only, never on the group, and the box keeps its height.
  On a wide screen the legend is larger than in the plane-groups app.
- The key data of a point group end with two lists. “Symmetry operations”: one row per direction with every
  operation along it, the identity and the inversion in a row without direction; no coordinates. The button
  of a row marks the direction: its axis and mirror plane are drawn strong in the stereogram and in 3D, also
  if switched off, the others faded, in 3D on both sides of the equator plane; a second tap or another group ends it. “General and special positions”:
  multiplicity and letter, site symmetry, face form and {hkl}; the row of the starting pole is highlighted,
  a tap on a row puts the pole there. The name of the form is a link to that form in “Crystal forms”, on the
  undistorted lattice; “back” of the browser returns to the point group.
- The 3D construction has in its panel header “Framework only” (“Form only” among the crystal forms): the
  symmetry elements alone, whatever “Elements” says (hidden viewing directions stay hidden), or the form alone.
  The stereogram and the other switches stay as they are. Without any axis or mirror plane (1, -1) the sphere
  stays, so that the panel is not empty.
- Next to the name two areas, “Explore” (the drawings) and “Learn” (a start page with the units, which scrolls as a
  whole); on a phone, links to the notes and the quiz stand in place of “Learn”.
- The view of a unit (from 1000 px width): header and toolbar stay as in “Explore”, since the notes refer to their
  controls. The drawings and the data stand at the left, the data in one box with tabs; the reading column at the
  right has on top “Overview” and the choice of the unit with ‹ ›, then the steps “Read”, “Try” and “Test” and ⤢ (the text
  alone). The ‹ › beside the choice of group or form are left out there, so that there is one pair. Below 1000 px
  everything is one column: choice of the unit, drawings, data, text. A unit opens with the first figure of its
  sections; where a figure of the notes has neither elements nor face poles, the face poles stay on, so that the
  stereogram is not empty. Opening a unit from the start page and “Overview” each make a new
  entry in the history of the browser, so that “Back” returns. A question of a unit stays as it was left, with answers and
  explanation, until “Next question”.
- “Try” holds the experiments of the unit, each in steps of guess, button, observation and explanation; the fixed
  ones end with the background in two to four sentences. A single experiment of a unit starts at once; its list comes
  after it. An experiment stays as it was left until the unit is left. A phone has none: a link to one leads to the reading text of its unit.
- Three modes: tabs in the header, a menu below 720 px. “Crystal forms” has two menus in place
  of the point group, crystal system and form (the example crystals of the system, then its forms, one row per
  point group), and two boxes
  under the drawings, “Lattice” and “Shape”. Their height is the same for every form: what the crystal system
  fixes is shown disabled. Both are left out on a phone and in full screen.
- With boxes under them, the drawings are never higher than wide; the boxes take the height that is left, and on a low
  window their rows move closer together.
- Below 1000 px width or up to 500 px height the header buttons are folded into “Menu”, and “Reset” lies
  there too (in the plane-groups app only on a phone and below 720 px; it does not fit beside the setting
  switch).
- A phone: no “Share”, full screen or “show alone”; switches and pole sliders are in the sheet “View”. Upright the
  header has three lines in every mode: the line of the app; mode, drawing (“Stereogram”, “3D”) and “View”; group
  with the setting switch, or form (the setting switch is then at the top of its menu). The drawings have no title line: “Framework only” or “Form only” and the projection
  direction lie in the corners of the drawing. “Zones” there has the tool for zones only, in the box “Measure”; what
  the box “Show” has elsewhere is in the sheet “View”. A link with another tool opens this one;
  held sideways the drawing is at the left and the rest scrolls at the right. A phone has no units: a link
  to one leads to the first section of its reading text in the notes, “#learn=1” to the notes
  (`src/phone-redirect.ts`). The help page leaves out what a phone does not have, or says so at a
  numbered entry (`src/phone-scope.ts`); its pictures are those of the larger screens.
- Point groups are listed once each. A second setting of a group is not a group of its own in the menus: the
  “Setting” switch beside the menu (on a phone in the menu of the forms, among the forms) chooses it (shown only for the eight groups that have two), and the choice
  is kept until the page is loaded again (as on a change of language) or “Reset” is used. ‹ and › step through the 32 groups.
- Nothing above or between the drawings changes its height with the choice or with snapping: the toolbar is
  one line from 720 px width (crystal forms: from 1050 px, below that the switches have a line of their own; the name
  of a form is cut off first), and the legend keeps two lines from
  720 px width. Below 720 px the toolbar takes more lines.
- Crystal forms: an open form is shown open at the start. The button “Open form” in the panel header of the 3D
  construction (on a phone in the corner of the drawing; only with an open form, in “Zones” too) closes it with
  grey faces (also in the legend), which do not belong to the form. Where the header is narrow, its title is “3D” then.
  The slider “Distance” is disabled where the distance changes nothing in the drawing, as with a pyramid.
- Crystal forms: the body is opaque in the crystal colours of the family; the indices stand beside the
  poles, away from the centre, upper hemisphere above lower; in 3D each stands outside the sphere at its face pole and is left out while the body hides that pole.
- Crystal forms: a menu in the panel header of the stereogram turns the form inside the sphere: the projection
  direction c, a or b (cubic: [001], [111], [110]), with c upwards for the others. Axes, elements, poles and the
  views of the 3D construction turn with the crystal; the sphere and its equator plane stay. A change of crystal
  system goes back to c. Below 360 px the entries show the sign ∥ without the word.
- Distortion (not for the examples): a menu in the title row of “Lattice”, stretching along a direction of the
  crystal system or all parameters free. The factor slider stands in place of “Reset” (“No distortion” undoes it),
  and the box keeps its height. Where the point group is lowered, both drawings show the group left, a form that
  splits has one colour per part (with legend), and the key data say what is left of the group, above the data of
  the undistorted form.
- Example crystals: one colour per form (the form colours of the family, teal
  before magenta, which is close to the red of the second form) for poles, faces, legend (swatch
  and indices; the names are in the table of the key data). The distance slider of “Shape” acts on one form,
  chosen in a menu, so that the box keeps its height with up to eight forms. The menu takes
  the whole row, so that the form names fit; “Reset” then stands beside the
  title of the box. An example has no “Setting” switch.
- Under the key data of an example: a text that reads on its own, then what the habit means, then the literature
  without the page of a value. Where a value or a figure stands is noted in `src/examples.ts`.
- Switches that change only the 3D construction lie on it: viewing directions at the top, views at the
  bottom.
- “Zones” has the menus of “Crystal forms” and under the drawings the boxes “Measure” (the tool as a segmented
  switch, a hint, what is chosen, a list of the faces) and “Show” (Wulff net, all indices, sphere and poles, the normals of the
  zone, its parallel edges); a fifth view of the 3D construction looks along the zone axis; the
  key data hold the results of the tool. With several zones all their circles are drawn, the current one thicker; normals and parallel edges are its own. A face is chosen by a tap on the crystal or on its pole, and from the list.
  Chosen faces have a colour of their own (`--pick`, no form colour), on the crystal and as a ring around their
  poles in the stereogram; the zone circle, ring, axis and arc have the control colour. In the stereogram a × marks the upper end of each
  zone axis (both ends on the primitive circle), with the name [uvw] of that direction on the side of the centre, elsewhere where it would cover indices; with more than three zones only the current one is named. What does not belong to the choice is faded in the stereogram; with a
  zone the other faces of the crystal are paled too, each keeping its hue. Elements are
  off at first, and what “View” sets only for the other modes is hidden there.
- As in the plane-groups app: zoom by wheel or two fingers (− / + / fit only for the keyboard, “fit” also
  while zoomed), snapping, the asymmetric face unit (there: the asymmetric unit) and “show alone” in the panel headers, export and “Copy link” under “Share”,
  full screen with the toolbar; unlike there, the pole sliders stay in full screen.
- Stereogram: an axis cross at the upper left gives the orientation (a down, b right, c towards the viewer; with hexagonal axes a₁
  to the lower left and a₂ right; with another projection direction the axes as turned). It shows the axes of the lattice (in “Point groups” of the lattice the group
  starts with), an oblique one as its projection; it stays in a zoomed view and is part of the exported image. Filled dot upper hemisphere, open circle lower hemisphere; symmetry elements with the
  symbols of ITA Vol. A, optionally coloured by viewing direction (the same colours in 3D, in the
  switches and in the key data).
