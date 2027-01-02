// What the drawing and the key data show for a state: the group, the starting pole with its site, the orbit and the
// content of the stereogram. Without DOM.

import { crystalForms, directionOrbit, distorted, elementsOf, faceAngle, formInSetting, latticeDefaults, latticeOf, latticeParams, pointGroup, poleOrbit, sitePosition, stretchDirections, stretchedParams, symmetryDirections } from './core.ts';
import { combinationOf, crystalOf, facePattern } from './crystal.ts';
import { exampleById } from './examples.ts';
import { faceUnit } from './face-unit.ts';
import { projectionMatrix, turnedBody, turnedGroup } from './projection.ts';
import { writtenIndices } from './text.ts';
import { angleBetween, cross, dot, mulVec, normalize, sameLine, scale, sub } from './vectors.ts';
import { canonicalAxis, inZone, naming, zoneFamilies, zoneOfChosen, zonesOf, zonesOfFaces } from './zones.ts';

import type { CrystalFormKind, Distorted, GroupId, Lattice, LatticeParams, Pole, PointGroup } from './core.ts';
import type { Combination, Crystal, Face, Shape } from './crystal.ts';
import type { Example } from './examples.ts';
import type { AppState } from './state.ts';
import type { Colors, Scene } from './stereogram.ts';
import type { Vec3 } from './vectors.ts';
import type { ZoneFamily } from './zones.ts';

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
 * the projection, else one perpendicular to it, else the first; of symmetry-equivalent directions the one on the upper
 * side. Triclinic has no viewing direction: there the crystal axes. `lattice`: the basis of the lattice drawn; the view
 * is along its axis, seen from the axis' own end also where an oblique axis points slightly downwards.
 */
export function viewDirections(group: PointGroup, lattice?: readonly Vec3[]): ViewDirection[] {
  const families = group.directions.length
    ? group.directions.map((d) => ({ position: d.position, members: d.indices.map((uvw, i) => ({ uvw, w: d.dirs[i] })) }))
    : ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Vec3[]).map((w) => ({ position: -1, members: [{ uvw: w as number[], w }] }));
  return families.map(({ position, members }) => {
    const pick = members.find((c) => Math.abs(c.w[2]) > 1 - 1e-6) ?? members.find((c) => Math.abs(c.w[2]) < 1e-6) ?? members[0];
    const flip = pick.w[2] < -1e-9;
    const uvw = flip ? pick.uvw.map((x) => (x === 0 ? 0 : -x)) : [...pick.uvw];
    let dir = flip ? (pick.w.map((x) => -x) as Vec3) : pick.w;
    // along the axes of the lattice drawn: with an oblique lattice they are not those of the Cartesian frame
    if (lattice) dir = normalize([0, 1, 2].map((k) => uvw[0] * lattice[0][k] + uvw[1] * lattice[1][k] + uvw[2] * lattice[2][k]) as Vec3);
    const along = Math.abs(dir[2]) > 1 - 1e-6 ? 'proj' : Math.abs(dir[2]) < 1e-6 ? 'side' : null;
    return { position, uvw, dir, along };
  });
}

/** The modes 'forms' and 'zones' show a crystal, the mode 'group' the point group with an object. */
export const hasCrystal = (state: AppState) => state.mode !== 'group';

/** The turn of a state with a crystal and a projection direction; null: the frame of the drawing. */
const turnOf = (state: AppState, group: GroupId) => (hasCrystal(state) && state.projection
  ? projectionMatrix(pointGroup(group).system, state.projection, stateLattice(state, group)) : null);

/** The viewing directions of a group as a state draws them: along the axes of its lattice, turned with the crystal. */
export function viewsOf(state: AppState, id: GroupId): ViewDirection[] {
  const lattice = (hasCrystal(state) ? stateLattice(state, id) : latticeOf(id)).basis;
  const turn = turnOf(state, id);
  return turn ? viewDirections(turnedGroup(pointGroup(id), turn), lattice.map((v) => mulVec(turn, v))) : viewDirections(pointGroup(id), lattice);
}

/**
 * The change to another group, with what `part` sets: a new group starts with its general form, another setting of the
 * group keeps the form. Hidden viewing directions, mark, example and distortion belong to the group, the projection
 * direction to its crystal system. The view of the 3D construction along a viewing direction stays where the new state
 * has the same direction among its views, else it is 0, the oblique one.
 */
export function newGroup(state: AppState, group: GroupId, part: Partial<AppState>): Partial<AppState> {
  const from = pointGroup(state.group), to = pointGroup(group);
  const next: Partial<AppState> = {
    group, hidden: [], mark: '', example: '', factors: [], exampleLattice: {}, distort: '', factor: 1, freeLattice: {},
    projection: to.system === from.system ? state.projection : '',
    form: to.symbol === from.symbol ? formInSetting(state.group, state.form, group) : crystalForms(group)[0].face,
    ...part,
  };
  const dir = state.view ? viewsOf(state, state.group)[state.view - 1]?.dir : undefined;
  const view = dir ? viewsOf({ ...state, ...next }, group).findIndex((d) => angleBetween(dir, d.dir) < 0.01) + 1 : 0;
  return { view, ...next };
}

export type View = {
  group: PointGroup,
  /** the starting pole, placed on the elements of its site */
  site: ReturnType<typeof sitePosition>,
  poles: Pole[],
  /**
   * modes 'forms' and 'zones': the form or the example crystal, its body and the faces of the body that are drawn; the poles are
   * those of the form or of the faces of the example
   */
  crystal: ({ example: null, kind: CrystalFormKind, body: Crystal, /** see Distorted.split */ parts: Vec3[][] } | { example: Example, body: Combination }) & { faces: Face[] } | null,
  /** what is left of the symmetry of a distorted crystal */
  distortion: Distorted | null,
  /** the axes of the lattice drawn: of the crystal, in the mode 'group' those of the lattice the group starts with */
  axes: { name: string, dir: Vec3 }[],
  /** the direction picked out in the list of operations (mode 'group'), else null */
  mark: Vec3 | null,
  /** the indices of a face as they are written: three, or four with hexagonal axes */
  written: (hkl: readonly number[]) => readonly number[],
  /** mode 'forms': the triangles of the pattern that shows the face symmetry, else null */
  pattern: [Vec3, Vec3, Vec3][] | null,
  /** mode 'zones': what is measured on the crystal, else null */
  zones: ZoneView | null,
  scene: Scene,
  /** the stereogram in the equator plane of the 3D construction: without the ring of the starting pole */
  plane: Scene,
};

/** A zone that is shown: its axis [uvw], that direction in the drawing, and its faces in their order around the axis. */
export type ShownZone = {
  axis: Vec3, dir: Vec3, faces: Vec3[],
  /** the first two chosen faces that fix the zone; null: a zone chosen by its axis */
  by: [Vec3, Vec3] | null,
};

export type ZoneView = {
  /** the indices of the faces of the crystal that have a pole */
  faces: Vec3[],
  /** the faces chosen with the tools 'zone' and 'angle' that the crystal has */
  picked: Vec3[],
  /** the faces measured with the tool 'face' */
  measured: Vec3[],
  /** tool 'face': the measured face that is marked, else the one measured last */
  current: Vec3 | null,
  /** the zone of the key data and of the view along its axis: the one marked, else that of the face chosen last */
  zone: ShownZone | null,
  /** all zones shown, `zone` among them */
  shown: ShownZone[],
  /** angle between the normals of two faces chosen: with the tool 'zone' those that fix `zone`, in degrees */
  angle: number | null,
  /** the zones of the crystal with three or more faces, in families of equivalent axes */
  families: ZoneFamily[],
};

// the zones of the last crystal: choosing a face or turning the net does not look for them again
let lastZones: { key: string, families: ZoneFamily[] } | null = null;
function familiesOf(state: AppState, faces: Vec3[], distortion: Distorted | null): ZoneFamily[] {
  const lowered = distortion && !distortion.keeps ? distortion : null;
  const basis = stateLattice(state, state.group).basis;
  const key = JSON.stringify([state.group, faces, lowered && [lowered.symbol, basis]]);
  if (lastZones?.key !== key) {
    const dir = (uvw: Vec3) => normalize(combined(basis, uvw));
    const equivalents = (axis: Vec3) => {
      const orbit = directionOrbit(state.group, axis);
      if (!lowered) return orbit;
      // a distorted crystal has only some of the operations: only the axes that those map onto each other
      const images = lowered.operations.map((m) => mulVec(m, dir(axis)));
      return orbit.filter((d) => images.some((i) => sameLine(i, dir(d))));
    };
    lastZones = { key, families: zoneFamilies(zonesOf(faces), equivalents) };
  }
  return lastZones.families;
}
const combined = (basis: readonly Vec3[], [u, v, w]: Vec3) => [0, 1, 2].map((k) => u * basis[0][k] + v * basis[1][k] + w * basis[2][k]) as Vec3;

const faceOf = (key: string) => key.split(',').map(Number) as Vec3;
const sameFace = (a: readonly number[], b: readonly number[]) => a.every((x, i) => x === b[i]);

/** The faces of a zone in their order around its axis, beginning with the first one given. */
function aroundAxis(faces: Vec3[], axis: Vec3, normalOf: (hkl: Vec3) => Vec3): Vec3[] {
  if (!faces.length) return faces;
  const first = normalOf(faces[0]);
  const u = normalize(sub(first, scale(axis, dot(first, axis)))), w = cross(axis, u);
  const angle = (hkl: Vec3) => { const n = normalOf(hkl); const a = Math.atan2(dot(n, w), dot(n, u)); return a < -1e-6 ? a + 2 * Math.PI : a; };
  return [...faces].sort((a, b) => angle(a) - angle(b));
}

/** What the mode 'zones' measures on a crystal with these poles. */
function zoneViewOf(state: AppState, form: Crystal['form'], distortion: Distorted | null, turn: ReturnType<typeof turnOf>): ZoneView {
  const faces = form.map((f) => f.hkl);
  const present = (keys: string[]) => keys.map(faceOf).filter((h) => faces.some((f) => sameFace(f, h)));
  const chosen = present(state.picked), measured = present(state.measured);
  // the angle has two faces; the further ones of the tool 'zone' stay in the state
  const picked = state.tool === 'face' ? [] : state.tool === 'angle' ? chosen.slice(0, 2) : chosen;
  const normalOf = (hkl: Vec3) => form.find((f) => sameFace(f.hkl, hkl))!.normal;
  const zoneOf = (axis: Vec3, by: [Vec3, Vec3] | null): ShownZone | null => {
    const along = normalize(combined(stateLattice(state, state.group).basis, axis));
    const dir = turn ? mulVec(turn, along) : along;
    const own = faces.filter((f) => inZone(f, axis));
    // from the first face chosen, where it lies in the zone
    const start = picked.find((h) => inZone(h, axis));
    if (start) own.sort((a, b) => Number(sameFace(b, start)) - Number(sameFace(a, start)));
    // an axis of a link without two faces of this crystal that are not parallel is no zone of it
    return own.some((f) => !sameLine(normalOf(f), normalOf(own[0]))) ? { axis, dir, faces: aroundAxis(own, dir, normalOf), by } : null;
  };
  let shown: ShownZone[] = [], zone: ShownZone | null = null;
  if (state.tool === 'zone') {
    // every two chosen faces that are not parallel fix a zone, unless it is taken out of the picture; the zones picked
    // by their axis are shown with them
    const fixed = new Map<string, { axis: Vec3, by: [Vec3, Vec3] | null }>();
    for (const [key, by] of zonesOfFaces(picked)) {
      if (!state.hiddenZones.includes(key)) fixed.set(key, { axis: faceOf(key), by });
    }
    for (const key of state.zonesByAxis) {
      const axis = canonicalAxis(faceOf(key));
      if (!fixed.has(axis.join(','))) fixed.set(axis.join(','), { axis, by: null });
    }
    // in the order of their axes, so that marking another one does not move them in their list
    shown = [...fixed.values()].sort((a, b) => naming(a.axis, b.axis)).map(({ axis, by }) => zoneOf(axis, by)).filter((z) => z !== null);
    // the current one: that marked, else that of the face chosen last
    const last = zoneOfChosen(picked.map((f) => f.join(',')));
    zone = shown.find((z) => z.axis.join(',') === state.zone) ?? shown.find((z) => z.axis.join(',') === last) ?? shown[0] ?? null;
  }
  const pair = zone ? zone.by : picked.length === 2 ? picked : null;
  const angle = pair ? faceAngle(stateParams(state, state.group), pair[0], pair[1]) : null;
  const current = state.tool === 'face' ? measured.find((h) => h.join(',') === state.atFace) ?? measured.at(-1) ?? null : null;
  return { faces, picked, measured: state.tool === 'face' ? measured : [], current, zone, shown, angle, families: familiesOf(state, faces, distortion) };
}

/** The poles of the mode 'zones': which are drawn, which stand back, which are named and chosen. */
function zonePoles(state: AppState, zones: ZoneView, form: Crystal['form'], color: (i: number) => string | undefined, written: View['written']): Scene['poles'] {
  const has = (list: Vec3[], hkl: Vec3) => list.some((f) => sameFace(f, hkl));
  return form.flatMap((f, i) => {
    const current = zones.current !== null && sameFace(f.hkl, zones.current);
    if (state.tool === 'face' && !has(zones.measured, f.hkl)) return [];
    const picked = has(zones.picked, f.hkl);
    const inShown = zones.shown.some((z) => has(z.faces, f.hkl));
    // with a zone, or two faces for an angle, the other poles stand back
    const faded = !picked && (state.tool === 'zone' ? zones.shown.length > 0 && !inShown : state.tool === 'angle' && zones.picked.length === 2);
    const named = state.allIndices || state.tool === 'face' || picked || inShown;
    return [{ p: f.normal, chosen: picked || current, color: color(i), hkl: f.hkl, faded, label: named ? written(f.hkl) : undefined }];
  });
}

/**
 * Axes of the lattice of a form, named as those of the point-group mode; with hexagonal axes a₃ too, unless a
 * distortion has lowered the symmetry, so that it is no longer equivalent to the two others.
 */
export function latticeAxes(hexagonalAxes: boolean, [a, b, c]: Vec3[], lowered = false): { name: string, dir: Vec3 }[] {
  return hexagonalAxes && !lowered
    ? [{ name: 'a₁', dir: a }, { name: 'a₂', dir: b }, { name: 'a₃', dir: normalize([-a[0] - b[0], -a[1] - b[1], -a[2] - b[2]]) }, { name: 'c', dir: c }]
    : [{ name: hexagonalAxes ? 'a₁' : 'a', dir: a }, { name: hexagonalAxes ? 'a₂' : 'b', dir: b }, { name: 'c', dir: c }];
}

/** The example crystal that a state shows. */
export const exampleOf = (state: AppState): Example | undefined => (hasCrystal(state) ? exampleById(state.example) : undefined);

/** Is the lattice of the single form of this state distorted? */
export const isDistorted = (state: AppState) => hasCrystal(state) && !state.example && !!state.distort;

/**
 * The lattice parameters of the crystals of a group in a state: of the example shown, else of the crystal system; of a
 * single form also distorted.
 */
export function stateParams(state: AppState, group: GroupId): LatticeParams {
  const example = exampleOf(state);
  if (example?.group === group) return latticeParams(group, { ...example.lattice, ...state.exampleLattice });
  const base = latticeParams(group, state.lattices[pointGroup(group).system]);
  if (!isDistorted(state) || group !== state.group) return base;
  // what the free lattice leaves out is that of the start state, as in the link
  if (state.distort === 'free') return { ...latticeDefaults(group), ...state.freeLattice };
  const direction = stretchDirections(group).find((d) => d.id === state.distort);
  return direction ? stretchedParams(group, base, direction.uvw, state.factor) : base;
}
export const stateLattice = (state: AppState, group: GroupId): Lattice => latticeOf(group, stateParams(state, group));

// the last body: drawing again with the same crystal (colours, switches) does not build it again
let last: { key: string, body: Crystal } | null = null;
function bodyOf(group: PointGroup, face: string, shape: Required<Shape>): Crystal {
  const key = JSON.stringify([group.id, face, shape.lattice.basis, shape.closingLattice.basis, shape.size, shape.distance, shape.parts]);
  if (last?.key !== key) last = { key, body: crystalOf(group.id, face, shape) };
  return last.body;
}

let lastCombination: { key: string, body: Combination } | null = null;
function combinationBody(example: Example, factors: number[], shape: Required<Omit<Shape, 'distance' | 'parts' | 'closingLattice'>>): Combination {
  const key = JSON.stringify([example.id, factors, shape.lattice.basis, shape.size]);
  if (lastCombination?.key !== key) lastCombination = { key, body: combinationOf(example.group, example.forms, factors, shape) };
  return lastCombination.body;
}

/** Colour of a pole by the handedness of the operations that lead there. */
const handColor = (pole: Pole, col: Colors) => (pole.mixed ? col.muted : pole.proper ? col.upper : col.accent2);

/**
 * The group as the drawing of a distorted crystal shows it: with the elements and operations that are left, each in the
 * colour of the viewing direction it had.
 */
function keptGroup(group: PointGroup, kept: Distorted, lattice: Lattice): PointGroup {
  const { axes, mirrors } = elementsOf(kept.operations);
  const along = group.directions.flatMap((d, position) => d.indices.map((uvw) => ({
    position, dir: normalize([0, 1, 2].map((k) => uvw[0] * lattice.basis[0][k] + uvw[1] * lattice.basis[1][k] + uvw[2] * lattice.basis[2][k]) as Vec3),
  })));
  const position = (dir: Vec3) => along.find((a) => Math.abs(dot(a.dir, dir)) > 1 - 1e-6)?.position ?? 0;
  return {
    ...group, operations: kept.operations, order: kept.operations.length,
    centrosymmetric: kept.operations.some((m) => m.every((row, i) => row.every((x, k) => Math.abs(x + (i === k ? 1 : 0)) < 1e-6))),
    axes: axes.map((a) => ({ ...a, position: position(a.dir) })),
    mirrors: mirrors.map((normal) => ({ normal, position: position(normal) })),
  };
}

/** Up to this many zones in the stereogram all their axes are named. */
const NAMED_AXES = 3;

export function viewOf(state: AppState, col: Colors): View {
  const full = pointGroup(state.group);
  const distortion = isDistorted(state) ? distorted(state.group, stateParams(state, state.group)) : null;
  let group = distortion && !distortion.keeps ? keptGroup(full, distortion, stateLattice(state, state.group)) : full;
  const site = sitePosition(state.group, startPole(state.theta, state.az));
  let crystal: View['crystal'] = null;
  const example = exampleOf(state);
  if (example && example.group === state.group) {
    const body = combinationBody(example, state.factors, { lattice: stateLattice(state, state.group), size: state.size });
    crystal = { example, body, faces: body.faces };
  } else if (hasCrystal(state)) {
    const forms = crystalForms(state.group);
    const kind = forms.find((f) => f.face === state.form) ?? forms[0];
    const parts = distortion?.split(kind.hkl) ?? [];
    // a distorted crystal is closed by the faces of the undistorted one, so that it is that body, distorted. With all
    // parameters free that is the crystal of the start state: the link does not carry the system's own lattice
    const lattice = stateLattice(state, state.group);
    const closingLattice = !isDistorted(state) ? lattice
      : latticeOf(state.group, state.distort === 'free' ? latticeDefaults(state.group) : latticeParams(state.group, state.lattices[full.system]));
    const body = bodyOf(group, state.form, { lattice, closingLattice, size: state.size, distance: state.distance, parts });
    crystal = { example: null, kind, body, parts, faces: state.openForm ? body.faces.filter((f) => !f.closing) : body.faces };
  }
  // another projection direction turns the crystal inside the sphere, with its axes and elements
  const turn = turnOf(state, state.group);
  if (turn) group = turnedGroup(group, turn);
  if (turn && crystal) {
    const body = turnedBody(crystal.body, turn);
    // the faces drawn are those of the turned body
    const faces = crystal.faces.map((f) => body.faces[crystal!.body.faces.indexOf(f)]);
    crystal = { ...crystal, body, faces } as typeof crystal;
  }
  // the face poles of a form are its face normals
  const poles: Pole[] = crystal ? crystal.body.form.map((f) => ({ p: f.normal, operations: [], proper: true, mixed: false })) : poleOrbit(state.group, site.p);
  // the poles of an example have the colour of their form
  const formColor = (i: number) => {
    const form = crystal?.body.form[i].group;
    return form === undefined ? undefined : col.forms[form % col.forms.length];
  };
  const dirColor = (position: number) => (state.dirColors ? col.dir[position] : undefined);
  const measuring = state.mode === 'zones' && crystal;
  const zones = measuring ? zoneViewOf(state, crystal!.body.form, distortion, turn) : null;
  const shown = crystal ? state.poles : state.object && state.poles;
  const withElements = state.mode === 'zones' ? state.zoneElements : state.elements;
  // triclinic and monoclinic axes are oblique, also where only a point group is shown
  const axes = latticeAxes(group.hexagonalAxes, crystal?.body.axes ?? latticeOf(state.group).basis.map(normalize), !!distortion && !distortion.keeps);
  // only the point group shows the list with the mark
  const mark = state.mode === 'group' ? symmetryDirections(state.group).find((d) => d.key === state.mark)?.dir ?? null : null;
  const emphasis = (dir: Vec3) => (mark ? (sameLine(dir, mark) ? { marked: true } : { faded: true }) : {});
  // with a distortion that lowers the symmetry a₃ is not equivalent to a₁ and a₂ any more
  const four = state.fourIndices && group.hexagonalAxes && !(distortion && !distortion.keeps);
  const written: View['written'] = (hkl) => writtenIndices(hkl, four);
  const turned = (v: Vec3) => (turn ? mulVec(turn, v) : v);
  const pattern = state.mode === 'forms' && state.facePattern && crystal ? facePattern(crystal.faces, group.operations, { up: turned([0, 0, 1]), side: turned([1, 0, 0]) }) : null;
  const scene: Scene = {
    col,
    wulff: state.wulff ? { rot: state.wulffRot } : undefined,
    // the elements of the marked direction are drawn also where “Elements” is off; with a mark the others fade
    mirrors: group.mirrors.map((m) => ({ normal: m.normal, color: dirColor(m.position), ...emphasis(m.normal) })).filter((m) => withElements || m.marked),
    axes: group.axes.map((a) => ({ dir: a.dir, symbol: a.symbol, centre: a.centre, color: dirColor(a.position), ...emphasis(a.dir) })).filter((a) => withElements || a.marked),
    circles: withElements && group.system === 'cubic' && !(distortion && !distortion.keeps) ? CUBIC_CIRCLES.map((n) => (turn ? mulVec(turn, n) : n)) : [],
    centreAtOrigin: withElements && group.centrosymmetric && !group.axes.some((a) => Math.abs(a.dir[2]) > 1 - 1e-6),
    // the first pole of the orbit is the starting pole (identity)
    poles: zones ? zonePoles(state, zones, crystal!.body.form, formColor, written) : !shown ? [] : poles.map((pole, i) => ({
      p: pole.p, start: !crystal && pole.operations.includes(0), color: crystal ? formColor(i) : state.hands ? handColor(pole, col) : undefined,
      label: crystal && state.indices ? written(crystal.body.form[i].hkl) : undefined,
    })),
    axisLabels: state.axes ? axes : [],
    // with hexagonal axes a₃ is left out: two basis vectors in the plane and c
    cross: axes.filter((a) => a.name !== 'a₃'),
    areas: state.faceUnit && state.mode === 'group' ? faceUnit(state.group).parts : undefined,
  };
  // the plane of the 3D construction has the axes of the construction itself: no cross
  // the zones of the tool 'zone' and, for an angle, the great circle through both normals
  if (zones?.shown.length) {
    scene.zones = zones.shown.map((z) => ({ normal: z.dir, color: col.accent, current: z === zones.zone }));
    // the end above the projection plane, so that every × is a point of the upper hemisphere, with the name of that
    // direction; many names would cover each other and the indices: then only the current axis has one
    scene.zoneAxes = zones.shown.map((z) => {
      const current = z === zones.zone;
      const s = z.dir[2] < -1e-6 ? -1 : 1;
      return { dir: scale(z.dir, s), uvw: current || zones.shown.length <= NAMED_AXES ? scale(z.axis, s) : undefined, color: col.accent, current };
    });
  }
  if (zones && state.tool === 'angle' && zones.picked.length === 2) {
    const at = (hkl: Vec3) => crystal!.body.form.find((f) => sameFace(f.hkl, hkl))!.normal;
    scene.arc = { from: at(zones.picked[0]), to: at(zones.picked[1]), color: col.accent };
  }
  return { group, site, poles, crystal, distortion, axes, mark, written, pattern, zones, scene, plane: { ...scene, cross: [], poles: scene.poles.map((p) => ({ ...p, start: false, label: undefined })) } };
}
