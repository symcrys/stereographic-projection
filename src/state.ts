// State of the app and its two ways in from outside: the link address and the browser storage. Both pass through
// checkState, so that every field has a valid value.

import { exampleById } from './examples.ts';
import { canonicalAxis, hiddenAfter, isZoneOf, zonesOfFaces } from './zones.ts';

import type { Vec3 } from './vectors.ts';
import { projectionsOf } from './projection.ts';
import { UNITS } from './units.ts';
import { crystalForms, faceOrbit, FREE_RANGE, freeParams, isCell, isGroupId, LATTICE_PARAMS, LATTICE_RANGE, latticeDefaults, latticeParams, pointGroup, reducedDirection, stretchDirections, symmetryDirections, SYSTEMS } from './core.ts';

import type { GroupId, LatticeParams, System } from './core.ts';

export const TOOLS = ['zone', 'angle', 'face'] as const;
/** The view of the 3D construction along the axis of the zone shown; 1 to 3 are along viewing directions, 0 is oblique. */
export const ZONE_VIEW = 4;
/** What the mode 'zones' measures. */
export type Tool = (typeof TOOLS)[number];

export type AppState = {
  /** The area “Learn” with its start page (learn.ts); false: “Explore”, the drawings. */
  learn: boolean;
  /** Number of the unit opened last, 0: none. Only in storage, not in the link. */
  lastUnit: number;
  /** Number of the unit shown (unit.ts), 0: none. With a unit, `learn` is false: the area is “Learn” anyway. */
  unit: number;
  /**
   * 'group': the point group with an object; 'forms': a crystal form of the group or an example crystal; 'zones': that
   * crystal with the tools that measure its zones, angles and faces.
   */
  mode: 'group' | 'forms' | 'zones';
  group: GroupId;
  /** The form of the mode 'forms': indices of one of its faces, one of crystalForms(group). */
  form: string;
  /** Mode 'forms': the projection direction (projectionsOf of the system); '': c, the frame of the drawing. */
  projection: string;
  /** Lattice parameters of the example crystals that differ from the start, per crystal system (see latticeParams). */
  lattices: Partial<Record<System, Partial<LatticeParams>>>;
  /** Shape of the crystal: half of its diameter, and the distance of the faces that only close the body. */
  size: number;
  distance: number;
  /** The example crystal of the mode 'forms' (its id), of the point group `group`; '': the single form `form`. */
  example: string;
  /** Factors on the distances of the forms of the example, in their order; [] while all are 1. */
  factors: number[];
  /** Lattice parameters of the example that differ from those of the example. */
  exampleLattice: Partial<LatticeParams>;
  /**
   * Distortion of the lattice of a single form, so that the point group may change: '' none, 'free' all parameters
   * free, or a stretching direction of the system (stretchDirections) with `factor`.
   */
  distort: string;
  factor: number;
  /** With all parameters free: those that differ from the start state. */
  freeLattice: Partial<LatticeParams>;
  /** An open form is shown open: without the faces that only close the body. */
  openForm: boolean;
  /** Face poles of a form with their indices. */
  indices: boolean;
  /** 3D construction of a crystal: the normals of its faces, drawn with the face poles. */
  faceNormals: boolean;
  /** Mode 'forms': a pattern without symmetry of its own on every face, which shows the face symmetry. */
  facePattern: boolean;
  /** With hexagonal axes: four indices (hkil), i = −(h + k), instead of three. */
  fourIndices: boolean;
  /** Angle of the starting pole from the north pole, 0…180°; the interface and the link show ρ (see rhoOf). */
  theta: number;
  /** Azimuth of the starting pole from b, clockwise (towards a), 0…360°. */
  az: number;
  elements: boolean;
  object: boolean;
  poles: boolean;
  /** Poles coloured by the handedness of the object. */
  hands: boolean;
  /** Symmetry elements coloured by viewing direction. */
  dirColors: boolean;
  axes: boolean;
  wulff: boolean;
  wulffRot: number;
  /** A dragged pole is set onto the axes and mirror planes near it. */
  snap: boolean;
  /** Mode 'group': the asymmetric face unit, tinted in both drawings. */
  faceUnit: boolean;
  /** 3D construction: sphere with its grid, equator with N and S, stereogram in the equator plane, projection rays. */
  sphere: boolean;
  globe: boolean;
  plane: boolean;
  rays: boolean;
  /** The 3D construction with the symmetry elements only, or with the form only; the other switches stay as they are. */
  bare: boolean;
  /** The direction whose symmetry elements both drawings pick out, as 'u,v,w' (symmetryDirections); '': none. */
  mark: string;
  /** Viewing directions whose symmetry elements the 3D construction leaves out (positions 0…2). */
  hidden: number[];
  /** View of the 3D construction: 0 oblique or turned by hand, 1…3 along the viewing direction of that position. */
  view: number;
  /** Mode 'zones': the tool. */
  tool: Tool;
  /**
   * Tools 'zone' and 'angle': the faces chosen, as 'h,k,l', in the order of choosing. Every two of them that are not
   * parallel show their zone; with the tool 'angle' the first two count.
   */
  picked: string[];
  /** Tool 'zone': the axis of the zone shown, of several the current one, as 'u,v,w'; '': none. */
  zone: string;
  /** Tool 'zone': the zones picked by their axis, as 'u,v,w'; they are shown together with those of the chosen faces. */
  zonesByAxis: string[];
  /** Tool 'zone': zones of the chosen faces that are taken out of the picture, as 'u,v,w'. */
  hiddenZones: string[];
  /** Tool 'face': the faces measured so far, as 'h,k,l', in the order of measuring. */
  measured: string[];
  /** Tool 'face': the measured face that is marked, as 'h,k,l'; '': the one measured last. */
  atFace: string;
  /** Mode 'zones': every pole with its indices, not only those of what is measured. */
  allIndices: boolean;
  /** Mode 'zones': the 3D construction with the sphere and the face poles. */
  zoneSphere: boolean;
  /** Mode 'zones': the symmetry elements. */
  zoneElements: boolean;
  /** Mode 'zones': in the 3D construction the face normals of the zone shown, with their poles and indices. */
  zoneNormals: boolean;
  /** Mode 'zones': on the crystal the edges parallel to the axis of the zone shown, drawn thick. */
  zoneEdges: boolean;
};

export const DEFAULT_STATE: Readonly<AppState> = Object.freeze({
  learn: false, lastUnit: 0, unit: 0, mode: 'group', group: 'mm2', form: '1,1,1', projection: '', indices: true, faceNormals: true, facePattern: false, fourIndices: false, theta: 59, az: 75.5, elements: true, object: true, poles: true, hands: false, dirColors: true,
  axes: false, wulff: false, wulffRot: 0, snap: true, faceUnit: false, sphere: true, globe: true, plane: true, rays: true, bare: false, mark: '', hidden: [], view: 0,
  lattices: Object.freeze({}), size: 0.75, distance: 1, openForm: false,
  example: '', factors: [], exampleLattice: Object.freeze({}),
  distort: '', factor: 1, freeLattice: Object.freeze({}),
  tool: 'zone', picked: Object.freeze([]) as unknown as string[], zone: '', zonesByAxis: Object.freeze([]) as unknown as string[], hiddenZones: Object.freeze([]) as unknown as string[], measured: Object.freeze([]) as unknown as string[], atFace: '',
  allIndices: false, zoneSphere: false, zoneElements: false, zoneNormals: false, zoneEdges: false,
});

export const SIZE_RANGE = [0.3, 1.2] as const;
export const DISTANCE_RANGE = [0.3, 3] as const;
/** Factors on the distances of the forms of an example. */
export const FACTOR_RANGE = [0.5, 2] as const;

export const RHO_STEP = 0.5;

/** Pole distance ρ as in Borchardt-Ott: upper hemisphere 0…90°, lower one from the south pole with a minus sign. */
export const rhoOf = (theta: number) => (theta > 90 + 1e-9 ? theta - 180 : theta);
/** Inverse of rhoOf; −0 is the south pole. */
export const thetaOf = (rho: number) => (rho < 0 || Object.is(rho, -0) ? 180 + rho : rho);

const BOOLEANS = [
  'learn', 'elements', 'object', 'poles', 'hands', 'dirColors', 'axes', 'wulff', 'snap', 'faceUnit', 'indices', 'faceNormals', 'facePattern', 'fourIndices', 'sphere', 'globe', 'plane', 'rays', 'openForm', 'bare',
  'allIndices', 'zoneSphere', 'zoneElements', 'zoneNormals', 'zoneEdges',
] as const;
type BooleanField = (typeof BOOLEANS)[number];
/** Link key of each switch. */
const BOOLEAN_KEYS: Record<BooleanField, string> = {
  learn: 'learn', elements: 'elements', object: 'object', poles: 'poles', hands: 'hands', dirColors: 'colors', axes: 'axes', wulff: 'wulff', snap: 'snap', faceUnit: 'au', indices: 'indices', faceNormals: 'normals', facePattern: 'pattern', fourIndices: 'hkil',
  sphere: 'sphere', globe: 'globe', plane: 'plane', rays: 'rays', openForm: 'open', bare: 'bare',
  allIndices: 'allhkl', zoneSphere: 'zsphere', zoneElements: 'zelements', zoneNormals: 'znormals', zoneEdges: 'zedges',
};

const inRange = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;

/** The lattice parameters in their range; `rest` are those that stand for the ones left out. */
function keptLattice(own: unknown, system: System, range = LATTICE_RANGE, rest = latticeDefaults('1')): Partial<LatticeParams> {
  const kept: Partial<LatticeParams> = {};
  if (!own || typeof own !== 'object') return kept;
  for (const k of LATTICE_PARAMS) {
    const v = (own as Record<string, unknown>)[k];
    if (inRange(v, ...range[k])) kept[k] = v;
  }
  // three angles that give no cell are dropped, so that the state holds what is drawn
  if ((system === 'triclinic' || range === FREE_RANGE) && !isCell({ ...rest, ...kept })) { delete kept.alpha; delete kept.beta; delete kept.gamma; }
  return kept;
}

/** The indices of all faces of the form or of the example crystal of a state, as 'h,k,l'. */
function facesOf(s: AppState): Set<string> {
  const example = exampleById(s.example);
  const forms = example ? example.forms.map((f) => f.hkl) : crystalForms(s.group).filter((f) => f.face === s.form).map((f) => f.hkl);
  return new Set(forms.flatMap((hkl) => faceOrbit(s.group, hkl).map((f) => f.join(','))));
}
/** The entries of a list that name faces of the crystal, each once. */
const keptFaces = (list: unknown, faces: Set<string>) => (Array.isArray(list)
  ? [...new Set(list as unknown[])].filter((f): f is string => typeof f === 'string' && faces.has(f)) : []);

/** 'u,v,w' of a zone axis, without a common factor and with the sign of canonicalAxis; else ''. */
function keptAxis(value: unknown): string {
  if (typeof value !== 'string' || !/^-?\d{1,2},-?\d{1,2},-?\d{1,2}$/.test(value)) return '';
  const uvw = value.split(',').map(Number) as [number, number, number];
  return uvw.every((x) => x === 0) ? '' : canonicalAxis(reducedDirection(uvw)).join(',');
}

/** A valid state from anything: what is missing or invalid keeps its default. */
export function checkState(raw: unknown): AppState {
  const s: AppState = { ...DEFAULT_STATE };
  if (!raw || typeof raw !== 'object') return s;
  const r = raw as Record<string, unknown>;
  if (isGroupId(r.group)) s.group = r.group;
  if (r.mode === 'group' || r.mode === 'forms' || r.mode === 'zones') s.mode = r.mode;
  // a form of the group; otherwise its general form, the first of the list
  const forms = crystalForms(s.group);
  s.form = (forms.find((f) => f.face === r.form) ?? forms[0]).face;
  s.projection = projectionsOf(pointGroup(s.group).system).find((p) => p.id === r.projection)?.id ?? '';
  s.mark = symmetryDirections(s.group).find((d) => d.key === r.mark)?.key ?? '';
  if (inRange(r.theta, 0, 180)) s.theta = r.theta;
  if (inRange(r.az, 0, 360)) s.az = r.az % 360;
  if (inRange(r.wulffRot, 0, 180)) s.wulffRot = r.wulffRot;
  if (inRange(r.size, ...SIZE_RANGE)) s.size = r.size;
  if (inRange(r.distance, ...DISTANCE_RANGE)) s.distance = r.distance;
  // an example only with its own point group
  const example = exampleById(r.example);
  s.factors = [];
  s.exampleLattice = {};
  if (example && example.group === s.group) {
    s.example = example.id;
    if (Array.isArray(r.factors)) {
      const given = r.factors as unknown[];
      const factors = example.forms.map((_, i) => { const v = given[i]; return inRange(v, ...FACTOR_RANGE) ? v : 1; });
      if (factors.some((v) => v !== 1)) s.factors = factors;
    }
    s.exampleLattice = keptLattice(r.exampleLattice, pointGroup(s.group).system);
  }
  // an example is not distorted
  s.freeLattice = {};
  if (!s.example && (r.distort === 'free' || stretchDirections(s.group).some((d) => d.id === r.distort))) {
    s.distort = r.distort as string;
    if (s.distort === 'free') s.freeLattice = keptLattice(r.freeLattice, pointGroup(s.group).system, FREE_RANGE, latticeDefaults(s.group));
    else if (inRange(r.factor, ...FACTOR_RANGE)) s.factor = r.factor;
  }
  s.lattices = {};
  if (r.lattices && typeof r.lattices === 'object') {
    for (const system of SYSTEMS) {
      const kept = keptLattice((r.lattices as Record<string, unknown>)[system], system);
      if (Object.keys(kept).length) s.lattices[system] = kept;
    }
  }
  for (const k of BOOLEANS) if (typeof r[k] === 'boolean') s[k] = r[k];
  if (Array.isArray(r.hidden)) s.hidden = [0, 1, 2].filter((k) => (r.hidden as unknown[]).includes(k));
  if (r.view === 1 || r.view === 2 || r.view === 3 || (r.view === ZONE_VIEW && s.mode === 'zones')) s.view = r.view;
  const isUnit = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= UNITS.length;
  if (isUnit(r.lastUnit)) s.lastUnit = r.lastUnit;
  if (isUnit(r.unit)) s.unit = r.unit;
  if (s.unit) s.learn = false;
  s.tool = TOOLS.find((k) => k === r.tool) ?? 'zone';
  const faces = facesOf(s);
  s.picked = keptFaces(r.picked, faces);
  s.measured = keptFaces(r.measured, faces);
  // only zones of this crystal: two of its faces that are not parallel lie in it
  const indices = [...faces].map((f) => f.split(',').map(Number) as Vec3);
  const keptZone = (value: unknown) => { const axis = keptAxis(value); return axis && isZoneOf(axis.split(',').map(Number) as Vec3, indices) ? axis : ''; };
  s.zone = keptZone(r.zone);
  s.zonesByAxis = Array.isArray(r.zonesByAxis) ? [...new Set(r.zonesByAxis.map(keptZone).filter(Boolean))] : [];
  const axes = Array.isArray(r.hiddenZones) ? [...new Set(r.hiddenZones.map(keptZone).filter((a) => a && !s.zonesByAxis.includes(a)))] : [];
  s.hiddenZones = hiddenAfter(s.picked, axes);
  if (s.hiddenZones.includes(s.zone)) s.zone = '';
  // a link or a stored state that names its zone by `zone` alone, without faces that fix it
  if (s.zone && !s.zonesByAxis.length && !zonesOfFaces(s.picked.map((f) => f.split(',').map(Number) as Vec3)).has(s.zone)) s.zonesByAxis = [s.zone];
  s.atFace = typeof r.atFace === 'string' && s.measured.includes(r.atFace) ? r.atFace : '';
  return s;
}

/** Full accuracy (cut to 10⁻⁴°), so that a link does not move the poles. */
const exact = (x: number) => String(Number(x.toFixed(4)));

/** Link address of a state: the mode, the group and what differs from the start state. */
export function hashOf(s: AppState): string {
  const q = new URLSearchParams({ m: s.mode, g: s.group });
  // only the modes with a crystal show a form or an example and what is measured on it; the other fields travel in all
  const example = s.mode !== 'group' ? exampleById(s.example) : undefined;
  if (example) {
    q.set('ex', example.id);
    if (s.factors.length) q.set('dist', s.factors.map(exact).join(','));
  } else if (s.mode !== 'group') q.set('f', s.form);
  if (s.mode !== 'group') {
    if (s.tool !== DEFAULT_STATE.tool) q.set('tool', s.tool);
    if (s.picked.length) q.set('sel', s.picked.join(';'));
    if (s.zone) q.set('zone', s.zone);
    if (s.zonesByAxis.length) q.set('zones', s.zonesByAxis.join(';'));
    if (s.hiddenZones.length) q.set('nozones', s.hiddenZones.join(';'));
    if (s.measured.length) q.set('faces', s.measured.join(';'));
    if (s.atFace) q.set('at', s.atFace);
  }
  if (s.projection) q.set('proj', s.projection);
  if (Math.abs(s.theta - DEFAULT_STATE.theta) > 1e-6) {
    const rho = exact(rhoOf(s.theta));
    q.set('rho', s.theta > 90 && rho === '0' ? '-0' : rho);
  }
  if (Math.abs(s.az - DEFAULT_STATE.az) > 1e-6) q.set('az', exact(s.az));
  for (const k of BOOLEANS) if (s[k] !== DEFAULT_STATE[k]) q.set(BOOLEAN_KEYS[k], s[k] ? '1' : '0');
  if (s.distort) q.set('distort', s.distort);
  if (s.factor !== 1) q.set('factor', exact(s.factor));
  // the lattice of the example, else that of the crystal system of the group, under the names of the parameters; with
  // all parameters free the free lattice takes their place
  const free = s.distort === 'free';
  const lattice = free ? { ...latticeDefaults(s.group), ...s.freeLattice }
    : latticeParams(s.group, example ? { ...example.lattice, ...s.exampleLattice } : s.lattices[pointGroup(s.group).system]);
  const start = example ? latticeParams(s.group, example.lattice) : latticeDefaults(s.group);
  // a free lattice may be a symmetric one (e.g. rhombohedral): more digits, so that the link keeps the symmetry
  for (const k of free ? LATTICE_PARAMS : freeParams(s.group)) if (Math.abs(lattice[k] - start[k]) > 1e-6) q.set(k, free ? String(Number(lattice[k].toFixed(9))) : exact(lattice[k]));
  if (s.size !== DEFAULT_STATE.size) q.set('size', exact(s.size));
  if (s.distance !== DEFAULT_STATE.distance) q.set('aux', exact(s.distance));
  if (s.wulffRot !== DEFAULT_STATE.wulffRot) q.set('rot', exact(s.wulffRot));
  if (s.mark) q.set('mark', s.mark);
  // positions counted from 1, as in the Hermann-Mauguin symbol
  if (s.hidden.length) q.set('hide', s.hidden.map((k) => k + 1).join(','));
  if (s.view) q.set('view', String(s.view));
  if (s.unit) q.set('unit', String(s.unit));
  // slashes, commas and semicolons stay readable
  return '#' + q.toString().replace(/%2F/g, '/').replace(/%2C/g, ',').replace(/%3B/g, ';');
}

/** The state of a link address, or null if the address names none. */
export function stateOfHash(hash: string): AppState | null {
  const q = new URLSearchParams(hash.replace(/^#/, ''));
  const mode = q.get('m');
  if (mode !== 'group' && mode !== 'forms' && mode !== 'zones') return null;
  const number = (key: string) => {
    const v = q.get(key);
    return v === null || v.trim() === '' ? undefined : Number(v);
  };
  const raw: Record<string, unknown> = { mode, group: q.get('g'), form: q.get('f'), az: number('az'), wulffRot: number('rot') };
  raw.view = number('view');
  raw.unit = number('unit');
  raw.tool = q.get('tool');
  raw.picked = q.get('sel')?.split(';');
  raw.zone = q.get('zone');
  raw.zonesByAxis = q.get('zones')?.split(';');
  raw.hiddenZones = q.get('nozones')?.split(';');
  raw.measured = q.get('faces')?.split(';');
  raw.atFace = q.get('at');
  raw.mark = q.get('mark');
  raw.projection = q.get('proj');
  raw.size = number('size');
  raw.distance = number('aux');
  // an example brings its point group
  const example = exampleById(q.get('ex'));
  const group = q.get('g') ?? example?.group;
  raw.group = group;
  const system = pointGroup(isGroupId(group) ? group : DEFAULT_STATE.group).system;
  const lattice = Object.fromEntries(LATTICE_PARAMS.map((k) => [k, number(k)]));
  if (example) {
    raw.example = example.id;
    raw.exampleLattice = lattice;
    raw.factors = q.get('dist')?.split(',').map(Number);
  } else if (q.get('distort') === 'free') raw.freeLattice = lattice;
  else raw.lattices = { [system]: lattice };
  raw.distort = q.get('distort');
  raw.factor = number('factor');
  raw.hidden = (q.get('hide') ?? '').split(',').map((v) => Number(v) - 1);
  const rho = number('rho');
  if (rho !== undefined && Math.abs(rho) <= 90) raw.theta = thetaOf(rho);
  for (const k of BOOLEANS) {
    const v = q.get(BOOLEAN_KEYS[k]);
    if (v === '0' || v === '1') raw[k] = v === '1';
  }
  return checkState(raw);
}

/**
 * The state after following a link address: its own, with what only the storage holds. “#learn=1” and “#unit=5” alone
 * name the start page of “Learn” or a unit, and no state. Null if the address names none of the three.
 */
export function followLink(before: AppState, hash: string): AppState | null {
  const s = stateOfHash(hash);
  if (s) return { ...s, lastUnit: before.lastUnit };
  const q = new URLSearchParams(hash.replace(/^#/, ''));
  const unit = Number(q.get('unit'));
  if (Number.isInteger(unit) && unit >= 1 && unit <= UNITS.length) return { ...before, learn: false, unit };
  return q.get('learn') === '1' ? { ...before, learn: true, unit: 0 } : null;
}

export const STORAGE_KEY = 'stereographic-projection-state';
