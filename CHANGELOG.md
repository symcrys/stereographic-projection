# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [2.0.0] - 2027-01-03

First release of the app in this repository, at
[symcrys.org/stereographic-projection](https://symcrys.org/stereographic-projection/). The numbering starts at 2.0.0
because the earlier app, [manganite/stereography](https://github.com/manganite/stereography), continues with 1.x.
Links, settings and quiz progress of that app do not carry over.

### Added

- A preview picture, title and description for shared links; a symbol for browsers without SVG icons.
- The source of the lattice constants of quartz in the notes and at the example crystals.
- Experiments: the step “Try” of each unit, 28 in all. Guess first, set the drawing with a button, compare (where a
  question starts from a picture, with a switch between it and the result), and read the background at the end; two of them set a new task each time instead. The help page lists them with a link into the app.
  Progress stays in the browser. Not on the phone.
- The area “Learn” with its start page: 22 units by the chapters of the notes with the progress of their questions,
  “Start” or “Continue”, whole notes and quiz. On a phone, links to notes and quiz stand in its place, and a link
  to a unit leads to its reading text in the notes; the help page there leaves out what a phone does not have.
- The view of a unit: the reading text beside the drawings and the key data, part by part, with “Show in the drawing”
  at the figures, and “Test” with the questions of the unit at three levels (the progress of the quiz), at most
  five per round and new ones in each further round as long as there are any. The unit stands in the link address.
- The notes on a page of their own (`notes.html`, German `notes.de.html`) with table of contents, figures drawn
  by the code of the app and “Open in the app” at the figures; usable offline. The asymmetric face unit has a section
  of its own with three figures (chapter 6). Chapter 5 ends with what the symmetry allows and
  forbids (Neumann's principle, piezoelectricity).
- Quiz (`quiz.html`) on the learning objectives of the notes: 183 questions written by hand and 214 generated from
  the data of the groups and forms (read a symmetry diagram, match drawings in space and stereograms, number of faces,
  face symmetry), on three levels, with pictures drawn by the app, explanation, references for further reading and link into notes and app after each answer. Progress stays in the browser. Each
  chapter of the notes links to its questions.
- Mode "Zones": measure a crystal. “Zone” shows the zone of two faces (zone circle, axis as × in the stereogram, faces), with each further face its zones with all chosen
  ones, and all zones of three or more faces of a face with one button; zones can also be picked from the list of the zones of the crystal, and both
  stand together under “In the picture”, each to be taken away on its own. “Angle” shows the angle between two face normals (with the angle between the faces), “Face” azimuth φ
  and pole distance ρ face by face, building up the stereogram, with the measurements in their order. With Wulff net, the faces, face normals and parallel edges of a zone and a view along its axis in 3D, link addresses, explanations (ⓘ)
  and a section on the help page. On the phone with “Zone” only.
- Help page behind “?” in English and German: what the app is for, the controls of both modes with numbered
  pictures, short instructions, the background on the subject and common questions; “More in Help” in every
  ⓘ explanation leads to the matching place.
- ⓘ at the areas of the app (both drawings, the box of the symmetry elements, key data, lattice and shape) with
  explanations in English and German, also of the facts of the key data (laptop: as tooltips too).
- Mode "Point groups": stereogram and coupled 3D construction of the 32 crystallographic point groups,
  draggable pole with optional snapping onto axes and mirror planes, a button that tints the asymmetric face unit in both drawings, symmetry elements by viewing
  direction, key data, link addresses with “Copy link”, image export, zoom of both drawings, one drawing
  alone, a button for the symmetry elements alone in 3D, full screen, an axis cross (a, b, c) at the upper left of the stereogram, with
  oblique axes for the triclinic and monoclinic groups, in
  English and German, usable offline.
- Key data of a point group: the symmetry operations, listed by the direction along which they lie, with a
  button that picks out the elements of that direction in the stereogram and in 3D; below them the general and
  special positions of a face pole with site symmetry, face form and indices, and a tap on a row moves the pole
  there; the name of a form leads to that form in the mode “Crystal forms”.
- Mode "Crystal forms": the crystal forms of all point groups, chosen by crystal system and form, with face
  poles and their indices in both drawings, the body with face normals in 3D (open forms as such; the button “Open form” closes them with grey faces), key data,
  link addresses and image export. Boxes under the drawings set the free lattice parameters of the crystal system
  (b/a, c/a, α, β, γ), the size of the crystal and the distance of the closing faces where it changes the shape.
  The projection direction (c, a, b; cubic [001], [111], [110]) turns the form inside the sphere.
- On a laptop, or a tablet in landscape, the drawings with boxes under them are at most square, and the boxes take the
  height that is left.
- Example crystals in the mode "Crystal forms", listed in the menu of their crystal system: galena, pyrite,
  two tetragonal dipyramids, rutile, an orthorhombic-pyramidal crystal, topaz, gypsum, a triclinic-pinacoidal
  crystal, magnesium, left and right quartz and tourmaline. One colour per form, the distance of each form
  adjustable, table of the forms with their faces and eigensymmetry, habit, an explanation and the literature.
  A button shows the form alone in 3D.
- Crystal forms: a pattern on every face that shows the face symmetry, a switch for the face normals in 3D, and with
  hexagonal axes four indices (hkil) at the faces.
- Distortion of the lattice in the mode "Crystal forms": stretching along a direction of the crystal system with
  a factor, or all lattice parameters free. The drawings show the point group that is left, and the forms into
  which the chosen form splits.
- The point groups are chosen by their symbol; the groups that ITA lists in two settings (2, m, 2/m, 32, 3m,
  -3m, -42m, -6m2) have a “Setting” switch beside the menu (on a phone in the menu of the forms, among the forms).
- The toolbar and the legend keep their height whatever is chosen, so that the drawings do not move.
- Header, toolbar and menus as in the plane-groups app: “Menu” on narrow windows and phones, the modes as a
  menu there, on a phone three lines at the top, the sheet “View” and two columns when held sideways, and a link to symcrys.org.

[Unreleased]: https://github.com/symcrys/stereographic-projection/compare/v2.0.0...HEAD
[2.0.0]: https://github.com/symcrys/stereographic-projection/releases/tag/v2.0.0
