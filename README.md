# Stereographic projection

Learning app on the stereographic projection and the 32 crystallographic point groups, for an
introduction to crystallography. It grew out of the crystallography lecture at ETH Zurich. In English and
German; runs in the browser and offline.

**In development, not published yet**; the state of `main` goes to a test address
([`docs/cloudflare.md`](docs/cloudflare.md)). The app in use is
[manganite/stereography](https://github.com/manganite/stereography). Link addresses and storage are not
yet stable.

## What it does so far

Mode **Point groups**: the stereogram of each point group (including the settings that ITA lists
separately) next to a coupled 3D construction, with a draggable pole, its images, the symmetry elements by
viewing direction and the key data of the group. Both drawings can be zoomed, shown alone or full screen and exported
as images.

Mode **Crystal forms**: every crystal form of each point group, chosen by crystal system, with the face
poles and their indices in both drawings, the body with its face normals in 3D, and the key data of the
form. An open form is shown open; on request further faces close it in the drawing, shown in grey. The
projection direction turns the form inside the sphere. In every crystal system also
example crystals (combinations of forms, such as galena, topaz or quartz), with one colour per form, the
distance of each form, the table of the forms, habit, an explanation and the literature. On request a pattern on
every face shows the face symmetry, the face normals can be left out, and with hexagonal axes the faces are written
with four indices (hkil).

The help page behind “?” (`help.html`) says what the app is for, how to use it, with numbered pictures of the
controls, and gives the background on the subject.

Mode **Zones**: a crystal (an example crystal, or a form) is measured with three tools. “Zone” finds the zone of
two faces with its circle, axis and faces, shows with each further face its zones with all chosen ones (“All zones”: all zones of three or more faces of the first), and lists the zones of the crystal; “Angle” gives the angle between two
face normals; “Face” measures face by face with azimuth φ and pole distance ρ and builds up the stereogram. Not on
the phone.

The notes (`notes.html`, German `notes.de.html`): the script of the subject with 127 figures, which the page
draws with the code of the app; “Open in the app” shows the same crystal there. A few figures show something
the app does not (a face it does not offer as a form, the poles of the closing faces, a marked zone axis).
The quiz (`quiz.html`, both languages) checks the learning objectives of the notes with 183 questions written by hand
and 214 generated from the data of the point groups and forms, on three levels; each chapter of the notes links to its
questions. The area **Learn** (next to “Explore” in the header) has a start page: 22 units by the chapters of the notes with
the progress of their questions, “Start” or “Continue”, and the ways to the whole notes and the quiz. A unit shows its
reading text beside the drawings and the key data, in three steps: “Read” (the sections of the notes; “Show in the
drawing” at a figure), “Try” (28 experiments in all: guess, set the drawing with a button, compare, and read the
background; two of them set new tasks instead) and “Test” (its questions from the quiz, with the same progress;
at most five per level and round, two or more of them generated where there are any).
The help page lists the experiments by mode; `index.html?experiment=<id>` starts one in its unit. On a phone, “Notes” and
“Quiz” in the header stand in place of “Learn”, and a link to a unit leads to its reading text in the notes.

## Commands

```sh
npm ci
npm run dev        # view locally
npm test
npm run typecheck
npm run lint
npm run build && node tools/check-build.ts
npm run help-images   # new pictures for the help page (needs Playwright with Chromium)
```

## Structure

| Where | What |
|---|---|
| `src/core.ts` | the only access to [`symcrys`](https://github.com/manganite/symcrys): groups, settings, sites, orbits, lattices, crystal forms |
| `src/crystal.ts`, `src/form-names.ts` | the body of a crystal form or of a combination, its habit; the German and English names of the forms |
| `src/examples.ts` | the example crystals: forms, lattices, explanations and literature |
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
| `help.html`, `src/help-data.ts`, `public/help/` | the help page: its data and its pictures, made from the built app with `npm run help-images` (German in `public/help/de/`) |
| `notes.html`, `notes.de.html`, `css/notes.css` | the notes: text and, in the attributes of each figure, what it draws |
| `quiz.html`, `css/quiz.css`, `src/quiz.ts` | the quiz page; its logic is in `@symcrys/app-kit` |
| `src/quiz-bank.ts`, `src/quiz-gen.ts`, `src/quiz-chapters.ts` | the questions written by hand (their pictures are link addresses of the app), the generators of questions, the chapters |
| `src/quiz-image.ts`, `src/quiz-drawing.ts` | the picture of a question: a stereogram, or with “3d” before the link address a fixed drawing in space |
| `src/notes.ts`, `src/figures.ts` | the figures of the notes: a link address of the app (`data-app`) and what is drawn on top of it |
| `src/content3d.ts` | what the 3D construction shows for a state, used by app and notes |
| `wrangler.jsonc`, `tools/wrangler/`, `public/_headers`, `public/_redirects` | delivery ([`docs/cloudflare.md`](docs/cloudflare.md)) |

Shared fonts, styles and controls come from
[`@symcrys/app-kit`](https://github.com/symcrys/app-kit).

## Link addresses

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

The keys of “Zones” are kept in a link to a crystal form too, so that a phone, which shows the crystal there, does
not lose them.

The quiz: `quiz.html?ch=<1…11>&level=<1…3>` chooses a chapter and a level. In the browser it keeps
`stereographic-projection-quiz-v1` (progress), `-draft` and `-run`. The progress of the experiments is in
`stereographic-projection-experiments`. The ids of the experiments and units are part of addresses and storage.

## Licence

MIT ([`LICENSE`](LICENSE)). Licence texts of the parts delivered with the app are in
[`public/licenses`](public/licenses).
