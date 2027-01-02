// Fixed drawings in space for the quiz: a crystal, or the symmetry diagram of a point group in the sphere, as SVG without
// WebGL. Parallel projection as in textbook drawings: x points to the viewer, y to the right, seen a little from above
// (x, y, z as in the stereogram: x down, y right, z towards the viewer there). The projection direction z stands upright.
//
// Image spec: “3d” and the link address of the app, e.g. “3d#m=forms&g=m-3m&f=1,0,0&proj=111”. Without DOM.

import { figureView } from './figures.ts';
import { axisSymbol, CENTRE } from './stereogram.ts';
import { cross, dot, length, normalize, scale } from './vectors.ts';

import type { AxisSymbol } from './core.ts';
import type { Face } from './crystal.ts';
import type { View } from './scene.ts';
import type { Colors } from './stereogram.ts';
import type { Vec3 } from './vectors.ts';

/** The colours of the page that the drawings need beyond those of the stereogram. */
export type DrawingColors = Colors & { mirror: string, crystal: string, crystal2: string, edge: string };

/**
 * Direction to the camera: turned out of x by 18.4° (tan = 1/3), 25° from above. Not the oblique view of the 3D
 * construction, which is so close to [111] that a tetrahedron would show a single face.
 */
const CAMERA: Vec3 = [3, -1, 1.5];

export const isDrawing = (spec: string) => spec.startsWith('3d#');
/** The link address of the app in an image spec, of a drawing in space or of a stereogram. */
export const linkOf = (spec: string) => (isDrawing(spec) ? spec.slice(2).replace(/&from=[^&]*/, '') : spec);

/**
 * Another camera from the spec: “&from=45,30” is 45° from above, turned out of x by 30°. For bodies whose rotation
 * symmetry about the projection direction would not be seen otherwise (rhombic dodecahedron with [111] upright).
 */
function cameraOf(spec: string): Vec3 {
  const m = /&from=([\d.]+),([\d.]+)/.exec(spec);
  if (!m) return CAMERA;
  const [up, side] = [m[1], m[2]].map((x) => (Number(x) * Math.PI) / 180);
  return [Math.cos(up) * Math.cos(side), -Math.cos(up) * Math.sin(side), Math.sin(up)];
}

const f = (x: number) => String(Math.round(x * 100) / 100);
type Point = { x: number, y: number, /** towards the camera */ z: number };
type Projector = { to: (p: Vec3) => Point, right: Vec3, up: Vec3, towards: Vec3 };

function projector(camera: Vec3, size: number): Projector {
  const towards = normalize(camera), right = normalize(cross(scale(towards, -1), [0, 0, 1])), up = cross(right, scale(towards, -1));
  return { to: (p) => ({ x: CENTRE + size * dot(p, right), y: CENTRE - size * dot(p, up), z: dot(p, towards) }), right, up, towards };
}

const path = (points: Point[]) => `M ${points.map((q) => `${f(q.x)},${f(q.y)}`).join(' L ')}`;

/** Arrow from above downwards: the direction in which the stereogram looks. */
function arrow(a: { x: number, y: number }, b: { x: number, y: number }, color: string): string {
  const tip = `${f(b.x)},${f(b.y)} ${f(b.x - 5)},${f(b.y - 11)} ${f(b.x + 5)},${f(b.y - 11)}`;
  return `<line x1="${f(a.x)}" y1="${f(a.y)}" x2="${f(b.x)}" y2="${f(b.y - 7)}" stroke="${color}" stroke-width="1.6"/><polygon points="${tip}" fill="${color}"/>`;
}

/** The circle of this radius perpendicular to n: all its points, and its parts before and behind the centre. */
function ring(n: Vec3, radius: number, to: Projector['to']): { all: Point[], parts: { front: boolean, points: Point[] }[] } {
  const steps = 120, a = normalize(cross(n, Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), b = normalize(cross(n, a));
  const all = Array.from({ length: steps + 1 }, (_, i) => {
    const c = radius * Math.cos((2 * Math.PI * i) / steps), s = radius * Math.sin((2 * Math.PI * i) / steps);
    return to([0, 1, 2].map((k) => a[k] * c + b[k] * s) as Vec3);
  });
  const parts: { front: boolean, points: Point[] }[] = [];
  for (let i = 0; i < steps; i++) {
    const front = all[i].z + all[i + 1].z >= 0, last = parts.at(-1);
    if (last?.front === front) last.points.push(all[i + 1]);
    else parts.push({ front, points: [all[i], all[i + 1]] });
  }
  return { all, parts };
}

const line = (points: Point[], color: string, width: number, more = '') => `<path d="${path(points)}" fill="none" stroke="${color}" stroke-width="${width}"${more}/>`;

/** The crystal with the projection plane as a ring around it and the arrow. */
function crystalDrawing(faces: readonly Face[], col: DrawingColors, camera: Vec3): string {
  const reach = Math.max(...faces.flatMap((x) => x.verts.map(length)));
  const { to, right, up, towards } = projector(camera, 168 / reach);
  // light from the upper left, in front
  const light = normalize([0, 1, 2].map((i) => -0.35 * right[i] + 0.6 * up[i] + 0.75 * towards[i]) as Vec3);
  /** Where the z axis leaves the body, upwards (1) or downwards (−1). */
  const leaves = (s: 1 | -1) => s * Math.min(...faces.filter((x) => s * x.normal[2] > 1e-6).map((x) => dot(x.normal, x.verts[0]) / (s * x.normal[2])));
  const plane = ring([0, 0, 1], 1.32 * reach, to).parts;
  const dashed = ' stroke-dasharray="5 4"';
  const out = plane.filter((x) => !x.front).map((x) => line(x.points, col.muted, 1.3, dashed));
  out.push(line([to([0, 0, leaves(-1)]), to([0, 0, -1.55 * reach])], col.muted, 1.3, dashed));
  // the body is convex and closed: the faces turned to the camera hide all others
  for (const x of faces.filter((face) => dot(face.normal, towards) > 1e-9)) {
    const d = `${path(x.verts.map(to))} Z`, shade = 0.38 * (1 - Math.max(0, dot(x.normal, light)));
    out.push(`<path d="${d}" fill="${x.closing ? col.crystal2 : col.crystal}"/><path d="${d}" fill="#000" fill-opacity="${f(shade)}" stroke="${col.edge}" stroke-width="1.5" stroke-linejoin="round"/>`);
  }
  out.push(...plane.filter((x) => x.front).map((x) => line(x.points, col.muted, 1.3)));
  out.push(arrow(to([0, 0, 1.62 * reach]), to([0, 0, leaves(1) + 0.02 * reach]), col.muted));
  return out.join('');
}

/** Turn of the symbol at the end of an axis: lens across the axis, tip of the triangle outwards. */
function symbolTurn(symbol: AxisSymbol, dx: number, dy: number): number {
  const along = (Math.atan2(dy, dx) * 180) / Math.PI;
  return symbol === '2' ? along + 90 : symbol === '3' || symbol === '-3' ? along : -90;
}

/** The symmetry elements in the sphere: mirror planes as discs, axes with symbols at both ends, the inversion centre. */
function diagramDrawing({ scene: { axes, mirrors }, group }: View, col: DrawingColors, camera: Vec3, small: boolean): string {
  const radius = 150, { to, towards } = projector(camera, radius), centre = to([0, 0, 0]);
  type Axis = (typeof axes)[number];
  /** The half of an axis on the side of the camera, or the one behind. */
  const end = (a: Axis, front: boolean) => scale(a.dir, dot(a.dir, towards) >= 0 === front ? 1 : -1);
  const half = (a: Axis, front: boolean) => line([centre, to(scale(end(a, front), 1.22))], col.ink, 2.2, ' stroke-linecap="round"');
  const symbol = (a: Axis, front: boolean) => {
    const e = to(scale(end(a, front), 1.28));
    return `<g transform="translate(${f(e.x)},${f(e.y)}) rotate(${f(symbolTurn(a.symbol, e.x - centre.x, e.y - centre.y))}) scale(${small ? 0.95 : 0.68})">${axisSymbol(a.symbol, false, col.ink, col.paper)}</g>`;
  };
  const equator = mirrors.some((m) => Math.abs(m.normal[2]) > 1 - 1e-6) ? [] : ring([0, 0, 1], 1, to).parts;
  const equatorLines = (front: boolean) => equator.filter((x) => x.front === front).map((x) => line(x.points, col.muted, 1.1, ' stroke-dasharray="4 4"'));
  const out = [`<circle cx="${CENTRE}" cy="${CENTRE}" r="${radius}" fill="${col.paper}" stroke="${col.muted}" stroke-width="1.2"/>`, ...equatorLines(false)];
  out.push(...axes.map((a) => half(a, false)), ...axes.map((a) => symbol(a, false)));
  for (const m of mirrors) {
    const { all, parts } = ring(m.normal, 1, to);
    out.push(`<path d="${path(all)} Z" fill="${col.mirror}" fill-opacity="0.13"/>`);
    out.push(...parts.map((x) => line(x.points, col.mirror, x.front ? 2 : 1.2, x.front ? '' : ' stroke-opacity="0.55"')));
  }
  out.push(...equatorLines(true), ...axes.map((a) => half(a, true)));
  if (group.centrosymmetric) out.push(`<circle cx="${CENTRE}" cy="${CENTRE}" r="${small ? 9 : 6}" fill="${col.paper}" stroke="${col.ink}" stroke-width="1.8"/>`);
  out.push(...axes.map((a) => symbol(a, true)));
  // the arrow in the upper right corner: above the sphere it would cover the symbol of the axis along c, on the left the
  // letter of an answer
  out.push(arrow({ x: 480, y: 22 }, { x: 480, y: 96 }, col.muted));
  return out.join('');
}

/** Image spec “3d#…” → content of an SVG with viewBox 0 0 520 520. small: answer image, with stronger lines. */
export function drawingContent(spec: string, col: DrawingColors, { small = false }: { small?: boolean } = {}): string {
  const { view } = figureView({ app: linkOf(spec) }, col), camera = cameraOf(spec);
  const svg = view.crystal ? crystalDrawing(view.crystal.body.faces, col, camera) : diagramDrawing(view, col, camera, small);
  const stronger = (x: string) => f(Number(x) * 1.7);
  return !small ? svg : svg.replace(/stroke-width="([\d.]+)"/g, (_, w: string) => `stroke-width="${stronger(w)}"`)
    .replace(/stroke-dasharray="([\d.]+) ([\d.]+)"/g, (_, a: string, b: string) => `stroke-dasharray="${stronger(a)} ${stronger(b)}"`);
}
