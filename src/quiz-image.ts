// Images of the quiz from the code of the app: an image spec is a link address of the app, and the image is the
// stereogram of that address; with “3d” before it, a drawing in space (quiz-drawing.ts). Without DOM, so that the tests
// can draw every image in Node.

import { figureView } from './figures.ts';
import { drawingContent, isDrawing, linkOf, type DrawingColors } from './quiz-drawing.ts';
import { stateOfHash } from './state.ts';
import { drawStereogram, type Colors, type Scene } from './stereogram.ts';
import { dot } from './vectors.ts';

/** Size of the pole symbols in answer images, which are shown small. */
const SMALL_POLES = 2.2;

/**
 * What the drawing of an image spec shows; null if it is not a link of the app. Beyond the drawing of the app: an open
 * form has also the poles of the faces that close it, and the poles on a zone circle shown are ringed, as the
 * questions speak of them. Without the axis cross, which would give away a projection direction, and without the ring
 * of the starting pole, which would read as a second pole symbol.
 */
export function imageScene(spec: string, col: Colors): Scene | null {
  if (!stateOfHash(spec)) return null;
  const { view: { scene } } = figureView({ app: spec, closing: 'poles' }, col);
  const onZone = (p: Scene['poles'][number]['p']) => (scene.zones ?? []).some((z) => Math.abs(dot(p, z.normal)) < 1e-6);
  return { ...scene, cross: [], poles: scene.poles.map((p) => ({ ...p, start: false, ...(onZone(p.p) && { chosen: true, faded: false }) })) };
}

/** Image spec → content of an SVG with viewBox 0 0 520 520, or null. small: answer image, larger symbols. */
export function imageContent(spec: string, col: DrawingColors, { small = false }: { small?: boolean } = {}): string | null {
  if (isDrawing(spec)) return stateOfHash(linkOf(spec)) && drawingContent(spec, col, { small });
  const scene = imageScene(spec, col);
  return scene && drawStereogram({ ...scene, poleScale: small ? SMALL_POLES : 1 });
}
