# Stereographic projection

Learning app: stereographic projection, the 32 crystallographic point groups and their crystal forms.
Structure, link addresses and commands: [`README.md`](README.md). **In development:** link addresses and
storage are not yet stable.

This file is the source of the rules of this repository, for people and agents. The standard of the
organisation: [symcrys/.github](https://github.com/symcrys/.github).

## Commands

- Set up: `npm ci`; view locally: `npm run dev`
- Tests: `npm test`
- Types and lint: `npm run typecheck`, `npm run lint`
- Build and offline list: `npm run build`, `node tools/check-build.ts`
- Everything before a pull request: [`docs/verification.md`](docs/verification.md)

## Rules that always hold

- Conversation in German; everything in the repository in English. The app is in English and German,
  starts in English, switches under the same address, and every change of text is made in both. German
  in Swiss spelling (ss).
- The maintainer approves the subject matter of script and quiz.
- Every statement about the subject has a source (section, page or figure). No figures from books or
  slides.
- A source is given only for what the cited place says. It is read in that place itself, for a scan or PDF
  on the image of the page, never from OCR or extracted text alone. An own example, explanation or
  derivation is marked as such where its source would stand; a source is named with it only for what it
  takes from there.
- What users see calls references “Further reading” / “Weiterführende Literatur” (script) and “Read more” /
  “Zum Nachlesen” (quiz). “Source” / “Quelle” stands only where something is taken over, such as a value or a
  quotation; in the script such entries and own calculations stand under “Data and calculations” / “Daten und
  Berechnungen”.
- Static app: no data to third parties, no external fonts or scripts.
- `symcrys` (npm package, pinned version) is used only through `src/core.ts`. What it can calculate is
  not calculated in the app; what it lacks becomes an issue there.
- What the app family shares comes from `@symcrys/app-kit` and is changed there.
- Link addresses are an interface. Every entry in browser storage is named `stereographic-projection-…`.
- Every new field of the state goes into `checkState` (`src/state.ts`) and `tests/state.test.ts`.
- Frame of the drawings: a down, b right, c towards the viewer; with hexagonal axes b right and a to the
  lower left, as in ITA Vol. A. In “Crystal forms” another projection direction turns the crystal in this frame.
- No LaTeX in app, script and quiz.
- A new runtime dependency only with the maintainer's consent.
- Public repository: nothing private. On the maintainer's computer commit and tag with the GitHub
  noreply address.

## Read when needed

| Before | Read |
|---|---|
| a change of features, content or scope | [`PRODUCT.md`](PRODUCT.md) |
| a change of the interface | [`DESIGN.md`](DESIGN.md) |
| storage, links, anything loaded at runtime, hosting | [`SECURITY.md`](SECURITY.md) |
| the hosting, the test address, workflows that upload | [`docs/cloudflare.md`](docs/cloudflare.md) |
| handing over a change | [`docs/verification.md`](docs/verification.md) |
| reviewing | [`REVIEW.md`](REVIEW.md) |

## Way of working

- Ask when something is unclear; say so when you do not know.
- A question that would change the plan, a rule, a convention or the design goes to the maintainer
  with options and a recommendation, before the work.
- Open work, ideas, bugs and questions are issues; larger work is an `epic` issue. No TODO, STATUS or
  BACKLOG files.
- An issue labelled `idea` is not commissioned: implement it only on the maintainer's word.
- One pull request, one item; what turns up on the way becomes an issue. A pull request that changes a
  rule changes its file too.
- Never commit to `main`: a short-lived branch, then a pull request.
- A change a user notices gets an entry in `CHANGELOG.md` under `[Unreleased]`.
- The description of a pull request says what changes and why, what was verified and what not, and,
  under "Review", tier, last reviewed commit, findings and what was done about each.
- Merging, releases, tags and publishing only on the maintainer's OK. Every merge to `main` goes to the test
  address once CI has passed ([`docs/cloudflare.md`](docs/cloudflare.md)).
- Releases follow Semantic Versioning. The public site changes only with a release tag
  ([`README.md`](README.md#versions-and-releases)).

## Review

Every pull request gets an independent review before it is merged: an agent given only repository,
branch and purpose, or `/code-review`. It follows [`REVIEW.md`](REVIEW.md) and reviews the change
(`git diff main...HEAD`), not the project. Findings are verified, then fixed or answered in the pull
request; a follow-up starts at the last reviewed commit, noted there. No Claude review in GitHub
Actions (cost).

| Tier | What | Check |
|---|---|---|
| Normal | everything not listed under thorough | review of the diff (`/code-review medium`) |
| Thorough | calculations and their use of symcrys (`src/core.ts`, `src/scene.ts`), link and storage (`src/state.ts`), statements about the subject, rule files, `sw.ts`, `vite.config.ts`, `public/_headers`, `public/_redirects`, `wrangler.jsonc`, `tools/wrangler/`, workflows, releases, deleting or moving content | as normal, plus claims against their sources and the whole of `docs/verification.md` (`/code-review high`) |

When in doubt, thorough.
