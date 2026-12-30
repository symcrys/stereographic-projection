// State of the app and its two ways in from outside: the link address and the browser storage. Both pass through
// checkState, so that every field has a valid value.

import { crystalForms, isGroupId } from './core.ts';

import type { GroupId } from './core.ts';

export type AppState = {
  /** 'group': the point group with an object; 'forms': a crystal form of the group. */
  mode: 'group' | 'forms';
  group: GroupId;
  /** The form of the mode 'forms': indices of one of its faces, one of crystalForms(group). */
  form: string;
  /** Face poles of a form with their indices. */
  indices: boolean;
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
  /** 3D construction: sphere with its grid, equator with N and S, stereogram in the equator plane, projection rays. */
  sphere: boolean;
  globe: boolean;
  plane: boolean;
  rays: boolean;
  /** Viewing directions whose symmetry elements the 3D construction leaves out (positions 0…2). */
  hidden: number[];
  /** View of the 3D construction: 0 oblique or turned by hand, 1…3 along the viewing direction of that position. */
  view: number;
};

export const DEFAULT_STATE: Readonly<AppState> = Object.freeze({
  mode: 'group', group: 'mm2', form: '1,1,1', indices: true, theta: 59, az: 75.5, elements: true, object: true, poles: true, hands: false, dirColors: true,
  axes: false, wulff: false, wulffRot: 0, snap: true, sphere: true, globe: true, plane: true, rays: true, hidden: [], view: 0,
});

export const RHO_STEP = 0.5;

/** Pole distance ρ as in Borchardt-Ott: upper hemisphere 0…90°, lower one from the south pole with a minus sign. */
export const rhoOf = (theta: number) => (theta > 90 + 1e-9 ? theta - 180 : theta);
/** Inverse of rhoOf; −0 is the south pole. */
export const thetaOf = (rho: number) => (rho < 0 || Object.is(rho, -0) ? 180 + rho : rho);

const BOOLEANS = ['elements', 'object', 'poles', 'hands', 'dirColors', 'axes', 'wulff', 'snap', 'indices', 'sphere', 'globe', 'plane', 'rays'] as const;
type BooleanField = (typeof BOOLEANS)[number];
/** Link key of each switch. */
const BOOLEAN_KEYS: Record<BooleanField, string> = {
  elements: 'elements', object: 'object', poles: 'poles', hands: 'hands', dirColors: 'colors', axes: 'axes', wulff: 'wulff', snap: 'snap', indices: 'indices',
  sphere: 'sphere', globe: 'globe', plane: 'plane', rays: 'rays',
};

const inRange = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;

/** A valid state from anything: what is missing or invalid keeps its default. */
export function checkState(raw: unknown): AppState {
  const s: AppState = { ...DEFAULT_STATE };
  if (!raw || typeof raw !== 'object') return s;
  const r = raw as Record<string, unknown>;
  if (isGroupId(r.group)) s.group = r.group;
  if (r.mode === 'group' || r.mode === 'forms') s.mode = r.mode;
  // a form of the group; otherwise its general form, the first of the list
  const forms = crystalForms(s.group);
  s.form = (forms.find((f) => f.face === r.form) ?? forms[0]).face;
  if (inRange(r.theta, 0, 180)) s.theta = r.theta;
  if (inRange(r.az, 0, 360)) s.az = r.az % 360;
  if (inRange(r.wulffRot, 0, 180)) s.wulffRot = r.wulffRot;
  for (const k of BOOLEANS) if (typeof r[k] === 'boolean') s[k] = r[k];
  if (Array.isArray(r.hidden)) s.hidden = [0, 1, 2].filter((k) => (r.hidden as unknown[]).includes(k));
  if (r.view === 1 || r.view === 2 || r.view === 3) s.view = r.view;
  return s;
}

/** Full accuracy (cut to 10⁻⁴°), so that a link does not move the poles. */
const exact = (x: number) => String(Number(x.toFixed(4)));

/** Link address of a state: the mode, the group and what differs from the start state. */
export function hashOf(s: AppState): string {
  const q = new URLSearchParams({ m: s.mode, g: s.group });
  // only the mode 'forms' shows a form; the other fields travel in both modes
  if (s.mode === 'forms') q.set('f', s.form);
  if (Math.abs(s.theta - DEFAULT_STATE.theta) > 1e-6) {
    const rho = exact(rhoOf(s.theta));
    q.set('rho', s.theta > 90 && rho === '0' ? '-0' : rho);
  }
  if (Math.abs(s.az - DEFAULT_STATE.az) > 1e-6) q.set('az', exact(s.az));
  for (const k of BOOLEANS) if (s[k] !== DEFAULT_STATE[k]) q.set(BOOLEAN_KEYS[k], s[k] ? '1' : '0');
  if (s.wulffRot !== DEFAULT_STATE.wulffRot) q.set('rot', exact(s.wulffRot));
  // positions counted from 1, as in the Hermann-Mauguin symbol
  if (s.hidden.length) q.set('hide', s.hidden.map((k) => k + 1).join(','));
  if (s.view) q.set('view', String(s.view));
  // slashes and commas stay readable
  return '#' + q.toString().replace(/%2F/g, '/').replace(/%2C/g, ',');
}

/** The state of a link address, or null if the address names none. */
export function stateOfHash(hash: string): AppState | null {
  const q = new URLSearchParams(hash.replace(/^#/, ''));
  const mode = q.get('m');
  if (mode !== 'group' && mode !== 'forms') return null;
  const number = (key: string) => {
    const v = q.get(key);
    return v === null || v.trim() === '' ? undefined : Number(v);
  };
  const raw: Record<string, unknown> = { mode, group: q.get('g'), form: q.get('f'), az: number('az'), wulffRot: number('rot') };
  raw.view = number('view');
  raw.hidden = (q.get('hide') ?? '').split(',').map((v) => Number(v) - 1);
  const rho = number('rho');
  if (rho !== undefined && Math.abs(rho) <= 90) raw.theta = thetaOf(rho);
  for (const k of BOOLEANS) {
    const v = q.get(BOOLEAN_KEYS[k]);
    if (v === '0' || v === '1') raw[k] = v === '1';
  }
  return checkState(raw);
}

export const STORAGE_KEY = 'stereographic-projection-state';
