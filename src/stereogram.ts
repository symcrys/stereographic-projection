// The stereogram as SVG, following the International Tables, Vol. A: view along c, a points down, b to the right; with
// another projection direction the scene arrives turned.
// Poles of the upper hemisphere are dots, those of the lower one circles. Mirror planes are bold lines (great circles).
// Without DOM, so that the tests run in Node and the export needs no page.

import { add, cross, dot, normalize, scale } from './vectors.ts';

import type { AxisSymbol } from './core.ts';
import type { Vec3 } from './vectors.ts';

export const SIZE = 520;
export const CENTRE = SIZE / 2;
export const RADIUS = 210;
/** Size of the axis symbols. */
const SYM = 17;

export type Colors = {
  paper: string, ink: string, muted: string, net: string, accent: string, accent2: string, upper: string, dir: string[],
  /** faces chosen among the zones */
  pick: string,
  /** the colours of the forms of an example crystal */
  forms: string[],
};

export type ScenePole = {
  p: Vec3,
  color?: string,
  /** the starting pole: dashed ring */
  start?: boolean,
  /** a face chosen among the zones: ringed in the colour it has on the crystal */
  chosen?: boolean,
  /** stands back: grey */
  faded?: boolean,
  /** Indices of the face of the pole. */
  hkl?: Vec3,
  /** Indices written beside the pole. */
  label?: readonly number[],
};

/** The elements of one direction can be picked out: they are marked, all others faded. */
export type Emphasis = { marked?: boolean, faded?: boolean };

export type Scene = {
  col: Colors,
  wulff?: { rot: number },
  mirrors: ({ normal: Vec3, color?: string } & Emphasis)[],
  axes: ({ dir: Vec3, symbol: AxisSymbol, centre: boolean, color?: string } & Emphasis)[],
  /** thin great circles (cubic: the zones of the cube and rhombic dodecahedron) */
  circles: Vec3[],
  /** inversion centre without an axis along the view */
  centreAtOrigin: boolean,
  poles: ScenePole[],
  /** the great circles of zones, their poles the zone axes; with several, the current one is drawn thicker */
  zones?: { normal: Vec3, color: string, current: boolean }[],
  /** the upper ends of the axes of those zones, marked × where they pierce the sphere, the current one in bold; with `uvw` also named */
  zoneAxes?: { dir: Vec3, uvw?: Vec3, color: string, current: boolean }[],
  /** shaded spherical polygons, each within the upper or the lower hemisphere, the sides great circles; where an upper and a lower one lie on each other the tint is stronger */
  areas?: Vec3[][],
  /** the great circle through two face poles, with the arc between them */
  arc?: { from: Vec3, to: Vec3, color: string },
  axisLabels: { name: string, dir: Vec3 }[],
  /** size of the pole symbols, 1 as in the app */
  poleScale?: number,
  /** the axis cross at the upper left: the crystal axes by which the drawing is oriented */
  cross: { name: string, dir: Vec3 }[],
};

const f = (x: number) => String(Math.round(x * 100) / 100);
/** Opacity of the elements beside a marked direction. */
const FADED = 0.18;

/** Stereographic projection of a unit vector onto the screen. */
export function project(p: Vec3): { x: number, y: number, upper: boolean, onPrimitive: boolean } {
  const upper = p[2] >= -1e-9;
  const d = upper ? 1 + p[2] : 1 - p[2];
  return { x: CENTRE + (RADIUS * p[1]) / d, y: CENTRE + (RADIUS * p[0]) / d, upper, onPrimitive: Math.abs(p[2]) < 1e-6 };
}

/** Inverse: a screen point as unit vector of the upper or lower hemisphere; outside of the circle: onto it. */
export function unproject(sx: number, sy: number, lower = false): Vec3 {
  let px = (sy - CENTRE) / RADIUS, py = (sx - CENTRE) / RADIUS;
  let r2 = px * px + py * py;
  if (r2 > 1) { const r = Math.sqrt(r2); px /= r; py /= r; r2 = 1; }
  const z = (1 - r2) / (1 + r2);
  return [px * (1 + z), py * (1 + z), lower ? -z : z];
}

/** Path of the upper half of the great circle with normal n; null for the primitive circle itself. */
function greatCircle(normal: Vec3): string | null {
  const n = normalize(normal);
  if (Math.abs(n[2]) > 1 - 1e-9) return null;
  const u = normalize(cross(n, [0, 0, 1]));
  let w = cross(n, u);
  if (w[2] < 0) w = scale(w, -1);
  const points: string[] = [];
  const steps = 160;
  for (let i = 0; i <= steps; i++) {
    const t = (Math.PI * i) / steps;
    const q = project([u[0] * Math.cos(t) + w[0] * Math.sin(t), u[1] * Math.cos(t) + w[1] * Math.sin(t), u[2] * Math.cos(t) + w[2] * Math.sin(t)]);
    points.push(`${f(q.x)},${f(q.y)}`);
  }
  return `M ${points.join(' L ')}`;
}

/** A path through directions on the sphere, in pieces: upper hemisphere and lower one. */
function spherePath(points: Vec3[]): { upper: string, lower: string } {
  const out = { upper: '', lower: '' };
  let last: boolean | undefined;
  points.forEach((p, i) => {
    const q = project(p);
    // a piece that crosses the equator starts anew at the point before, so that it has no gap
    if (q.upper !== last) {
      const key = q.upper ? 'upper' : 'lower';
      const before = i ? project(points[i - 1]) : q;
      out[key] += `M ${f(before.x)},${f(before.y)} L ${f(q.x)},${f(q.y)} `;
      last = q.upper;
    } else out[q.upper ? 'upper' : 'lower'] += `L ${f(q.x)},${f(q.y)} `;
  });
  return out;
}

/** The great circle perpendicular to `normal` on both hemispheres: upper half solid, lower half dashed. */
function zoneCircle(normal: Vec3, color: string, [upperWidth, lowerWidth] = [4, 2]): string {
  const n = normalize(normal);
  // the zone axis along the view: the zone circle is the primitive circle
  if (Math.abs(n[2]) > 1 - 1e-9) return `<circle cx="${CENTRE}" cy="${CENTRE}" r="${RADIUS}" fill="none" stroke="${color}" stroke-width="${upperWidth}"/>`;
  const upper = greatCircle(n) as string;
  const u = normalize(cross(n, [0, 0, 1]));
  let w = cross(n, u);
  if (w[2] < 0) w = scale(w, -1);
  const steps = 160;
  const below = Array.from({ length: steps + 1 }, (_, i) => {
    const t = (Math.PI * i) / steps;
    return [0, 1, 2].map((k) => u[k] * Math.cos(t) - w[k] * Math.sin(t)) as Vec3;
  });
  // the points of the lower half are projected from the north pole, also those at its ends on the primitive circle
  const lower = below.map((p) => {
    const d = 1 - p[2];
    return `${f(CENTRE + (RADIUS * p[1]) / d)},${f(CENTRE + (RADIUS * p[0]) / d)}`;
  });
  return `<g fill="none" stroke="${color}" stroke-linecap="round" stroke-linejoin="round"><path d="M ${lower.join(' L ')}" stroke-width="${lowerWidth}" stroke-dasharray="6 6"/><path d="${upper}" stroke-width="${upperWidth}"/></g>`;
}

/** A spherical polygon within the upper or the lower hemisphere, its sides arcs of great circles. */
function areaPath(corners: Vec3[]): string {
  const steps = 32;
  const points = corners.flatMap((a, i) => {
    const b = corners[(i + 1) % corners.length];
    return Array.from({ length: steps }, (_, k) => project(normalize(add(scale(a, 1 - k / steps), scale(b, k / steps)))));
  });
  return `M ${points.map((q) => `${f(q.x)},${f(q.y)}`).join(' L ')} Z`;
}

/** The arc between two face poles on their great circle, its angle that of the normals. */
function angleArc({ from, to, color }: NonNullable<Scene['arc']>): string {
  const a = normalize(from), b = normalize(to);
  const omega = Math.acos(Math.max(-1, Math.min(1, dot(a, b))));
  const n = cross(a, b);
  // opposite normals lie on many great circles: none is drawn
  if (Math.hypot(...n) < 1e-9) return '';
  const side = cross(normalize(n), a);
  const steps = 90;
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const t = (omega * i) / steps;
    return [0, 1, 2].map((k) => a[k] * Math.cos(t) + side[k] * Math.sin(t)) as Vec3;
  });
  const { upper, lower } = spherePath(points);
  return `<g fill="none" stroke="${color}" stroke-linecap="round" stroke-linejoin="round">${zoneCircle(n, color, [1.2, 1])}${lower ? `<path d="${lower}" stroke-width="6" stroke-dasharray="7 9"/>` : ''}${upper ? `<path d="${upper}" stroke-width="6"/>` : ''}</g>`;
}

/** Path of the small circle of angle rho around the axis, upper hemisphere. */
function smallCircle(axis: Vec3, rho: number): string {
  const a = normalize(axis);
  const u = normalize(Math.abs(a[2]) < 0.9 ? cross(a, [0, 0, 1]) : cross(a, [1, 0, 0]));
  const w = cross(a, u);
  const parts: string[][] = [[]];
  const steps = 180;
  for (let i = 0; i <= steps; i++) {
    const t = (2 * Math.PI * i) / steps;
    const p = [0, 1, 2].map((k) => a[k] * Math.cos(rho) + Math.sin(rho) * (u[k] * Math.cos(t) + w[k] * Math.sin(t))) as Vec3;
    if (p[2] >= -1e-9) { const q = project(p); parts[parts.length - 1].push(`${f(q.x)},${f(q.y)}`); }
    else if (parts[parts.length - 1].length) parts.push([]);
  }
  return parts.filter((s) => s.length).map((s) => `M ${s.join(' L ')}`).join(' ');
}

/** Wulff net: great and small circles through the poles north and south of the projection plane, turned by rot°. */
function wulffNet(rot: number, col: Colors): string {
  const turn = (p: Vec3): Vec3 => {
    const a = (rot * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    return [c * p[0] - s * p[1], s * p[0] + c * p[1], p[2]];
  };
  let main = '', fine = '';
  for (let deg = 2; deg < 180; deg += 2) {
    if (deg === 90) continue;
    const psi = (deg * Math.PI) / 180;
    const d = `${greatCircle(turn([0, Math.cos(psi), Math.sin(psi)]))} ${smallCircle(turn([1, 0, 0]), psi)} `;
    if (deg % 10 === 0) main += d; else fine += d;
  }
  for (const axis of [turn([1, 0, 0]), turn([0, 1, 0])]) {
    const a = project(axis), b = project(scale(axis, -1));
    main += `M ${f(a.x)},${f(a.y)} L ${f(b.x)},${f(b.y)} `;
  }
  return `<g fill="none" stroke-linecap="round"><path d="${fine}" stroke="${col.net}" stroke-width="0.35" opacity="0.55"/>`
    + `<path d="${main}" stroke="${col.net}" stroke-width="0.8"/></g>`;
}

const polygon = (n: number, r: number, startDeg: number) => Array.from({ length: n }, (_, i) => {
  const a = ((startDeg + (360 * i) / n) * Math.PI) / 180;
  return `${f(r * Math.cos(a))},${f(r * Math.sin(a))}`;
}).join(' ');

const lens = (s: number, ratio = 0.62) => {
  const h = s * ratio;
  return `M ${f(-s)} 0 Q 0 ${f(-h * 2)} ${f(s)} 0 Q 0 ${f(h * 2)} ${f(-s)} 0 Z`;
};

/**
 * Symbol of an axis (ITA Vol. A, 2006, sec. 1.4.5) around the origin: lens with the long axis along x, polygons with a
 * corner on x. centre: dot for the inversion centre (2/m, 4/m, 6/m seen from above). halo: paper-coloured underlay
 * that interrupts the lines around the symbol, as in ITA.
 */
export function axisSymbol(symbol: AxisSymbol, centre: boolean, ink: string, paper: string, halo = false): string {
  const filled = halo ? `fill="${paper}" stroke="${paper}" stroke-width="7" stroke-linejoin="round"` : `fill="${ink}" stroke="${ink}" stroke-width="0.8"`;
  const open = halo ? filled : `fill="${paper}" stroke="${ink}" stroke-width="1.6"`;
  const dot = (r: number) => (halo ? '' : `<circle r="${f(r)}" fill="${paper}" stroke="${ink}" stroke-width="1.2"/>`);
  const s = SYM;
  switch (symbol) {
    case '2': return `<path d="${lens(s * 0.95)}" ${filled}/>${centre ? dot(s * 0.27) : ''}`;
    case '3': return `<polygon points="${polygon(3, s, 0)}" ${filled}/>`;
    case '4': return `<polygon points="${polygon(4, s * 1.05, 0)}" ${filled}/>${centre ? dot(s * 0.3) : ''}`;
    case '6': return `<polygon points="${polygon(6, s, 0)}" ${filled}/>${centre ? dot(s * 0.32) : ''}`;
    case '-3': return `<polygon points="${polygon(3, s * 1.05, 0)}" ${filled}/>${dot(s * 0.27)}`;
    // open square on its corner with a lens between two opposite corners
    case '-4': return `<polygon points="${polygon(4, s * 1.1, 0)}" ${open}/>${halo ? '' : `<path d="${lens(s * 0.88, 0.36)}" ${filled}/>`}`;
    // open hexagon with a filled triangle inside
    case '-6': return `<polygon points="${polygon(6, s * 1.1, 0)}" ${open}/>${halo ? '' : `<polygon points="${polygon(3, s * 0.98, 0)}" ${filled}/>`}`;
  }
}

/**
 * Turn of an axis symbol (ITA Vol. A, 2006, ch. 10.1). Axis along the view: lens vertical, triangle with the tip up,
 * hexagon with corners up and down. Inclined axes: lens tangential, tip of the triangle radially outwards.
 */
function symbolAngle(symbol: AxisSymbol, q: { x: number, y: number }, alongView: boolean): number {
  const radial = alongView ? 0 : (Math.atan2(q.y - CENTRE, q.x - CENTRE) * 180) / Math.PI;
  switch (symbol) {
    case '2': return alongView ? 90 : radial + 90;
    case '3': case '-3': return alongView ? -90 : radial;
    case '-6': return -90;
    default: return 90;
  }
}

/** A small SVG of an axis symbol for the key data. */
export function symbolIcon(symbol: AxisSymbol, ink: string, paper: string, size = 22, centre = false): string {
  const a = symbolAngle(symbol, { x: CENTRE, y: CENTRE }, true);
  return `<svg viewBox="-21 -21 42 42" width="${size}" height="${size}" aria-hidden="true"><g transform="rotate(${a})">${axisSymbol(symbol, centre, ink, paper)}</g></svg>`;
}

const cross_ = (x: number, y: number, r: number) =>
  `<line x1="${f(x - r)}" y1="${f(y - r)}" x2="${f(x + r)}" y2="${f(y + r)}"/><line x1="${f(x - r)}" y1="${f(y + r)}" x2="${f(x + r)}" y2="${f(y - r)}"/>`;

/** Widths of the characters of indices in IBM Plex Sans, in em. */
const glyphWidth = (ch: string) => ('()[]'.includes(ch) ? 0.335 : 0.6);

/**
 * Indices (hkl), or [uvw] with other brackets, with the minus sign as a bar above the digit. The bars are drawn as rectangles just above the digits:
 * an SVG text-decoration would sit much too high.
 */
export function indicesText(hkl: readonly number[], x: number, y: number, size: number, anchor: 'start' | 'middle' | 'end', fill: string, attrs: string, [open, close] = '()'): string {
  const parts = [open, ...hkl.map((v) => String(Math.abs(v))), close];
  const widths = parts.map((p) => [...p].reduce((sum, ch) => sum + glyphWidth(ch), 0) * size);
  const total = widths.reduce((a, b) => a + b, 0);
  let left = anchor === 'middle' ? x - total / 2 : anchor === 'end' ? x - total : x;
  let out = `<text x="${f(x)}" y="${f(y)}" font-size="${size}" text-anchor="${anchor}" fill="${fill}" ${attrs}>${parts.join('')}</text>`;
  parts.forEach((_, i) => {
    if (i > 0 && i < parts.length - 1 && hkl[i - 1] < 0) {
      const h = Math.max(1, 0.075 * size);
      out += `<rect x="${f(left + 0.09 * size)}" y="${f(y - 0.82 * size - h)}" width="${f(widths[i] - 0.18 * size)}" height="${f(h)}" fill="${fill}"/>`;
    }
    left += widths[i];
  });
  return out;
}

/** Size of the indices and the distance of two lines of them. */
const INDEX_SIZE = 14, INDEX_LINE = INDEX_SIZE * 1.1;

type Anchor = 'start' | 'middle' | 'end';
type Box = { left: number, right: number, top: number, bottom: number };

const anchorTowards = (dx: number): Anchor => (dx > 0.35 ? 'start' : dx < -0.35 ? 'end' : 'middle');

/** Where the name of a crystal axis stands: beside its tick outside the primitive circle, otherwise beside its mark. */
function axisNamePlace({ x, y, onPrimitive }: { x: number, y: number, onPrimitive: boolean }) {
  const ux = (x - CENTRE) / RADIUS, uy = (y - CENTRE) / RADIUS;
  return onPrimitive ? { x: CENTRE + ux * (RADIUS + 24) - uy * 14, y: CENTRE + uy * (RADIUS + 24) + ux * 14 + 5 } : { x: x + 8, y: y - 7 };
}

/** The space three indices in brackets take with the anchor at x, y. */
function indicesBox(hkl: readonly number[], x: number, y: number, anchor: Anchor): Box {
  const width = [...`(${hkl.map(Math.abs).join('')})`].reduce((sum, ch) => sum + glyphWidth(ch), 0) * INDEX_SIZE;
  const left = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
  return { left, right: left + width, top: y - INDEX_SIZE * 0.95, bottom: y + INDEX_SIZE * 0.15 };
}

/** The common area of two boxes. */
const overlap = (a: Box, b: Box) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

/**
 * The places of the indices beside the poles, away from the centre — towards it where the name of a crystal axis stands
 * outside the pole. Poles on top of each other get theirs one below the other.
 */
function poleLabelPlaces(scene: Scene) {
  const places: { x: number, y: number, items: { hkl: readonly number[], upper: boolean }[] }[] = [];
  for (const pole of scene.poles) {
    if (!pole.label) continue;
    const q = project(pole.p);
    let place = places.find((c) => Math.hypot(c.x - q.x, c.y - q.y) < 2);
    if (!place) places.push(place = { x: q.x, y: q.y, items: [] });
    place.items.push({ hkl: pole.label, upper: q.upper });
  }
  const named = scene.axisLabels.map((a) => project(a.dir)).filter((q) => q.onPrimitive);
  return places.flatMap(({ x, y, items }) => {
    items.sort((a, b) => Number(b.upper) - Number(a.upper));
    let dx = x - CENTRE, dy = y - CENTRE;
    const l = Math.hypot(dx, dy);
    [dx, dy] = l < 1 ? [0.6, 0.8] : [dx / l, dy / l];
    if (named.some((q) => Math.hypot(q.x - x, q.y - y) < 2)) [dx, dy] = [-dx, -dy];
    let base = y + dy * INDEX_LINE + INDEX_SIZE * 0.31;
    if (dy < -0.35) base -= (items.length - 1) * INDEX_LINE;
    else if (Math.abs(dy) <= 0.35) base -= ((items.length - 1) * INDEX_LINE) / 2;
    return items.map((item, k) => ({ ...item, x: x + dx * INDEX_LINE, y: base + k * INDEX_LINE, anchor: anchorTowards(dx) }));
  });
}

/** The indices beside the poles. */
const poleLabels = (scene: Scene, col: Colors, font: string) => poleLabelPlaces(scene).map(({ hkl, upper, x, y, anchor }) =>
  indicesText(hkl, x, y, INDEX_SIZE, anchor, upper ? col.ink : col.muted,
    `font-family="${font}" paint-order="stroke" stroke="${col.paper}" stroke-width="3" stroke-linejoin="round"`)).join('');

/**
 * The zone axes as × where they pierce the sphere; on the primitive circle at both ends. The name stands on the side of
 * the centre, as the indices of a pole at the same place stand outside; where it would cover indices, a pole, another
 * × or its name, on the side with the least in the way.
 */
function zoneAxisMarks(axes: NonNullable<Scene['zoneAxes']>, scene: Scene, col: Colors, font: string): string {
  const taken = poleLabelPlaces(scene).map((l) => indicesBox(l.hkl, l.x, l.y, l.anchor));
  for (const pole of scene.poles) {
    const { x, y } = project(pole.p);
    taken.push({ left: x - 6, right: x + 6, top: y - 6, bottom: y + 6 });
  }
  for (const { dir } of scene.axisLabels) {
    const q = project(dir), at = axisNamePlace(q);
    taken.push(q.onPrimitive ? { left: at.x - 9, right: at.x + 9, top: at.y - 13, bottom: at.y + 4 } : { left: at.x, right: at.x + 18, top: at.y - 13, bottom: at.y + 4 });
  }
  for (const { dir } of axes) for (const end of [dir, scale(dir, -1)]) {
    const { x, y, upper, onPrimitive } = project(end);
    if (upper || onPrimitive) taken.push({ left: x - 8, right: x + 8, top: y - 8, bottom: y + 8 });
  }
  const crosses: string[] = [], names: string[] = [];
  // the current one first, so that its name has the choice, and on top of the others
  for (const { dir, uvw, color, current } of [...axes].sort((a, b) => Number(b.current) - Number(a.current))) {
    const q = project(dir);
    const ends = q.onPrimitive ? [q, project(scale(dir, -1))] : [q];
    const width = current ? 2.8 : 1.6;
    crosses.unshift(...[`stroke="${col.paper}" stroke-width="${width + 3}"`, `stroke="${color}" stroke-width="${width}"`]
      .map((stroke) => `<g ${stroke} stroke-linecap="round">${ends.map((e) => cross_(e.x, e.y, 7)).join('')}</g>`));
    if (!uvw) continue;
    let ux = CENTRE - q.x, uy = CENTRE - q.y;
    const l = Math.hypot(ux, uy);
    [ux, uy] = l < 1 ? [-0.6, -0.8] : [ux / l, uy / l];
    const line = (uy < -0.35 ? -1 : 1) * INDEX_LINE;
    const place = [[ux, uy, 0], [-ux, -uy, 0], [ux, uy, line], [-uy, ux, 0], [uy, -ux, 0]].map(([dx, dy, further]) => {
      const x = q.x + dx * 16, y = q.y + dy * 16 + further + INDEX_SIZE * 0.31, anchor = anchorTowards(dx);
      const box = indicesBox(uvw, x, y, anchor);
      return { x, y, anchor, box, covers: taken.reduce((sum, t) => sum + overlap(box, t), 0) };
    }).reduce((best, next) => (next.covers < best.covers ? next : best));
    taken.push(place.box);
    names.push(indicesText(uvw, place.x, place.y, INDEX_SIZE, place.anchor, color,
      `font-family="${font}"${current ? ' font-weight="600"' : ''} paint-order="stroke" stroke="${col.paper}" stroke-width="3" stroke-linejoin="round"`, '[]'));
  }
  return crosses.join('') + names.join('');
}

/**
 * The axis cross: arrows for the axes in the projection plane, ⊙ for the one towards the viewer. Its place is the
 * upper left of the drawing; `transform` keeps it at the upper left of a zoomed view (see crossTransform).
 */
function axisCross(axes: Scene['cross'], col: Colors, font: string, transform: string): string {
  // every axis but the one towards the viewer, as its projection: the a axis of an oblique lattice leaves the plane
  const inPlane = axes.flatMap(({ name, dir }) => {
    const r = Math.hypot(dir[0], dir[1]);
    return r > 1e-6 ? [{ name, dir: [dir[0] / r, dir[1] / r, 0] as Vec3 }] : [];
  });
  // an arrow that points to the left (a₁ of the hexagonal axes) or upwards (another projection direction) needs room
  // there; with an arrow upwards all are shorter, so that the cross stays clear of the circle
  const left = Math.min(0, ...inPlane.map((a) => a.dir[1])), up = Math.min(0, ...inPlane.map((a) => a.dir[0]));
  const length = up < -1e-6 ? 36 : 50, room = (part: number) => Math.ceil(-part * (length + 13)) + 14;
  const x = Math.max(left < -1e-6 ? 46 : 32, room(left)), y = Math.max(32, room(up));
  const label = (lx: number, ly: number, name: string) =>
    `<text x="${f(lx)}" y="${f(ly + 6)}" font-family="${font}" font-style="italic" font-size="18" text-anchor="middle" fill="${col.ink}" stroke="${col.paper}" stroke-width="4" paint-order="stroke">${name}</text>`;
  const out: string[] = [];
  const halo: string[] = [];
  for (const { name, dir } of inPlane) {
    // the screen direction of a vector in the projection plane, as in project()
    const ux = dir[1], uy = dir[0];
    const tip = [x + length * ux, y + length * uy];
    const barb = (side: number) => `${f(tip[0] - 10 * ux + 4 * side * uy)},${f(tip[1] - 10 * uy - 4 * side * ux)}`;
    out.push(`<line x1="${f(x + 6 * ux)}" y1="${f(y + 6 * uy)}" x2="${f(tip[0] - 8 * ux)}" y2="${f(tip[1] - 8 * uy)}" stroke="${col.ink}" stroke-width="1.6"/>`);
    halo.push(`<line x1="${x}" y1="${y}" x2="${f(tip[0])}" y2="${f(tip[1])}" stroke="${col.paper}" stroke-width="8" stroke-linecap="round"/>`);
    out.push(`<polygon points="${f(tip[0])},${f(tip[1])} ${barb(1)} ${barb(-1)}" fill="${col.ink}"/>`);
    out.push(label(tip[0] + 13 * ux, tip[1] + 13 * uy, name));
  }
  const towards = axes.find((a) => a.dir[2] > 1 - 1e-6);
  if (towards) {
    halo.push(`<circle cx="${x}" cy="${y}" r="10" fill="${col.paper}"/>`);
    out.push(`<circle cx="${x}" cy="${y}" r="6.5" fill="${col.paper}" stroke="${col.ink}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="2" fill="${col.ink}"/>`);
    out.push(label(x - 13, y - 13, towards.name));
  }
  return `<g class="cross" transform="${transform}">${halo.join('')}${out.join('')}</g>`;
}

/**
 * Transform of the axis cross: at the upper left of what is visible, at the same size on the screen. An element
 * that is not square shows more than the view box, evenly on both sides (preserveAspectRatio xMidYMid meet).
 */
export function crossTransform(viewBox: string, width = 1, height = 1): string {
  const [x, y, side] = viewBox.split(' ').map(Number);
  const unit = side / (Math.min(width, height) || 1); // view box units of one pixel
  const left = width && height ? x - (width * unit - side) / 2 : x;
  const top = width && height ? y - (height * unit - side) / 2 : y;
  return `translate(${f(left)} ${f(top)}) scale(${side / SIZE})`;
}

/** Inner part of the stereogram (viewBox 0 0 SIZE SIZE, or `viewBox` when zoomed). */
export function drawStereogram(scene: Scene, font = 'IBM Plex Sans, Helvetica, Arial, sans-serif', viewBox = `0 0 ${SIZE} ${SIZE}`): string {
  const col = scene.col;
  const out: string[] = [];
  out.push(`<circle cx="${CENTRE}" cy="${CENTRE}" r="${RADIUS}" fill="${col.paper}"/>`);
  for (const corners of scene.areas ?? []) out.push(`<path d="${areaPath(corners)}" fill="${col.accent}" fill-opacity="0.2"/>`);
  if (scene.wulff) out.push(wulffNet(scene.wulff.rot, col));

  // thin lines: axes in the plane as diameters, and the circles of the cubic system
  const thin = new Map<string, string>();
  const look = (e: Emphasis, color: string) => `${color} ${e.marked ? 'marked' : e.faded ? 'faded' : ''}`;
  const add = (key: string, d: string) => thin.set(key, `${thin.get(key) ?? ''}${d} `);
  /** Faded strokes first, so that the marked ones lie on top; `key` as written by look. */
  const paths = (map: Map<string, string>, width: number, strong: number, round: string) => {
    for (const [key, d] of [...map].sort(([a], [b]) => Number(a.endsWith('marked')) - Number(b.endsWith('marked')))) {
      const [color, how] = key.split(' ');
      out.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="${how === 'marked' ? strong : width}"${how === 'faded' ? ` opacity="${FADED}"` : ''}${round}/>`);
    }
  };
  for (const axis of scene.axes) {
    if (Math.abs(axis.dir[2]) >= 1e-6) continue;
    const a = project(axis.dir), b = project(scale(axis.dir, -1));
    add(look(axis, axis.color ?? col.ink), `M ${f(a.x)},${f(a.y)} L ${f(b.x)},${f(b.y)}`);
  }
  for (const n of scene.circles) {
    const d = greatCircle(n);
    if (d) add(look({ faded: scene.mirrors.some((m) => m.marked) || scene.axes.some((a) => a.marked) }, col.ink), d);
  }
  paths(thin, 1.1, 3, '');

  // the primitive circle below the mirror planes, so that a mirror plane in the projection plane keeps its colour
  out.push(`<circle cx="${CENTRE}" cy="${CENTRE}" r="${RADIUS}" fill="none" stroke="${col.ink}" stroke-width="1.2"/>`);

  // mirror planes
  const bold = new Map<string, string>();
  let primitive: (Emphasis & { color: string }) | undefined;
  for (const m of scene.mirrors) {
    const color = m.color ?? col.ink;
    const d = greatCircle(m.normal);
    if (d) bold.set(look(m, color), `${bold.get(look(m, color)) ?? ''}${d} `);
    else primitive = { ...m, color };
  }
  paths(bold, 2.8, 5, ' stroke-linecap="round" stroke-linejoin="round"');
  if (primitive) out.push(`<circle cx="${CENTRE}" cy="${CENTRE}" r="${RADIUS}" fill="none" stroke="${primitive.color}" stroke-width="${primitive.marked ? 5 : 2.8}"${primitive.faded ? ` opacity="${FADED}"` : ''}/>`);
  if (!scene.centreAtOrigin && !scene.axes.some((a) => Math.abs(a.dir[2]) > 1 - 1e-6)) {
    out.push(`<g stroke="${col.ink}" stroke-width="1"><line x1="${CENTRE - 5}" y1="${CENTRE}" x2="${CENTRE + 5}" y2="${CENTRE}"/><line x1="${CENTRE}" y1="${CENTRE - 5}" x2="${CENTRE}" y2="${CENTRE + 5}"/></g>`);
  }

  // the current zone last, on top of the others
  for (const z of [...scene.zones ?? []].sort((a, b) => Number(a.current) - Number(b.current))) {
    out.push(zoneCircle(z.normal, z.color, z.current ? [4, 2] : [1.8, 1.2]));
  }
  if (scene.arc) out.push(angleArc(scene.arc));

  // crystal axes; one below the projection plane (the a axis of an oblique lattice) is marked like a lower pole
  for (const { name, dir } of scene.axisLabels) {
    const q = project(dir), at = axisNamePlace(q);
    const label = `font-family="${font}" font-style="italic" fill="${col.muted}"`;
    if (q.onPrimitive) {
      const ux = (q.x - CENTRE) / RADIUS, uy = (q.y - CENTRE) / RADIUS;
      out.push(`<line x1="${f(CENTRE + ux * (RADIUS + 3))}" y1="${f(CENTRE + uy * (RADIUS + 3))}" x2="${f(CENTRE + ux * (RADIUS + 11))}" y2="${f(CENTRE + uy * (RADIUS + 11))}" stroke="${col.muted}" stroke-width="1.4"/>`);
      out.push(`<text x="${f(at.x)}" y="${f(at.y)}" ${label} font-size="16" text-anchor="middle">${name}</text>`);
    } else {
      out.push(q.upper
        ? `<g stroke="${col.muted}" stroke-width="1.4">${cross_(q.x, q.y, 5)}</g>`
        : `<circle cx="${f(q.x)}" cy="${f(q.y)}" r="4.5" fill="none" stroke="${col.muted}" stroke-width="1.4"/>`);
      out.push(`<text x="${f(at.x)}" y="${f(at.y)}" ${label} font-size="15">${name}</text>`);
    }
  }

  // axis symbols: first all halos, then the symbols
  const placed: { axis: Scene['axes'][number], q: { x: number, y: number }, angle: number, centre: boolean }[] = [];
  for (const axis of scene.axes) {
    const inPlane = Math.abs(axis.dir[2]) < 1e-6;
    const alongView = Math.abs(axis.dir[2]) > 1 - 1e-6;
    for (const d of inPlane ? [axis.dir, scale(axis.dir, -1)] : [axis.dir]) {
      const q = project(d);
      placed.push({ axis, q, angle: symbolAngle(axis.symbol, q, alongView), centre: axis.centre && alongView });
    }
  }
  const at = (s: (typeof placed)[number]) => `translate(${f(s.q.x)},${f(s.q.y)}) rotate(${f(s.angle)})`;
  // marked symbols last and larger
  placed.sort((a, b) => Number(!!a.axis.marked) - Number(!!b.axis.marked));
  const faded = (s: (typeof placed)[number]) => (s.axis.faded ? ` opacity="${FADED}"` : '');
  const size = (s: (typeof placed)[number]) => (s.axis.marked ? ' scale(1.35)' : '');
  for (const s of placed) out.push(`<g transform="${at(s)}${size(s)}"${faded(s)}>${axisSymbol(s.axis.symbol, false, col.ink, col.paper, true)}</g>`);
  for (const s of placed) out.push(`<g transform="${at(s)}${size(s)}"${faded(s)}>${axisSymbol(s.axis.symbol, s.centre, s.axis.color ?? col.ink, col.paper)}</g>`);
  if (scene.centreAtOrigin) out.push(`<circle cx="${CENTRE}" cy="${CENTRE}" r="${f(SYM * 0.38)}" fill="${col.paper}" stroke="${col.ink}" stroke-width="1.4"/>`);

  if (scene.zoneAxes) out.push(zoneAxisMarks(scene.zoneAxes, scene, col, font));

  // a ring in the colour of the chosen faces, under the indices and the poles: the pole itself stays on the paper, where
  // it can be told apart in both themes
  for (const pole of scene.poles) {
    if (!pole.chosen) continue;
    const q = project(pole.p);
    out.push(`<circle cx="${f(q.x)}" cy="${f(q.y)}" r="10.5" fill="none" stroke="${col.pick}" stroke-width="4.5"/>`);
  }

  // the indices lie under the pole symbols, so that they never hide a pole
  out.push(poleLabels(scene, col, font));

  // poles
  const k = scene.poleScale ?? 1;
  for (const pole of scene.poles) {
    const q = project(pole.p);
    const color = pole.faded ? col.muted : pole.color ?? col.ink;
    const pale = pole.faded ? ' opacity="0.4"' : '';
    out.push(q.upper
      ? `<circle cx="${f(q.x)}" cy="${f(q.y)}" r="${f(4.2 * k)}" fill="${color}"${pale}/>`
      : `<circle cx="${f(q.x)}" cy="${f(q.y)}" r="${f(6.2 * k)}" fill="none" stroke="${color}" stroke-width="${f(1.6 * k)}"${pale}/>`);
    if (pole.start) out.push(`<circle cx="${f(q.x)}" cy="${f(q.y)}" r="11" fill="none" stroke="${col.accent}" stroke-width="2" stroke-dasharray="3 2.5"/>`);
  }
  if (scene.cross.length) out.push(axisCross(scene.cross, col, font, crossTransform(viewBox)));
  return out.join('\n');
}
