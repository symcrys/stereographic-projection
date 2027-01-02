# Verifying a change

Run before a pull request is handed over, and report the result in the pull request. After a failure,
re-run what failed.

## 1. Checks

```sh
npm run typecheck
npm run lint
npm test
npm run build
node tools/check-build.ts
```

If the change alters what the app looks like or how it is operated, make the pictures of the help page anew
(`npm run help-images`, both languages), look at them and bring `src/help-data.ts` up to date; the same for the pictures
of the README (`npm run readme-images`).

## 2. Operate the app in a browser

Build, serve (`npm run preview`), and use what the change touches, as a user would:

- all three modes, with a point group, a crystal system and a form chosen, an open and a closed form; in “Zones”
  the three tools;
- English and German, switching in both directions;
- light and dark;
- tablet (landscape and portrait) and phone width;
- with the keyboard;
- the stereogram: dragging the pole with and without “Snap”, zoom and moving the view;
- the 3D construction: turning, the views, zoom;
- one drawing alone, full screen, “Share” with both image exports and “Copy link”;
- the help page, also from “More in Help” of an ⓘ;
- offline: load once, cut the network, reload;
- the browser console stays free of errors.

## 3. Report

What was run, with the result; what was operated, with screenshots where the look changed; what was
not checked (for example real devices).
