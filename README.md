# Stereographic Projection

[![CI](https://github.com/symcrys/stereographic-projection/actions/workflows/ci.yml/badge.svg)](https://github.com/symcrys/stereographic-projection/actions/workflows/ci.yml)
[![Deploy](https://github.com/symcrys/stereographic-projection/actions/workflows/deploy.yml/badge.svg)](https://github.com/symcrys/stereographic-projection/actions/workflows/deploy.yml)
[![Release](https://img.shields.io/github/v/release/symcrys/stereographic-projection)](https://github.com/symcrys/stereographic-projection/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Interactive learning app for an introduction to crystallography, which grew out of the crystallography lecture at ETH Zurich: the stereographic projection, the 32 crystallographic point groups and their crystal forms, each as a stereogram and in three dimensions side by side. It comes with notes and a practice quiz. For laptop, iPad and phone; runs in the browser, as a web app on the home screen and offline.

Part of a family of learning apps with a shared basis, [app-kit](https://github.com/symcrys/app-kit); all apps are at [symcrys.org](https://symcrys.org/).

### [Open the app: symcrys.org/stereographic-projection](https://symcrys.org/stereographic-projection/)

The current state of `main`, which may be ahead of the released app, is at [test.symcrys.org/stereographic-projection/](https://test.symcrys.org/stereographic-projection/).

![A galena crystal of cube, octahedron and rhomb-dodecahedron: stereogram with the face poles and their indices at the left, the crystal inside its sphere beside it, the key data at the right](docs/screenshot.png)

## Features

Two areas, chosen in the header: **Explore** (the drawings and everything around them) and **Learn** (the material step by step). “Explore” has three modes: “Point groups”, “Crystal forms” and “Zones”. Stereogram and 3D construction always show the same state; the key data beside or below them describe it.

### Point groups

<table>
<tr><td width="33%"><img src="docs/readme/group-stereogram.png" alt="Stereogram of m-3m with the symmetry elements and 48 poles coloured by handedness"></td><td width="33%"><img src="docs/readme/group-3d.png" alt="Sphere with the symmetry elements of 4mm, a starting pole and its images"></td><td width="33%"><img src="docs/readme/group-face-unit.png" alt="Stereogram of -3m1 with the asymmetric face unit tinted"></td></tr>
<tr><td>Stereogram of <i>m</i>3̄<i>m</i>, poles coloured by handedness</td><td>The same construction in space, for 4<i>mm</i></td><td>Asymmetric face unit of 3̄<i>m</i>1</td></tr>
</table>

- **All 32 point groups**, chosen by crystal system or with ‹ and ›; eight of them in two settings (such as unique axis *b* or *c*).
- **Starting pole** with all its images, draggable in the stereogram and with sliders for ρ and φ. Near a symmetry element it snaps in; the key data then name position, site symmetry and multiplicity.
- **Symmetry elements** with the symbols of the International Tables, coloured by viewing direction on request.
- **Key data:** symbols, order, Laue class and properties, the symmetry operations by direction, with a button that picks out the elements of a direction in both drawings, and the general and special positions with their face forms, each with a link to the form.
- **Asymmetric face unit** on the stereogram and on the sphere; **Wulff net**; sphere, equator plane and projection rays in 3D.

### Crystal forms

<table>
<tr><td width="33%"><img src="docs/readme/forms-quartz.png" alt="Left quartz with prism, two rhombohedra, dipyramid and trapezohedron, one colour per form"></td><td width="33%"><img src="docs/readme/forms-open.png" alt="Tetragonal pyramid of 4mm without a base"></td><td width="33%"><img src="docs/readme/forms-distortion.png" alt="Octahedron stretched along [111], in two colours"></td></tr>
<tr><td>Example crystal: left quartz</td><td>An open form, shown open</td><td>Octahedron stretched along [111]: two forms</td></tr>
</table>

- **Every crystal form of each point group**, with face poles and indices in both drawings. An open form is shown open; on request further faces close it, drawn in grey.
- **Example crystals** in every crystal system (combinations of forms, such as galena, topaz or quartz) with one colour per form, adjustable distances, habit, an explanation and literature.
- **Projection direction:** the crystal turns inside the sphere, for example to [111] in the cubic system.
- **Lattice and distortion:** the free lattice parameters of the crystal system; stretching along a direction lowers the symmetry and shows into which forms a form falls apart.
- **Face symmetry** as a pattern on the faces, face normals, and four indices (hkil) with hexagonal axes.

### Zones

<table>
<tr><td width="33%"><img src="docs/readme/zones-circles.png" alt="Stereogram of galena with two zone circles"></td><td width="33%"><img src="docs/readme/zones-3d.png" alt="Galena crystal with the faces and parallel edges of a zone"></td><td width="33%"><img src="docs/readme/zones-angle.png" alt="Stereogram of topaz with the angle between two face normals"></td></tr>
<tr><td>Two zones of galena</td><td>Faces and parallel edges of a zone</td><td>Angle between two face normals of topaz</td></tr>
</table>

A crystal is measured with three tools. **“Zone”** finds the zone of two faces with its circle, axis and faces, shows with each further face its zones with all chosen ones, and lists the zones of the crystal. **“Angle”** gives the angle between two face normals. **“Face”** measures face by face with azimuth φ and pole distance ρ and so builds up the stereogram.

### In all modes

- **Zoom and pan** of both drawings with the mouse wheel or two fingers; each drawing alone or both full screen.
- **Export** (“Share” menu): the stereogram as SVG or PNG or to the clipboard, the 3D construction as PNG; “Copy link” creates a link to exactly the current view. Not on the phone.
- **Help:** tooltips, explanations behind the ⓘ and the [help page](https://symcrys.org/stereographic-projection/help.html) with numbered pictures of the controls, instructions, experiments and typical questions.

### Learn, notes, quiz and help

<table>
<tr><td width="50%"><img src="docs/readme/learn.png" alt="Unit of “Learn” with drawings, key data and the reading text at the right"></td><td width="50%"><img src="docs/readme/notes.png" alt="Notes with table of contents and the figure of the projection"></td></tr>
<tr><td>A unit of “Learn”</td><td>Notes for reference</td></tr>
<tr><td><img src="docs/readme/quiz.png" alt="Start page of the quiz with levels and chapters"></td><td><img src="docs/readme/help.png" alt="Help page with a numbered picture of the stereogram"></td></tr>
<tr><td>Quiz in three levels</td><td>Help page</td></tr>
</table>

- **Learn:** 22 units by the chapters of the notes, with the progress of their questions. A unit shows its text beside the drawings in three steps: **Read**, **Try** (28 experiments in all, most of them: guess, set the drawing with a button, compare, and read the background) and **Test** (at most five questions per level and round).
- **[Notes](https://symcrys.org/stereographic-projection/notes.html)** in eleven chapters, from crystal faces and indices to distortions that change the symmetry, with 130 figures, nearly all drawn by the code of the app and most of them with a link into it.
- **[Quiz](https://symcrys.org/stereographic-projection/quiz.html)** on three levels (1 basics, 2 application, 3 in depth): 183 questions written by hand and 214 generated from the data of the point groups and forms, with pictures from the app, an explanation and links into notes and app.

Progress stays in the browser.

### On a phone

A phone (the device, not a narrow window) is for looking: one drawing at a time with the switch to the other in the toolbar, switches and sliders in the sheet “View”, no lattice, distortion, export or full screen. “Zones” there has the tool for zones only, without the measuring of angles and faces. Links to the notes and the quiz stand in place of “Learn”, and a link to a unit leads to its text in the notes.

## Use

### In the browser

The app runs in current versions of Safari, Chrome, Edge and Firefox: **https://symcrys.org/stereographic-projection/**. No installation is needed. Settings stay saved in the browser.

### As a web app on the home screen

The app can be started like an installed app, with its own icon and without the browser bar:

- **iPad and iPhone (Safari):** open the app, tap the share icon (square with an arrow pointing up), then **“Add to Home Screen”** and **“Add”**.
- **Android (Chrome):** open the app, tap the menu **⋮**, then **“Add to Home screen”** or **“Install app”**.
- **Laptop (Chrome or Edge):** open the app, click the **“Install app”** icon in the address bar (Chrome), or menu **…** → **Apps** → **“Install this site as an app”** (Edge).

### Offline

After the first visit a service worker keeps all files; the app then also works without a network, in the browser as on the home screen. When a new version appears, the app loads it the next time it is opened with a network and restarts once; settings are kept.

### Running locally

The app is a static website in TypeScript; [Vite](https://vite.dev/) builds it into `dist/`. The Node.js version needed is in `package.json` (`engines`).

```sh
git clone https://github.com/symcrys/stereographic-projection.git
cd stereographic-projection
npm ci
npm run dev
```

Then open the address shown (usually **http://localhost:5173**). The built version as it is delivered: `npm run build`, then `npm run preview`. Double-clicking `index.html` is not enough.

## Languages

The app starts in English; the button in the header switches to German, under the same address. The choice stays saved in the browser. `?lang=de` or `?lang=en` before the `#` chooses the language with the link, e.g. `?lang=de#m=group&g=mm2`. The notes have one page per language: `notes.html` (English), `notes.de.html` (German).

## Light and dark

The pages follow the setting of the device; the button beside the language button switches between light and dark. The choice stays saved in the browser and also survives “Reset”.

## Link addresses

The state is readable in the address. Link addresses are an interface (notes, quiz, other apps of the family; tested in `tests/state.test.ts`). **While the app is in development, addresses and storage may still change.**

`#m=group&g=<group>` for a point group, `#m=forms&g=<group>&f=<h,k,l>` for a crystal form,
`#m=forms&g=<group>&ex=<id>` for an example crystal, `#m=zones&g=<group>&ex=<id>` for a crystal measured in
“Zones”, and, only where they differ from the start state:

| Key | Meaning |
|---|---|
| `g` | `1`, `-1`, `2b`, `2c`, `mb`, `mc`, `2/mb`, `2/mc`, `222`, …, `m-3m` (see `GROUP_IDS` in `src/core.ts`) |
| `f` | crystal form, by the indices of one of its faces (as `crystalForms` in `src/core.ts` lists them); an unknown value gives the general form |
| `ex` | example crystal, by its id in `src/examples.ts` (`g` may be left out) |
| `proj` | crystal forms: the projection direction, `111` or `110` (cubic), else `a` or `b`; left out: c, in the cubic system [001] |
| `dist` | factors (0.5…2) on the distances of the forms of the example, in their order, e.g. `1,1.2,1` |
| `indices` | indices at the face poles, `0` or `1` |
| `ba`, `ca`, `alpha`, `beta`, `gamma` | lattice of the crystal (b/a, c/a and the angles in degrees), only the parameters that the crystal system leaves free |
| `distort`, `factor` | distortion of the lattice (crystal forms, not the examples): a stretching direction of the crystal system (`100`, `110`, `210`; cubic `001`, `111`, `110`) with its factor (0.5…2), or `free`, where `ba`, `ca`, `alpha`, `beta`, `gamma` name the free lattice |
| `size`, `aux`, `open` | size of the crystal, distance of the closing faces, open form shown open (`0` or `1`) |
| `rho`, `az` | pole distance ρ (−90…90, negative: lower hemisphere) and azimuth φ from b, clockwise, in degrees |
| `elements`, `object`, `poles`, `hands`, `colors`, `axes`, `wulff`, `snap` | switches, `0` or `1` |
| `au` | `1`: the asymmetric face unit tinted (point groups) |
| `sphere`, `globe`, `plane`, `rays` | parts of the 3D construction, `0` or `1` |
| `normals` | crystal forms: the face normals in 3D, `0` or `1` |
| `pattern` | crystal forms: the pattern of the face symmetry on the faces, `0` or `1` |
| `hkil` | with hexagonal axes four indices at the faces, `0` or `1` |
| `bare` | `1`: the 3D construction with the symmetry elements only, or with the form only |
| `rot` | turn of the Wulff net, degrees |
| `hide` | viewing directions whose elements the 3D construction leaves out, e.g. `1,3` |
| `mark` | point groups: the direction [uvw] whose symmetry elements are picked out, e.g. `1,1,0` |
| `view` | 3D view along viewing direction `1`, `2` or `3`; `4`: along the zone axis (mode `zones`) |
| `tool` | Zones: `zone` (default), `angle` or `face` |
| `sel` | Zones: the chosen faces in their order, e.g. `0,0,1;1,1,1`; every two of them that are not parallel show their zone |
| `zone` | Zones: the axis of the marked zone, `u,v,w`; alone, with no two chosen faces that fix it, it picks that zone as `zones` does |
| `zones` | Zones: the zones picked by their axis, `u,v,w;…`; they are shown with those of the chosen faces |
| `nozones` | Zones: zones of the chosen faces that are taken out of the picture, `u,v,w;…` |
| `learn` | `1`: the start page of “Learn”. `#learn=1` alone keeps the stored view of “Explore” |
| `unit` | `1`…`22`: the view of a unit of “Learn”, with the drawings as the rest of the address says. `#unit=N` alone opens the unit with the first figure of its sections |
| `faces` | Zones, tool `face`: the faces measured so far, in their order, `;` between them |
| `at` | Zones, tool `face`: the marked measurement, `h,k,l`; without it the last one |
| `allhkl`, `zsphere`, `zelements`, `znormals`, `zedges` | Zones: indices at all poles, sphere and poles in 3D, symmetry elements, normals of the faces of the zone and its parallel edges in 3D, `0` or `1` |

The keys of “Zones” are kept in a link to a crystal form too. A phone opens a link to “Zones” with the tool `zone`.

`index.html?experiment=<id>` starts an experiment in its unit; on a phone it leads to the reading text of the unit in the notes.

The quiz: `quiz.html?ch=<1…11>&level=<1…3>` chooses a chapter and a level. In the browser it keeps
`stereographic-projection-quiz-v1` (progress), `-draft` and `-run`. The progress of the experiments is in
`stereographic-projection-experiments`. The ids of the experiments and units are part of addresses and storage.

## Conventions

- Frame of the drawings: *a* down, *b* to the right, *c* towards the viewer; with hexagonal axes *b* to the right and *a* to the lower left, as in the International Tables for Crystallography, Vol. A.
- Symbols of point groups, symmetry elements and positions as in the International Tables; monoclinic groups with unique axis *b* as the standard, *c* as the second setting.
- Upper hemisphere: filled poles; lower hemisphere: open circles.
- Decimal comma in German, decimal point in English and in the link address.

## Development

The rules for changes are in [`AGENTS.md`](AGENTS.md), what to check before a pull request in [`docs/verification.md`](docs/verification.md).

```sh
npm test
npm run typecheck
npm run lint
npm run build && node tools/check-build.ts
npm run help-images     # new pictures for the help page (needs Playwright with Chromium)
npm run readme-images   # new pictures for this README and the preview picture (likewise)
```

### Structure

| Where | What |
|---|---|
| `src/core.ts` | the only access to [`symcrys`](https://github.com/manganite/symcrys): groups, settings, sites, orbits, lattices, crystal forms |
| `src/crystal.ts`, `src/form-names.ts` | the body of a crystal form or of a combination, its habit; the German and English names of the forms |
| `src/examples.ts` | the example crystals: forms, lattices, explanations and literature |
| `src/zones.ts`, `src/measure.ts` | the zones of a crystal; the tools of the mode “Zones” and their results |
| `src/face-unit.ts` | the asymmetric face unit of a point group |
| `src/vectors.ts` | vectors and matrices of the crystal frame |
| `src/state.ts` | the state, its link address and browser storage |
| `src/learn.ts`, `src/unit.ts`, `src/units.ts` | “Learn”: the start page; the view of one unit; the units and their progress |
| `src/experiments.ts`, `src/experiments-generated.ts` | the experiments of the units; those with changing tasks |
| `src/projection.ts` | the projection directions of the crystal forms: the turn of crystal and elements |
| `src/scene.ts`, `src/stereogram.ts` | what is drawn, and the SVG stereogram |
| `src/view3d.ts` | the 3D construction (three.js) |
| `src/main.ts` | the page |
| `src/zoom.ts`, `src/frame.ts`, `src/phone-view.ts` | zoom of the drawings; what the app adds to the shared menus and the shared frame (`@symcrys/app-kit`); the sheet “View” of a phone |
| `src/phone-redirect.ts`, `src/phone-scope.ts` | a phone: links to units lead to the notes; the help page without what a phone does not have |
| `src/text.ts`, `src/help-texts.ts` | symbols; tooltips and the explanations behind the ⓘ |
| `help.html`, `src/help-main.ts`, `src/help-data.ts`, `public/help/` | the help page: its data and its pictures, made from the built app with `npm run help-images` (German in `public/help/de/`) |
| `notes.html`, `notes.de.html`, `css/notes.css` | the notes: text and, in the attributes of each figure, what it draws |
| `quiz.html`, `css/quiz.css`, `src/quiz.ts` | the quiz page; its logic is in `@symcrys/app-kit` |
| `src/quiz-bank.ts`, `src/quiz-gen.ts`, `src/quiz-chapters.ts` | the questions written by hand (their pictures are link addresses of the app), the generators of questions, the chapters |
| `src/quiz-image.ts`, `src/quiz-drawing.ts` | the picture of a question: a stereogram, or with “3d” before the link address a fixed drawing in space |
| `src/notes.ts`, `src/figures.ts` | the figures of the notes: a link address of the app (`data-app`) and what is drawn on top of it |
| `src/content3d.ts` | what the 3D construction shows for a state, used by app and notes |
| `tools/readme-images.ts`, `docs/screenshot.png`, `docs/readme/` | the pictures of this README, each a view of the app, and the preview picture of shared links (`public/icons/preview.png`, the same as `docs/social-preview.png` for GitHub); renewed with `npm run readme-images` |
| `src/version.ts`, `sw.ts` | version number; service worker for offline use (the list of files is written by the build) |
| `tests/` | automatic tests (Node, without a test library) |
| `wrangler.jsonc`, `tools/wrangler/`, `public/_headers`, `public/_redirects` | delivery ([`docs/cloudflare.md`](docs/cloudflare.md)) |

### Shared basis

Fonts, styles, controls, help page, quiz and building blocks of the notes come from [app-kit](https://github.com/symcrys/app-kit) as the npm package `@symcrys/app-kit`, the crystallographic calculations from [symcrys](https://github.com/manganite/symcrys), both in a fixed version. What the apps share is changed in app-kit, what concerns calculations in symcrys.

### Tests

Checked are, among other things, the 32 point groups and their operations, every crystal form as a body, lattices and distortions, the example crystals, zones and angles, link addresses and storage (there and back), the notes in both languages, the units and experiments, the quiz questions (structure, and recalculated where possible), and release consistency. The same tests run on every pull request in GitHub Actions, together with type check, ESLint, build and the check of the offline list.

### Versions and releases

The app follows [Semantic Versioning](https://semver.org/); changes are listed in the [CHANGELOG](CHANGELOG.md). Every change goes through a branch and a pull request into `main`. The live site changes only with a release:

1. Release pull request: raise the version in `src/version.ts`, `package.json` (then `npm install`, so that `package-lock.json` follows) and `CITATION.cff` (with `date-released`); in `CHANGELOG.md` move the entries under `## [Unreleased]` under a new heading `## [x.y.z] - YYYY-MM-DD` and add the links at the end. Both workflows below check that these agree.
2. After the merge, set the tag `vX.Y.Z` on the latest state of `main`, on the command line or on GitHub under **Releases**, **Draft a new release**.

The tag starts two workflows: `release.yml` creates the GitHub release with the notes from the changelog, and `deploy.yml` checks the state and, after approval, publishes it at symcrys.org/stereographic-projection/ ([`docs/cloudflare.md`](docs/cloudflare.md#live-site)).

## Further reading

- International Tables for Crystallography, Vol. A, 5th ed. (2006), ed. Th. Hahn: symbols, point groups, crystal forms, positions and face symmetries.
- W. Borchardt-Ott, H. Sowa: *Kristallographie. Eine Einführung für Studierende der Naturwissenschaften*, 9th ed., Springer Spektrum, 2018, [doi:10.1007/978-3-662-56816-3](https://doi.org/10.1007/978-3-662-56816-3).
- F. Hoffmann: *Faszination Kristalle und Symmetrie. Einführung in die Kristallographie*, Springer, 2016, [doi:10.1007/978-3-658-09581-9](https://doi.org/10.1007/978-3-658-09581-9).
- W. Kleber, J. Bohm, D. Klimm, M. Mühlberg, B. Winkler: *Einführung in die Kristallographie*, 20th ed., De Gruyter, 2020.

The literature of each chapter is given in the notes, that of an example crystal at its explanation.

## Origin

The app is the successor of [manganite/stereography](https://github.com/manganite/stereography), whose versions 1.x stay available.

The domain author is Thomas Lottermoser (ETH Zurich). Code, notes and quiz were created with the help of [Claude Code](https://claude.com/claude-code), an AI tool by Anthropic. Statements about the subject are checked against the literature and, where possible, recalculated in tests. The author approves the subject matter of notes and quiz.

## Feedback

Please report errors, remarks on the subject matter of notes and quiz and suggestions as an [issue](https://github.com/symcrys/stereographic-projection/issues/new/choose). Do not report security vulnerabilities publicly but as described in [SECURITY.md](SECURITY.md).

## Citing

Whoever mentions the app in teaching or publications finds the details in [`CITATION.cff`](CITATION.cff) or on GitHub under “Cite this repository”.

## Licence

The app is under the MIT licence ([`LICENSE`](LICENSE)). Licence texts of the parts delivered with the app, such as the fonts, are in [`public/licenses`](public/licenses).
