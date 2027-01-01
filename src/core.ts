// The point groups from the calculation core symcrys (npm package, Rust with WebAssembly). The app calculates nothing
// that symcrys can: here is only what it makes of it, namely the assignment of its ids (link key `g`) to class and
// setting, the turn into the frame of the app and the names of the symmetry elements for the drawing.
//
// Frame: with hexagonal axes symcrys puts a ∥ x, the app b ∥ y, so that a points to the lower left in the stereogram as
// in the International Tables, Vol. A. The turn between the two follows from the two lattice bases. In all other
// systems the frames are the same.

import { CartesianGroup, CartesianOp, CellAngles, CellParameters, CrystalClass, CrystalFormType, CrystalSystem, Eigensymmetry, Hkl, LatticeBasis, SymcrysError, Uvw } from 'symcrys';
import { cross, det, dot, mulMat, mulVec, normalize, scale, sub, transpose } from './vectors.ts';

import type { Setting } from 'symcrys';
import type { Mat3, Vec3 } from './vectors.ts';

export const SYSTEMS = ['triclinic', 'monoclinic', 'orthorhombic', 'tetragonal', 'trigonal', 'hexagonal', 'cubic'] as const;
export type System = (typeof SYSTEMS)[number];

/**
 * The 32 point groups with the settings that ITA lists separately, in the order of the group picker. `2b`, `mc` …:
 * monoclinic with unique axis b or c; otherwise the symbol of the setting.
 */
export const GROUP_IDS = [
  '1', '-1',
  '2b', '2c', 'mb', 'mc', '2/mb', '2/mc',
  '222', 'mm2', 'mmm',
  '4', '-4', '4/m', '422', '4mm', '-42m', '-4m2', '4/mmm',
  '3', '-3', '321', '312', '3m1', '31m', '-3m1', '-31m',
  '6', '-6', '6/m', '622', '6mm', '-6m2', '-62m', '6/mmm',
  '23', 'm-3', '432', '-43m', 'm-3m',
] as const;
export type GroupId = (typeof GROUP_IDS)[number];
export const isGroupId = (s: unknown): s is GroupId => (GROUP_IDS as readonly unknown[]).includes(s);

/** Basis vectors a and b of the app with hexagonal axes (Cartesian, unit length). */
export const HEX_A: Vec3 = [Math.sqrt(3) / 2, -0.5, 0];
export const HEX_B: Vec3 = [0, 1, 0];

type Entry = { cls: CrystalClass, setting: Setting<CrystalClass> };
const entries = new Map<GroupId, Entry>();
function entry(id: GroupId): Entry {
  let e = entries.get(id);
  if (!e) {
    const mono = /^(2|m|2\/m)([bc])$/.exec(id);
    const cls = CrystalClass.of(mono ? mono[1] : id);
    const setting = mono ? cls.settingWith({ uniqueAxis: mono[2] === 'b' ? 'B' : 'C' }) : cls.settingWith({ symbol: id });
    e = { cls, setting };
    entries.set(id, e);
  }
  return e;
}

const asMatrix = (m: readonly (readonly number[])[]) => m.map((r) => [...r]) as Mat3;

let hexTurn: Mat3 | undefined;
/** Turn from the frame of symcrys to that of the app with hexagonal axes: R = B_app · B_symcrys⁻¹ (bases as columns). */
function turnHexagonal(): Mat3 {
  if (!hexTurn) {
    const k = asMatrix(CrystalClass.of('6').standardSetting().latticeBasis().basis());
    const app: Mat3 = [[HEX_A[0], HEX_B[0], 0], [HEX_A[1], HEX_B[1], 0], [0, 0, 1]];
    const d = k[0][0] * k[1][1] - k[0][1] * k[1][0]; // inverse of k: 2×2 block and z
    hexTurn = mulMat(app, [[k[1][1] / d, -k[0][1] / d, 0], [-k[1][0] / d, k[0][0] / d, 0], [0, 0, 1]]);
  }
  return hexTurn;
}
const turnOf = (cls: CrystalClass): Mat3 | null => (CrystalSystem.crystalFamily(cls.crystalSystem()) === 'Hexagonal' ? turnHexagonal() : null);
const turnedMatrix = (r: Mat3 | null, m: Mat3) => (r ? mulMat(mulMat(r, m), transpose(r)) : m);
const turnedVector = (r: Mat3 | null, v: Vec3) => (r ? mulVec(r, v) : v);

/** Sign convention of the app for axes and mirror normals: z > 0, else y > 0, else x > 0. */
export function canonicalDir(d: Vec3): Vec3 {
  const t = 1e-7;
  if (d[2] < -t) return scale(d, -1);
  if (Math.abs(d[2]) <= t && (d[1] < -t || (Math.abs(d[1]) <= t && d[0] < 0))) return scale(d, -1);
  return d;
}

/** Symbol of an axis in the drawing: 6 and 4 before -4, -6, -3, these before 3 and 2. */
export type AxisSymbol = '2' | '3' | '4' | '6' | '-3' | '-4' | '-6';
/** Rotation or rotoinversion axis; `position` of the Hermann-Mauguin symbol (viewing direction). */
export type Axis = { dir: Vec3, symbol: AxisSymbol, centre: boolean, position: number };
export type Mirror = { normal: Vec3, position: number };
/** One position of the full symbol: a class of equivalent viewing directions (ITA Vol. A, 2016, Table 2.1.3.1). */
export type ViewingDirection = { position: number, label: string, symbol: string | null, dirs: Vec3[], indices: number[][], axes: Axis[], mirrors: Mirror[] };

/**
 * Names of the viewing directions per position. The third one with hexagonal axes is written ⟨210⟩ here, as in the
 * app before; ITA Vol. A, 2016, Table 2.1.3.1 writes the same three lines as ⟨1̄10⟩.
 */
const DIRECTION_LABELS: Record<System, string[]> = {
  triclinic: [],
  monoclinic: ['[100]', '[010]', '[001]'],
  orthorhombic: ['[100]', '[010]', '[001]'],
  tetragonal: ['[001]', '⟨100⟩', '⟨110⟩'],
  trigonal: ['[001]', '⟨100⟩', '⟨210⟩'],
  hexagonal: ['[001]', '⟨100⟩', '⟨210⟩'],
  cubic: ['⟨100⟩', '⟨111⟩', '⟨110⟩'],
};

export type PointGroup = {
  id: GroupId;
  /** short Hermann-Mauguin symbol of the class, e.g. '32' for the settings 321 and 312 */
  symbol: string;
  system: System;
  hexagonalAxes: boolean;
  full: string;
  schoenflies: string;
  laue: string;
  order: number;
  centrosymmetric: boolean;
  enantiomorphic: boolean;
  polar: boolean;
  /** Cartesian matrices in the frame of the app, in the order of symcrys (as ITA) */
  operations: Mat3[];
  axes: Axis[];
  mirrors: Mirror[];
  directions: ViewingDirection[];
};

const groups = new Map<GroupId, PointGroup>();

const axisSymbol = (rotation: number, rotoinversion: number | undefined): AxisSymbol | null => {
  if (rotation === 6 || rotation === 4) return String(rotation) as AxisSymbol;
  if (rotoinversion) return `-${rotoinversion}` as AxisSymbol;
  return rotation > 1 ? String(rotation) as AxisSymbol : null;
};

/** Everything about one point group, read from symcrys once. */
export function pointGroup(id: GroupId): PointGroup {
  let g = groups.get(id);
  if (g) return g;
  const { cls, setting } = entry(id);
  const system = String(cls.crystalSystem()).toLowerCase() as System;
  const turn = turnOf(cls);
  const centrosymmetric = cls.isCentrosymmetric();
  const basis = setting.latticeBasis();
  const directions: ViewingDirection[] = setting.symbolPositions().map((p, position) => {
    const axes: Axis[] = [];
    const mirrors: Mirror[] = [];
    const dirs = p.directions.map((d) => turnedVector(turn, normalize([...basis.direction(d.direction())] as Vec3)));
    p.directions.forEach((d, i) => {
      const symbol = axisSymbol(d.rotation() ?? 1, d.rotoinversion());
      if (symbol) axes.push({ dir: canonicalDir(dirs[i]), symbol, centre: centrosymmetric && !symbol.startsWith('-'), position });
      if (d.hasMirror()) mirrors.push({ normal: canonicalDir(dirs[i]), position });
    });
    const indices = p.directions.map((d) => {
      const u = d.direction();
      if (!(u instanceof Uvw)) throw new TypeError(`viewing direction of ${id} without [uvw]`);
      return [...u.indices];
    });
    return { position, label: DIRECTION_LABELS[system][position], symbol: p.symbol ?? null, dirs, indices, axes, mirrors };
  });
  const operations = setting.cartesianOperations().map((o) => turnedMatrix(turn, asMatrix(o.matrix())));
  g = {
    id, symbol: cls.symbol(), system, hexagonalAxes: turn !== null, full: setting.fullSymbol(),
    schoenflies: cls.schoenfliesSymbol(), laue: cls.laueClass().symbol(), order: operations.length,
    centrosymmetric, enantiomorphic: cls.isEnantiomorphic(), polar: cls.isPolar(),
    operations,
    axes: directions.flatMap((d) => d.axes), mirrors: directions.flatMap((d) => d.mirrors), directions,
  };
  groups.set(id, g);
  return g;
}

/** An operation along a direction: '2', '3', '4', '6', 'm', '-3', '-4' or '-6'; for n = 3, 4 and 6 with its sense. */
export type DirectionOp = { symbol: string, sense: '' | '+' | '-' };
/** One viewing direction [uvw] with the operations whose axis or mirror normal lies along it. */
export type SymmetryDirection = { key: string, uvw: number[], dir: Vec3, position: number, ops: DirectionOp[] };

const directionLists = new Map<GroupId, SymmetryDirection[]>();

/** Rotations before the others, each by the angle of its rotation: 4+, 2, 4-. */
const opOrder = (o: DirectionOp) => {
  const turn = 360 / Math.abs(o.symbol === 'm' ? 2 : Number(o.symbol));
  return (o.symbol === 'm' || o.symbol.startsWith('-') ? 360 : 0) + (o.sense === '-' ? 360 - turn : turn);
};

/**
 * The operations of a group, but identity and inversion, under the viewing directions along which they lie, in the
 * order of the positions of the symbol. Directions without an operation are left out.
 */
export function symmetryDirections(id: GroupId): SymmetryDirection[] {
  let list = directionLists.get(id);
  if (list) return list;
  const described = entry(id).setting.describeOperations();
  list = pointGroup(id).directions.flatMap((d) => d.indices.map((uvw, i) => {
    const ops = described.flatMap((o): DirectionOp[] => {
      const axis = o.axis?.indices;
      // the axis of the description may be the opposite one, about which the sense is the opposite too
      const along = axis && [1, -1].find((s) => axis.every((x, k) => x === s * uvw[k]));
      if (!along) return [];
      const symbol = String(o.kind) === 'Reflection' ? 'm' : `${String(o.kind) === 'Rotoinversion' ? '-' : ''}${o.n}`;
      return [{ symbol, sense: o.sense === undefined ? '' : (String(o.sense) === 'Plus') === (along > 0) ? '+' : '-' }];
    });
    return { key: uvw.join(','), uvw, dir: d.dirs[i], position: d.position, ops: ops.sort((a, b) => opOrder(a) - opOrder(b)) };
  })).filter((d) => d.ops.length);
  directionLists.set(id, list);
  return list;
}

const cartesianGroups = new Map<GroupId, CartesianGroup>();
function cartesianGroup(id: GroupId): CartesianGroup {
  let g = cartesianGroups.get(id);
  if (!g) {
    g = new CartesianGroup(pointGroup(id).operations.map((m) => new CartesianOp(m)));
    cartesianGroups.set(id, g);
  }
  return g;
}

/**
 * Tolerance for “lies on the element”: distance of the unit vector from the element. It covers the rounding of the link
 * address.
 */
export const ON_ELEMENT = 5e-5;

/** While dragging, a pole closer than this to an element is set onto it (angle in radians). */
export const SNAP = (3.5 * Math.PI) / 180;
/** Largest tolerance while dragging: the general position stays reachable also where the elements lie dense (m-3m). */
export const MAX_SNAP = (6 * Math.PI) / 180;

/** The direction, set onto an axis or mirror plane nearer than the tolerance (radians; symcrys chooses between several). */
export function snapPole(id: GroupId, p: Vec3, tolerance = SNAP): Vec3 {
  return [...cartesianGroup(id).siteSymmetry(p, { tolerance }).site] as Vec3;
}

/**
 * Position of a pole: the direction placed onto the elements of its site symmetry, the number of operations that keep
 * it, and the Wyckoff position (letter, multiplicity, oriented site symmetry symbol).
 */
export function sitePosition(id: GroupId, p: Vec3): { p: Vec3, stabiliser: number, letter: string, multiplicity: number, symbol: string } {
  const site = cartesianGroup(id).siteSymmetry(p, { tolerance: ON_ELEMENT });
  const placed = [...site.site] as Vec3;
  const { cls, setting } = entry(id);
  const turn = turnOf(cls);
  const own = turn ? mulVec(transpose(turn), placed) : placed;
  const w = setting.cartesianWyckoffPosition(own, { tolerance: ON_ELEMENT });
  return { p: placed, stabiliser: site.operations.length, letter: w.letter(), multiplicity: w.multiplicity(), symbol: w.siteSymmetrySymbol() };
}

/** Different images of a pole: one entry per place, with the operations that lead there. */
export type Pole = { p: Vec3, operations: number[], proper: boolean, mixed: boolean };

export function poleOrbit(id: GroupId, p: Vec3): Pole[] {
  const { operations } = pointGroup(id);
  return cartesianGroup(id).orbit(p, { tolerance: 1e-6 }).map((e) => {
    const signs = e.operations.map((k) => det(operations[k]) > 0);
    return { p: [...e.image] as Vec3, operations: [...e.operations], proper: signs[0], mixed: signs.some((v) => v !== signs[0]) };
  });
}

// ------------------------------------------------------------------ crystal forms

/**
 * Lattice parameters of a crystal (a = 1): b/a, c/a and the angles in degrees. Which of them a crystal system leaves
 * free: the metric of its conventional cell (ITA Vol. A, 2016, Table 3.1.2.2); trigonal with hexagonal axes.
 */
export const LATTICE_PARAMS = ['ba', 'ca', 'alpha', 'beta', 'gamma'] as const;
export type LatticeParam = (typeof LATTICE_PARAMS)[number];
export type LatticeParams = Record<LatticeParam, number>;

/** The lattices that the forms start with: those of the app before. Monoclinic with unique axis b; see latticeDefaults. */
const DEFAULTS: Record<System, LatticeParams> = {
  triclinic: { ba: 1.15, ca: 0.9, alpha: 82, beta: 104, gamma: 96 },
  monoclinic: { ba: 1.2, ca: 0.85, alpha: 90, beta: 105, gamma: 90 },
  orthorhombic: { ba: 1.25, ca: 0.8, alpha: 90, beta: 90, gamma: 90 },
  tetragonal: { ba: 1, ca: 1.3, alpha: 90, beta: 90, gamma: 90 },
  trigonal: { ba: 1, ca: 1.1, alpha: 90, beta: 90, gamma: 120 },
  hexagonal: { ba: 1, ca: 1.1, alpha: 90, beta: 90, gamma: 120 },
  cubic: { ba: 1, ca: 1, alpha: 90, beta: 90, gamma: 90 },
};
const FREE: Record<System, readonly LatticeParam[]> = {
  triclinic: LATTICE_PARAMS, monoclinic: ['ba', 'ca', 'beta'], orthorhombic: ['ba', 'ca'],
  tetragonal: ['ca'], trigonal: ['ca'], hexagonal: ['ca'], cubic: [],
};
/** Ranges of the free parameters: those of the app before without distortion. */
export const LATTICE_RANGE: Record<LatticeParam, readonly [number, number]> = {
  ba: [0.4, 3], ca: [0.25, 3], alpha: [60, 150], beta: [60, 150], gamma: [60, 150],
};

/** Ranges with all parameters free to distort the crystal: those of the app before, wide enough for every stretching. */
export const FREE_RANGE: Record<LatticeParam, readonly [number, number]> = {
  ba: [0.4, 3], ca: [0.125, 6], alpha: [50, 150], beta: [50, 150], gamma: [50, 150],
};

/**
 * The values that the slider of b/a or c/a steps through, each shown with two decimals: from 1 in steps of one per cent,
 * at least 0.01, so that the steps are nearly logarithmic and every one changes the shown value.
 */
export function ratioSteps(k: 'ba' | 'ca', range = LATTICE_RANGE): number[] {
  const [min, max] = range[k], two = (v: number) => Math.round(v * 100) / 100;
  const steps = [1];
  for (let v = 1; v < max;) steps.push((v = Math.min(max, two(Math.max(v + 0.01, v * 1.01)))));
  for (let v = 1; v > min;) steps.unshift((v = Math.max(min, two(Math.min(v - 0.01, v / 1.01)))));
  return steps;
}

/** Monoclinic with unique axis c: the oblique angle is γ. */
const uniqueC = (id: GroupId) => pointGroup(id).system === 'monoclinic' && id.endsWith('c');

export function freeParams(id: GroupId): readonly LatticeParam[] {
  return uniqueC(id) ? ['ba', 'ca', 'gamma'] : FREE[pointGroup(id).system];
}

export function latticeDefaults(id: GroupId): LatticeParams {
  const d = DEFAULTS[pointGroup(id).system];
  return uniqueC(id) ? { ...d, beta: d.gamma, gamma: d.beta } : { ...d };
}

/** Smallest V/(abc) of a cell that is drawn: flatter cells are left out. */
const MIN_VOLUME = 0.1;

/** Do the three angles give a cell that is not nearly flat? */
export function isCell({ alpha, beta, gamma }: LatticeParams): boolean {
  if (!new CellAngles({ alpha, beta, gamma }).isCell()) return false;
  // with edges of length 1 the volume is V/(abc)
  return new CellParameters({ a: 1, b: 1, c: 1, alpha, beta, gamma }).latticeBasis().volume() >= MIN_VOLUME;
}

/**
 * The parameters of the lattice of a group: the free ones from `own` where they are in their range, the others fixed by
 * the crystal system. Angles that give no cell are left at their start values.
 */
export function latticeParams(id: GroupId, own: Partial<LatticeParams> = {}): LatticeParams {
  const p = latticeDefaults(id);
  for (const k of freeParams(id)) {
    const v = own[k], [min, max] = LATTICE_RANGE[k];
    if (typeof v === 'number' && v >= min && v <= max) p[k] = v;
  }
  if (isCell(p)) return p;
  const d = latticeDefaults(id);
  return { ...p, alpha: d.alpha, beta: d.beta, gamma: d.gamma };
}

/**
 * The value of an angle nearest to the wanted one that still gives a cell: the wanted one itself, else the first on the
 * way back to the value now (in steps of one degree). The valid values of one angle form an interval.
 */
export function nearestCell(now: LatticeParams, key: LatticeParam, wanted: number): number {
  const old = now[key], back = Math.sign(old - wanted);
  let v = wanted;
  while (Math.abs(v - old) > 1e-9 && !isCell({ ...now, [key]: v })) v = back * (old - v) <= 1 ? old : v + back;
  return v;
}

export type Lattice = {
  /** basis vectors a, b, c and reciprocal basis, Cartesian in the frame of the app: c towards the viewer, b to the right */
  basis: [Vec3, Vec3, Vec3],
  reciprocal: [Vec3, Vec3, Vec3],
};

const lattices = new Map<string, Lattice>();
/** The lattice with these parameters (see latticeParams); without them the one that a group starts with. */
export function latticeOf(id: GroupId, params: LatticeParams = latticeDefaults(id)): Lattice {
  const { ba, ca, alpha, beta, gamma } = params;
  const key = `${ba} ${ca} ${alpha} ${beta} ${gamma}`;
  let l = lattices.get(key);
  if (!l) {
    const cell = new CellParameters({ a: 1, b: ba, c: ca, alpha, beta, gamma }).latticeBasis();
    const column = (m: readonly (readonly number[])[], k: number) => [m[0][k], m[1][k], m[2][k]] as Vec3;
    const columns = (m: readonly (readonly number[])[]) => [0, 1, 2].map((k) => column(m, k)) as [Vec3, Vec3, Vec3];
    const basis = columns(cell.basis());
    // view along c with b to the right: this is also the turn of the hexagonal axes into the frame of the app
    const z = normalize(basis[2]);
    const y = normalize(sub(basis[1], scale(z, dot(basis[1], z))));
    const x = cross(y, z);
    const turned = (v: Vec3): Vec3 => [dot(x, v), dot(y, v), dot(z, v)];
    l = { basis: basis.map(turned) as Lattice['basis'], reciprocal: columns(cell.reciprocal()).map(turned) as Lattice['basis'] };
    // dragging a slider makes many of them
    if (lattices.size > 200) lattices.clear();
    lattices.set(key, l);
  }
  return l;
}

/** The zone axis [uvw] of two faces; undefined for parallel faces, which lie in many zones. */
export function zoneAxisOf(h1: Vec3, h2: Vec3): Vec3 | undefined {
  const axis = new Hkl(...h1).zoneAxis(new Hkl(...h2));
  return axis && ([...axis.indices] as unknown as Vec3);
}

/** [uvw] without a common factor of its indices. */
export function reducedDirection(uvw: Vec3): Vec3 {
  return [...new Uvw(...uvw).reduced().indices] as unknown as Vec3;
}

/** The directions equivalent to [uvw] in the point group. */
export function directionOrbit(id: GroupId, uvw: Vec3): Vec3[] {
  return entry(id).setting.orbit(new Uvw(...uvw)).map((o) => [...o.image.indices] as unknown as Vec3);
}

/** Angle between the normals of two faces in degrees, in a lattice with these parameters. */
export function faceAngle({ ba, ca, alpha, beta, gamma }: LatticeParams, h1: Vec3, h2: Vec3): number {
  return new CellParameters({ a: 1, b: ba, c: ca, alpha, beta, gamma }).latticeBasis().angleBetweenFaces(new Hkl(...h1), new Hkl(...h2));
}

/** Normal of the face (hkl), not normalised: its length is the inverse of the lattice plane spacing. */
export function faceNormalOf(id: GroupId, [h, k, l]: Vec3, lattice: Lattice = latticeOf(id)): Vec3 {
  const [a, b, c] = lattice.reciprocal;
  return [0, 1, 2].map((i) => h * a[i] + k * b[i] + l * c[i]) as Vec3;
}

export type CrystalFormKind = {
  /** indices of one face, e.g. '1,0,1': the id of the form within its group (link key `f`) */
  face: string;
  hkl: Vec3;
  /** type as symcrys names it, e.g. 'TetragonalScalenohedron' */
  type: CrystalFormType;
  /** name of the type in ITA Vol. A, 2016 */
  name: string;
  /** the indices with the free letters, e.g. 'h,0,l' or, on hexagonal axes, 'h,0,-h,l' */
  pattern: string;
  /** a sphenoid whose faces a mirror plane maps onto each other */
  dome: boolean;
  faces: number;
  faceSymmetry: string;
  eigensymmetry: string;
  letter: string;
  general: boolean;
};

/** Values tried for the free indices, small ones first. */
const INDEX_VALUES: Vec3[] = [[1, 1, 1], [2, 1, 1], [1, 1, 2], [2, 2, 1], [3, 2, 1], [1, 2, 1], [1, 2, 3], [3, 1, 2]];

/** The faces of the form of (hkl): indices of every face. */
export function faceOrbit(id: GroupId, hkl: Vec3): Vec3[] {
  return entry(id).setting.orbit(new Hkl(...hkl)).map((o) => [...o.image.indices] as unknown as Vec3);
}

const formKinds = new Map<GroupId, CrystalFormKind[]>();
/** The crystal forms of a point group (ITA Vol. A, 2016, Table 3.2.3.2), the general one first. */
export function crystalForms(id: GroupId): CrystalFormKind[] {
  let list = formKinds.get(id);
  if (!list) {
    const { setting } = entry(id);
    const operations = setting.operations();
    const basic = setting.crystalForms().filter((f) => f.isBasic());
    list = basic.map((f, i) => {
      const type = f.formType();
      // a face with these indices that is not a limiting case of the form
      const hkl = INDEX_VALUES.map((v) => [...f.millerIndices().substitute(new Hkl(...v)).indices] as unknown as Vec3)
        .find((face) => {
          const g = setting.crystalForm(new Hkl(...face));
          return g.formType() === type && g.letter() === f.letter() && g.isBasic();
        });
      if (!hkl) throw new Error(`no face for the form ${type} of ${id}`);
      const dome = type === 'Sphenoid' && setting.orbit(new Hkl(...hkl)).some((o) => o.operations.some((k) => det(asMatrix(operations[k].linearPart())) < 0));
      return {
        face: hkl.join(','), hkl, type, name: dome ? 'dome' : CrystalFormType.format(type), dome,
        pattern: f.millerIndices().toString(), faces: f.multiplicity(), faceSymmetry: f.faceSymmetrySymbol(),
        eigensymmetry: Eigensymmetry.format(CrystalFormType.eigensymmetry(type)), letter: f.letter(), general: i === 0,
      };
    });
    formKinds.set(id, list);
  }
  return list;
}

/** Name of the form that a face makes, also for a limiting form. */
export function formOfFace(id: GroupId, hkl: Vec3): { type: CrystalFormType, dome: boolean, name: string, eigensymmetry: string } {
  const { setting } = entry(id);
  const type = setting.crystalForm(new Hkl(...hkl)).formType();
  const operations = setting.operations();
  const dome = type === 'Sphenoid' && setting.orbit(new Hkl(...hkl)).some((o) => o.operations.some((k) => det(asMatrix(operations[k].linearPart())) < 0));
  return { type, dome, name: dome ? 'dome' : CrystalFormType.format(type), eigensymmetry: Eigensymmetry.format(CrystalFormType.eigensymmetry(type)) };
}

/**
 * The row of crystalForms for a pole placed in its position (see sitePosition). One Wyckoff position may hold two
 * forms, as {hhl} with |h| < |l| and |h| > |l| in m-3m; the type of the face at the pole tells them apart. A limiting
 * form between them, as {110} in -43m, belongs to the row on its side of |h| = |l|.
 */
export function formAt(id: GroupId, p: Vec3): CrystalFormKind {
  const { letter } = sitePosition(id, p);
  // indices of the face with this normal, fine enough to stand for an irrational one; equal ones stay equal
  const hkl = latticeOf(id).basis.map((a) => Math.round(dot(a, p) * 1e6)) as Vec3;
  const { type, dome } = formOfFace(id, hkl);
  const rows = crystalForms(id).filter((k) => k.letter === letter);
  return rows.find((k) => k.type === type && k.dome === dome) ?? rows.find((k) => longPair(k.hkl) === longPair(hkl)) ?? rows[0];
}

/** Whether two indices of equal size are larger than the third, as |h| > |l| in {hhl}. */
function longPair(hkl: Vec3) {
  const [a, b, c] = hkl.map(Math.abs).sort((x, y) => x - y);
  return a < b && b === c;
}

// ------------------------------------------------------------------ settings of a point group
/** The settings of a point group, named by its symbol, the standard one first: one entry for most groups. */
export const settingsOf = (symbol: string): GroupId[] => GROUP_IDS.filter((id) => pointGroup(id).symbol === symbol);
/** The point groups of a crystal system, by their symbols, in the order of the picker. */
export const groupSymbols = (system: System): string[] => [...new Set(GROUP_IDS.map(pointGroup).filter((g) => g.system === system).map((g) => g.symbol))];

/** The same form in another setting of its group: the same type with the same Wyckoff letter, else the general form. */
export function formInSetting(from: GroupId, face: string, to: GroupId): string {
  const forms = crystalForms(to);
  const old = crystalForms(from).find((f) => f.face === face);
  return (forms.find((f) => f.type === old?.type && f.dome === old.dome && f.letter === old.letter) ?? forms[0]).face;
}

// ------------------------------------------------------------------ distortion
/** A direction along which the crystals of a system can be stretched: a lattice direction [uvw] of its family. */
export type StretchDirection = { id: string, uvw: Vec3, family: string };

/**
 * The viewing directions of a system along which a stretching lowers the symmetry: for one of each family. Along c
 * (tetragonal, trigonal, hexagonal) and along the axes of an orthorhombic or monoclinic cell it would only change
 * parameters that the system leaves free. Cubic ⟨100⟩ as [001], so that the fourfold axis that stays lies along c.
 */
const STRETCH: Partial<Record<System, readonly StretchDirection[]>> = {
  tetragonal: [{ id: '100', uvw: [1, 0, 0], family: '⟨100⟩' }, { id: '110', uvw: [1, 1, 0], family: '⟨110⟩' }],
  trigonal: [{ id: '100', uvw: [1, 0, 0], family: '⟨100⟩' }, { id: '210', uvw: [2, 1, 0], family: '⟨210⟩' }],
  hexagonal: [{ id: '100', uvw: [1, 0, 0], family: '⟨100⟩' }, { id: '210', uvw: [2, 1, 0], family: '⟨210⟩' }],
  cubic: [{ id: '001', uvw: [0, 0, 1], family: '⟨100⟩' }, { id: '111', uvw: [1, 1, 1], family: '⟨111⟩' }, { id: '110', uvw: [1, 1, 0], family: '⟨110⟩' }],
};
export const stretchDirections = (id: GroupId): readonly StretchDirection[] => STRETCH[pointGroup(id).system] ?? [];

/** The parameters of the lattice stretched by the factor `s` along [uvw]: r → r + (s − 1)(r·n)n. */
export function stretchedParams(id: GroupId, params: LatticeParams, uvw: Vec3, s: number): LatticeParams {
  if (s === 1) return params;
  const { basis } = latticeOf(id, params);
  const n = normalize([0, 1, 2].map((i) => uvw[0] * basis[0][i] + uvw[1] * basis[1][i] + uvw[2] * basis[2][i]) as Vec3);
  const moved = basis.map((v) => [0, 1, 2].map((i) => v[i] + (s - 1) * dot(v, n) * n[i]));
  const p = new LatticeBasis([0, 1, 2].map((i) => moved.map((v) => v[i]))).parameters() as CellParameters;
  // without the rounding of the calculation, so that equal edges and right angles stay exact
  const exact = (x: number) => Math.round(x * 1e9) / 1e9;
  return { ba: exact(p.b / p.a), ca: exact(p.c / p.a), alpha: exact(p.alpha), beta: exact(p.beta), gamma: exact(p.gamma) };
}

/** Indices into the operations of the setting of those that the lattice still has. */
function keptOperations(id: GroupId, { ba, ca, alpha, beta, gamma }: LatticeParams): number[] {
  const basis = new CellParameters({ a: 1, b: ba, c: ca, alpha, beta, gamma }).latticeBasis();
  const operations = entry(id).setting.operations();
  // near a symmetric cell the operations within the tolerance need not form a group: then with a wider tolerance, so
  // that the answer is one
  for (let tolerance = 1e-6; ;) {
    try {
      return [...basis.operationsInBravaisGroup(operations, { tolerance })];
    } catch (e) {
      if (!(e instanceof SymcrysError && e.kind === 'NotClosed')) throw e;
      tolerance = (e.data as { deviation: number }).deviation * (1 + 1e-9);
    }
  }
}

/** The symmetry elements of Cartesian operations: for every axis its symbol, and the normals of the mirror planes. */
export function elementsOf(operations: readonly Mat3[]): { axes: { dir: Vec3, symbol: AxisSymbol, centre: boolean }[], mirrors: Vec3[] } {
  const same = (a: Vec3, b: Vec3) => Math.abs(dot(a, b)) > 1 - 1e-6;
  const found: { dir: Vec3, rotation: number, rotoinversion?: number }[] = [];
  const mirrors: Vec3[] = [];
  let centrosymmetric = false;
  for (const m of operations) {
    const d = new CartesianOp(m).describe({ tolerance: 1e-4 });
    if (d.kind === 'Inversion') centrosymmetric = true;
    if (!d.axis) continue;
    const dir = canonicalDir(normalize([...d.axis] as Vec3));
    if (d.kind === 'Reflection') { mirrors.push(dir); continue; }
    let axis = found.find((a) => same(a.dir, dir));
    if (!axis) found.push((axis = { dir, rotation: 1 }));
    if (d.kind === 'Rotation') axis.rotation = Math.max(axis.rotation, d.n);
    else axis.rotoinversion = Math.max(axis.rotoinversion ?? 0, d.n);
  }
  const axes = found.flatMap((a) => {
    const symbol = axisSymbol(a.rotation, a.rotoinversion);
    return symbol ? [{ dir: a.dir, symbol, centre: centrosymmetric && !symbol.startsWith('-') }] : [];
  });
  return { axes, mirrors };
}

export type Distorted = {
  /** the point group that the crystal keeps (its class, by symbol), and its operations in the frame of the drawing */
  symbol: string,
  operations: Mat3[],
  /** do all operations of the point group stay? */
  keeps: boolean,
  /** the faces of the form {hkl} as forms of the group kept, each with one of its faces; in the order of the orbit */
  split: (hkl: Vec3) => Vec3[][],
};

/** What is left of the point group of `id` in a crystal with this lattice. */
export function distorted(id: GroupId, params: LatticeParams): Distorted {
  const { setting } = entry(id);
  const kept = keptOperations(id, params);
  const keeps = kept.length === pointGroup(id).order;
  // W in the basis of the lattice, M = B W B⁻¹ in the frame of the drawing; the rows of B⁻¹ are the reciprocal basis
  const { basis, reciprocal } = latticeOf(id, params);
  const all = setting.operations();
  const b: Mat3 = [0, 1, 2].map((i) => basis.map((v) => v[i])) as Mat3;
  const inverse: Mat3 = reciprocal as unknown as Mat3;
  const operations = kept.map((k) => mulMat(mulMat(b, asMatrix(all[k].linearPart())), inverse));
  let symbol = pointGroup(id).symbol;
  if (!keeps) {
    const found = new CartesianGroup(operations.map((m) => new CartesianOp(m)), { tolerance: 1e-4 }).pointGroup();
    if (!found) throw new Error(`no point group for the distorted ${id}`);
    symbol = (found.key() as CrystalClass).symbol();
  }
  const set = new Set(kept);
  const split = (hkl: Vec3) => {
    const seen = new Set<string>(), forms: Vec3[][] = [];
    for (const face of faceOrbit(id, hkl)) {
      if (seen.has(face.join(','))) continue;
      const form = setting.orbit(new Hkl(...face)).filter((o) => o.operations.some((k) => set.has(k))).map((o) => [...o.image.indices] as unknown as Vec3);
      form.forEach((h) => seen.add(h.join(',')));
      forms.push(form);
    }
    return forms;
  };
  return { symbol, operations, keeps, split };
}
