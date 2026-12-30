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

Crystal forms, zones, the learning units, notes and quiz are still to come. Also not there yet from the
point-group mode of the app before: measuring angles between poles, help and explanations.

## Commands

```sh
npm ci
npm run dev        # view locally
npm test
npm run typecheck
npm run lint
npm run build && node tools/check-build.ts
```

## Structure

| Where | What |
|---|---|
| `src/core.ts` | the only access to [`symcrys`](https://github.com/manganite/symcrys): groups, settings, sites, orbits |
| `src/state.ts` | the state, its link address and browser storage |
| `src/scene.ts`, `src/stereogram.ts` | what is drawn, and the SVG stereogram |
| `src/view3d.ts` | the 3D construction (three.js) |
| `src/main.ts` | the page |
| `src/zoom.ts`, `src/frame.ts` | zoom of the drawings; one drawing alone and full screen |
| `src/text.ts`, `src/help-texts.ts` | symbols and tooltips |
| `wrangler.jsonc`, `tools/wrangler/`, `public/_headers`, `public/_redirects` | delivery ([`docs/cloudflare.md`](docs/cloudflare.md)) |

Shared fonts, styles and controls come from
[`@symcrys/app-kit`](https://github.com/symcrys/app-kit).

## Link addresses

`#m=group&g=<group>` and, only where they differ from the start state:

| Key | Meaning |
|---|---|
| `g` | `1`, `-1`, `2b`, `2c`, `mb`, `mc`, `2/mb`, `2/mc`, `222`, …, `m-3m` (see `GROUP_IDS` in `src/core.ts`) |
| `rho`, `az` | pole distance ρ (−90…90, negative: lower hemisphere) and azimuth φ from b, clockwise, in degrees |
| `elements`, `object`, `poles`, `hands`, `colors`, `axes`, `wulff`, `snap` | switches, `0` or `1` |
| `sphere`, `globe`, `plane`, `rays` | parts of the 3D construction, `0` or `1` |
| `rot` | turn of the Wulff net, degrees |
| `hide` | viewing directions whose elements the 3D construction leaves out, e.g. `1,3` |
| `view` | 3D view along viewing direction `1`, `2` or `3` |

## Licence

MIT ([`LICENSE`](LICENSE)). Licence texts of the parts delivered with the app are in
[`public/licenses`](public/licenses).
