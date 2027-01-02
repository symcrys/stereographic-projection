// A figure of the notes is described by a link address of the app (data-app="#m=forms&…"): from it state.ts and
// scene.ts give exactly what the app draws for that address. What a figure changes on top of the address is in further
// attributes. Without DOM, so that the tests can check every figure in Node.

import { viewOf, stateLattice, type View } from './scene.ts';
import { stateOfHash, type AppState } from './state.ts';
import type { Colors } from './stereogram.ts';
import { normalize, type Vec3 } from './vectors.ts';

export type Figure = {
  /** the link address of the app, data-app */
  app: string,
  /** data-face: indices of a face that the app does not offer as a form; the figure has no link into the app */
  face?: string,
  /** data-zones: the zone axes whose circles the figure draws, "u,v,w;u,v,w" */
  zones?: string,
  /** data-dirs: only the symmetry elements of these viewing directions (1, 2, 3) */
  dirs?: string,
  /** data-closing: "poles" draws in the stereogram also the poles of the faces that close an open form */
  closing?: string,
  /** data-marks: zone axes marked with their symbol [uvw] in the stereogram, "u,v,w;u,v,w" */
  marks?: string,
  /** data-unit: the asymmetric face unit, shaded: spherical triangles, each within the upper or the lower hemisphere, their corners [uvw], "u,v,w;…|…" */
  unit?: string,
};

/** The state of a figure; null: the address is not one of the app. */
export function figureState({ app, face }: Figure): AppState | null {
  const state = stateOfHash(app);
  return state && face ? { ...state, form: face } : state;
}

/** What a figure draws: the view of its state, with its zones and viewing directions. */
export function figureView(figure: Figure, col: Colors): { state: AppState, view: View, zones: { axis: Vec3, color: string, current: boolean }[] } {
  const state = figureState(figure);
  if (!state) throw new Error(`not a link of the app: ${figure.app}`);
  const view = viewOf(state, col);
  if (figure.dirs) {
    const dirs = figure.dirs.split(',').map(Number);
    const kept = (position: number) => dirs.includes(position + 1);
    // the elements of the scene are in the order of those of the group: all of them are drawn
    const mirrors = view.scene.mirrors.filter((_, i) => kept(view.group.mirrors[i].position));
    const axes = view.scene.axes.filter((_, i) => kept(view.group.axes[i].position));
    for (const scene of [view.scene, view.plane]) Object.assign(scene, { mirrors, axes, circles: [], centreAtOrigin: false });
  }
  // a figure marks what it speaks of itself (`marks`), and an image of the quiz must not name the axis asked for
  for (const scene of [view.scene, view.plane]) delete scene.zoneAxes;
  const { basis } = stateLattice(state, state.group);
  const uvws = (list?: string) => list?.split(';').map((uvw) => uvw.split(',').map(Number)) ?? [];
  const direction = (uvw: number[]) => normalize([0, 1, 2].map((k) => uvw[0] * basis[0][k] + uvw[1] * basis[1][k] + uvw[2] * basis[2][k]) as Vec3);
  if (figure.unit) view.scene.areas = figure.unit.split('|').map((polygon) => uvws(polygon).map(direction));
  const axes = uvws(figure.zones);
  // many circles are drawn thinner
  const zones = axes.map((uvw) => ({ axis: direction(uvw), color: col.accent, current: axes.length <= 3 }));
  const marks = uvws(figure.marks).map((uvw) => ({ name: `[${uvw.map((x) => (x < 0 ? `${-x}\u0305` : x)).join('')}]`, dir: direction(uvw) }));
  if (marks.length) view.scene.axisLabels = [...view.scene.axisLabels, ...marks];
  if (figure.closing === 'poles' && view.crystal) {
    const poles = view.crystal.faces.filter((f) => f.closing).map((f) => ({ p: normalize(f.normal), color: col.muted, label: state.indices ? view.written(f.hkl) : undefined }));
    view.scene.poles = [...view.scene.poles, ...poles];
  }
  if (zones.length) for (const scene of [view.scene, view.plane]) scene.zones = zones.map((z) => ({ normal: z.axis, color: z.color, current: z.current }));
  return { state, view, zones };
}
