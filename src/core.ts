// The point groups from the calculation core symcrys (npm package, Rust with WebAssembly). The app calculates nothing
// that symcrys can: here is only what it makes of it, namely the assignment of its ids (link key `g`) to class and
// setting, the turn into the frame of the app and the names of the symmetry elements for the drawing.
//
// Frame: with hexagonal axes symcrys puts a ∥ x, the app b ∥ y, so that a points to the lower left in the stereogram as
// in the International Tables, Vol. A. The turn between the two follows from the two lattice bases. In all other
// systems the frames are the same.

import { CartesianGroup, CartesianOp, CrystalClass, CrystalSystem, Uvw } from 'symcrys';
import { cross, det, dot, mulMat, mulVec, normalize, scale, transpose } from './vectors.ts';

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
 * Names of the viewing directions per position. The third hexagonal one is ⟨210⟩ instead of ⟨1̄10⟩ as in ITA Table
 * 2.1.3.1 (the script names the ITA notation).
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
  piezoelectric: boolean;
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
    piezoelectric: cls.allowsProperty('Piezoelectric'), operations,
    axes: directions.flatMap((d) => d.axes), mirrors: directions.flatMap((d) => d.mirrors), directions,
  };
  groups.set(id, g);
  return g;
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

/** The direction, set onto an axis or mirror plane nearer than SNAP (symcrys chooses between several). */
export function snapPole(id: GroupId, p: Vec3): Vec3 {
  return [...cartesianGroup(id).siteSymmetry(p, { tolerance: SNAP }).site] as Vec3;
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
  // Wyckoff position of the placed direction: coordinates in the lattice basis of the setting
  const b = asMatrix(setting.latticeBasis().basis());
  const w = setting.wyckoffPosition(solve(b, own), { tolerance: 1e-9 });
  return { p: placed, stabiliser: site.operations.length, letter: w.letter(), multiplicity: w.multiplicity(), symbol: w.siteSymmetrySymbol() };
}

/** x with B x = v (Cramer). */
function solve(B: Mat3, v: Vec3): Vec3 {
  const [a, b, c] = transpose(B);
  const d = det(B);
  return [dot(v, cross(b, c)) / d, dot(a, cross(v, c)) / d, dot(a, cross(b, v)) / d];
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
