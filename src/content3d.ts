// What the drawings take from a state, for the app and the figures of the notes: the colours of the page, and what the
// 3D construction shows.

import { faceUnit } from './face-unit.ts';
import type { View } from './scene.ts';
import type { AppState } from './state.ts';
import { SIZE, type Colors } from './stereogram.ts';
import type { Colors3d, Content } from './view3d.ts';

/** The shared form colours in the order of the forms of a crystal: teal before magenta, which is close to the red of the second form. */
const FORM_COLORS = [0, 1, 3, 2, 4, 5, 6, 7];
export function colorsOf(el: Element): Colors {
  const css = getComputedStyle(el);
  const c = (name: string) => css.getPropertyValue(`--${name}`).trim();
  return { paper: c('paper'), ink: c('ink'), muted: c('muted'), net: c('net'), accent: c('accent'), accent2: c('accent2'), upper: c('upper'), dir: [c('dir1'), c('dir2'), c('dir3')], pick: c('pick'), forms: FORM_COLORS.map((i) => c(`fc${i}`)) };
}
export function colors3dOf(el: Element): Colors3d {
  const css = getComputedStyle(el);
  const c = (name: string) => css.getPropertyValue(`--${name}`).trim();
  return { ...colorsOf(el), ray: c('ray'), mirror: c('mirror'), crystal: c('crystal'), crystal2: c('crystal2'), edge: c('edge') };
}
export const svgFile = (content: string, size = SIZE, viewBox = `0 0 ${SIZE} ${SIZE}`) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${size}" height="${size}">${content}</svg>`;

/** Whether the 3D construction draws the symmetry elements. */
export const elementsShown = (state: AppState) => (state.mode === 'zones' ? state.zoneElements : state.bare ? state.mode === 'group' : state.elements);

/** What the 3D construction shows for a state. */
export function contentOf(state: AppState, v: View, col: Colors3d): Content {
  if (v.zones) return zonesContent(state, v, col);
  // “bare”: the symmetry elements alone, or the form alone, whatever the other switches say
  const on = (shown: boolean) => shown && !state.bare;
  return {
    group: v.group,
    orbit: !v.crystal && on(state.object) ? { start: v.site.p, poles: v.poles } : null,
    crystal: v.crystal ? { faces: v.crystal.faces } : null,
    axisLabels: on(state.axes) ? v.axes : [],
    elements: elementsShown(state), poles: on(state.poles), indices: on(state.indices), rays: on(state.rays), globe: on(state.globe),
    faceNormals: state.faceNormals, written: v.written, pattern: v.pattern,
    // without an axis or a mirror plane (1, -1) “bare” would leave nothing to see: the sphere stays
    sphere: on(state.sphere) || (state.bare && !v.crystal && !v.group.axes.length && !v.group.mirrors.length),
    plane: on(state.plane), dirColors: state.dirColors, hidden: new Set(state.hidden), mark: v.mark,
    faceUnit: state.mode === 'group' && on(state.faceUnit) ? { triangles: faceUnit(state.group).triangles, color: col.accent } : null,
  };
}

/** The 3D construction of the mode of the zones: the crystal, and what is measured on it. */
function zonesContent(state: AppState, v: View, col: Colors3d): Content {
  const zones = v.zones!, ball = state.zoneSphere;
  // the faces of all zones shown keep their colour; normals and parallel edges are those of the current zone
  const lit = zones.shown.length ? new Set(zones.shown.flatMap((z) => z.faces.map((f) => f.join(',')))) : null;
  const zoneFaces = zones.zone && new Set(zones.zone.faces.map((f) => f.join(',')));
  const current = state.tool === 'face' ? (zones.current ? [zones.current] : []) : zones.picked;
  const arc = v.scene.arc;
  return {
    group: v.group, orbit: null, crystal: { faces: v.crystal!.faces }, axisLabels: state.axes ? v.axes : [],
    elements: state.zoneElements, poles: ball, indices: ball && state.allIndices, rays: false, globe: false, sphere: ball, plane: false,
    dirColors: state.dirColors, hidden: new Set(state.hidden), mark: null,
    zones: zones.shown.map((z) => ({ axis: z.dir, color: col.accent, current: z === zones.zone })),
    lit,
    parallelEdges: state.zoneEdges && zoneFaces ? { faces: zoneFaces, color: col.accent } : null,
    normals: state.zoneNormals && zoneFaces ? { faces: zoneFaces, color: col.accent } : null,
    arc: arc ? { from: arc.from, to: arc.to, color: col.accent, text: `${zones.angle!.toFixed(1)}°` } : null,
    tinted: new Map(current.map((f) => [f.join(','), col.pick])),
    named: new Set((state.allIndices ? zones.faces : current).map((f) => f.join(','))),
    written: v.written,
  };
}
