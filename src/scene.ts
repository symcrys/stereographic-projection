// What the drawing and the key data show for a state: the group, the starting pole with its site, the orbit and the
// content of the stereogram. Without DOM.

import { HEX_A, HEX_B, pointGroup, poleOrbit, sitePosition } from './core.ts';
import { normalize } from './vectors.ts';

import type { Pole, PointGroup } from './core.ts';
import type { AppState } from './state.ts';
import type { Colors, Scene } from './stereogram.ts';
import type { Vec3 } from './vectors.ts';

const DEG = Math.PI / 180;

/** Direction of the starting pole: the azimuth counts from b (to the right) towards a (down). */
export function startPole(theta: number, az: number): Vec3 {
  const t = theta * DEG, p = az * DEG;
  return [Math.sin(t) * Math.sin(p), Math.sin(t) * Math.cos(p), Math.cos(t)];
}

/** Angles of a direction, the inverse of startPole. */
export function anglesOf(p: Vec3): { theta: number, az: number } {
  const theta = Math.acos(Math.max(-1, Math.min(1, p[2]))) / DEG;
  // at the north and south pole there is no azimuth
  if (Math.hypot(p[0], p[1]) < 1e-9) return { theta, az: 0 };
  const az = (Math.atan2(p[0], p[1]) / DEG + 360) % 360;
  return { theta, az: az > 360 - 1e-6 ? 0 : az };
}

/** Crystal axes for the labels of the stereogram. */
export function crystalAxes(hexagonalAxes: boolean): { name: string, dir: Vec3 }[] {
  return hexagonalAxes
    ? [{ name: 'a₁', dir: HEX_A }, { name: 'a₂', dir: HEX_B }, { name: 'a₃', dir: normalize([-HEX_A[0], -HEX_A[1] - 1, 0]) }, { name: 'c', dir: [0, 0, 1] }]
    : [{ name: 'a', dir: [1, 0, 0] }, { name: 'b', dir: [0, 1, 0] }, { name: 'c', dir: [0, 0, 1] }];
}

/** Great circles {100} and {110} of the cubic system, thin lines where they are no mirror planes. */
const CUBIC_CIRCLES: Vec3[] = [[1, 0, 0], [0, 1, 0], [1, 1, 0], [1, -1, 0], [1, 0, 1], [1, 0, -1], [0, 1, 1], [0, 1, -1]];

export type ViewDirection = {
  /** position in the Hermann-Mauguin symbol; −1: a crystal axis (triclinic) */
  position: number,
  uvw: number[],
  dir: Vec3,
  /** 'proj': along the projection direction (the picture of the stereogram), 'side': perpendicular to it */
  along: 'proj' | 'side' | null,
};

/**
 * The directions of view of the 3D construction: for every position of the Hermann-Mauguin symbol the direction along
 * the projection, else one perpendicular to it, else the first; the viewer sits on the upper side. Triclinic has no
 * viewing direction: there the crystal axes.
 */
export function viewDirections(group: PointGroup): ViewDirection[] {
  const families = group.directions.length
    ? group.directions.map((d) => ({ position: d.position, members: d.indices.map((uvw, i) => ({ uvw, w: d.dirs[i] })) }))
    : crystalAxes(false).map((a) => ({ position: -1, members: [{ uvw: a.dir as number[], w: a.dir }] }));
  return families.map(({ position, members }) => {
    const pick = members.find((c) => Math.abs(c.w[2]) > 1 - 1e-6) ?? members.find((c) => Math.abs(c.w[2]) < 1e-6) ?? members[0];
    const flip = pick.w[2] < -1e-9;
    const uvw = flip ? pick.uvw.map((x) => (x === 0 ? 0 : -x)) : [...pick.uvw];
    const dir = flip ? (pick.w.map((x) => -x) as Vec3) : pick.w;
    const along = Math.abs(dir[2]) > 1 - 1e-6 ? 'proj' : Math.abs(dir[2]) < 1e-6 ? 'side' : null;
    return { position, uvw, dir, along };
  });
}

export type View = {
  group: PointGroup,
  /** the starting pole, placed on the elements of its site */
  site: ReturnType<typeof sitePosition>,
  poles: Pole[],
  scene: Scene,
  /** the stereogram in the equator plane of the 3D construction: without the ring of the starting pole */
  plane: Scene,
};

/** Colour of a pole by the handedness of the operations that lead there. */
const handColor = (pole: Pole, col: Colors) => (pole.mixed ? col.muted : pole.proper ? col.upper : col.accent2);

export function viewOf(state: AppState, col: Colors): View {
  const group = pointGroup(state.group);
  const site = sitePosition(state.group, startPole(state.theta, state.az));
  const poles = poleOrbit(state.group, site.p);
  const dirColor = (position: number) => (state.dirColors ? col.dir[position] : undefined);
  const shown = state.object && state.poles;
  const scene: Scene = {
    col,
    wulff: state.wulff ? { rot: state.wulffRot } : undefined,
    mirrors: state.elements ? group.mirrors.map((m) => ({ normal: m.normal, color: dirColor(m.position) })) : [],
    axes: state.elements ? group.axes.map((a) => ({ dir: a.dir, symbol: a.symbol, centre: a.centre, color: dirColor(a.position) })) : [],
    circles: state.elements && group.system === 'cubic' ? CUBIC_CIRCLES : [],
    centreAtOrigin: state.elements && group.centrosymmetric && !group.axes.some((a) => Math.abs(a.dir[2]) > 1 - 1e-6),
    // the first pole of the orbit is the starting pole (identity)
    poles: shown ? poles.map((pole) => ({ p: pole.p, color: state.hands ? handColor(pole, col) : undefined, start: pole.operations.includes(0) })) : [],
    axisLabels: state.axes ? crystalAxes(group.hexagonalAxes) : [],
    // with hexagonal axes a₃ is left out: two basis vectors in the plane and c
    cross: crystalAxes(group.hexagonalAxes).filter((a) => a.name !== 'a₃'),
  };
  // the plane of the 3D construction has the axes of the construction itself: no cross
  return { group, site, poles, scene, plane: { ...scene, cross: [], poles: scene.poles.map((p) => ({ ...p, start: false })) } };
}
