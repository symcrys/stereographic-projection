// Zoom as in the plane-groups app: mouse wheel and two fingers over a drawing; − / + / fit at its lower edge show only
// for the keyboard, “fit” also while zoomed. The stereogram zooms by its viewBox, so that pointer positions stay in
// drawing coordinates; it moves with two fingers, space + drag, drag beside the circle and the arrow keys. The zoom is
// not part of the link or the storage.

import { $, button } from '@symcrys/app-kit/js/page.js';

/** Factor per click on − / + and per key press. */
export const ZOOM_STEP = 1.25;
export const ZOOM_RANGE: [number, number] = [1, 8];
/** Side of the drawing and its centre (viewBox 520 × 520). */
const SIDE = 520, MIDDLE = SIDE / 2;

export type Point = [number, number];
/** Magnification and the point of the drawing in the middle of the view. */
export type Frame = { zoom: number, centre: Point };
export const WHOLE: Frame = { zoom: 1, centre: [MIDDLE, MIDDLE] };

/** A frame in the range, with the view inside the drawing. */
export function framed(zoom: number, centre: Point): Frame {
  const z = Math.min(ZOOM_RANGE[1], Math.max(ZOOM_RANGE[0], zoom));
  const half = MIDDLE / z;
  const inside = (c: number) => Math.min(SIDE - half, Math.max(half, c));
  return { zoom: z, centre: [inside(centre[0]), inside(centre[1])] };
}

/** The frame with magnification `zoom` in which the drawing point d lies `offset` (viewBox units at zoom 1) from the middle. */
export const keptAt = (d: Point, offset: Point, zoom: number): Frame => {
  const z = Math.min(ZOOM_RANGE[1], Math.max(ZOOM_RANGE[0], zoom));
  return framed(z, [d[0] - offset[0] / z, d[1] - offset[1] / z]);
};

export const viewBoxOf = ({ zoom, centre }: Frame) => `${centre[0] - MIDDLE / zoom} ${centre[1] - MIDDLE / zoom} ${SIDE / zoom} ${SIDE / zoom}`;

/** The three buttons and the value of one drawing (ids `zoom-<panel>-out|value|in|fit`). */
function zoomTools(panel: 'a' | 'b', { by, fit }: { by: (factor: number) => void, fit: () => void }) {
  button(`zoom-${panel}-in`).addEventListener('click', () => by(ZOOM_STEP));
  button(`zoom-${panel}-out`).addEventListener('click', () => by(1 / ZOOM_STEP));
  button(`zoom-${panel}-fit`).addEventListener('click', fit);
  return (value: number, { closer, farther, fitted }: { closer: boolean, farther: boolean, fitted: boolean }) => {
    const focused = document.activeElement;
    button(`zoom-${panel}-in`).disabled = !closer;
    button(`zoom-${panel}-out`).disabled = !farther;
    button(`zoom-${panel}-fit`).disabled = fitted;
    $(`zoom-${panel}-value`).textContent = `${Math.round(value * 100)} %`;
    // a locked button would leave the focus on the page: it moves to a free neighbour
    if (focused instanceof HTMLButtonElement && focused.disabled && focused.id.startsWith(`zoom-${panel}-`)) {
      const next = focused.id.endsWith('-in') ? [`zoom-${panel}-out`] : [`zoom-${panel}-in`, `zoom-${panel}-out`];
      next.map((id) => button(id)).find((b) => !b.disabled)?.focus();
    }
  };
}

/** Zoom and pan of the stereogram. `onGesture`: two fingers took over, other pointer actions end. */
export function zoomDrawing(svg: SVGSVGElement, { onGesture, onView }: { onGesture: () => void, onView: (viewBox: string) => void }) {
  let frame = WHOLE;
  const show = zoomTools('a', { by: (f) => set(framed(frame.zoom * f, frame.centre)), fit: () => set(WHOLE) });
  function set(next: Frame) {
    frame = next;
    svg.setAttribute('viewBox', viewBoxOf(frame));
    onView(viewBoxOf(frame));
    svg.classList.toggle('zoomed', frame.zoom > 1);
    show(frame.zoom, { closer: frame.zoom < ZOOM_RANGE[1], farther: frame.zoom > ZOOM_RANGE[0], fitted: frame.zoom === 1 });
  }
  /** The drawing point below a point of the screen. */
  const drawingPoint = (x: number, y: number): Point => {
    const q = new DOMPoint(x, y).matrixTransform((svg.getScreenCTM() as DOMMatrix).inverse());
    return [q.x, q.y];
  };
  /** Offset of a point of the screen from the middle of the element, in viewBox units at zoom 1. */
  const offset = (x: number, y: number): Point => {
    const r = svg.getBoundingClientRect();
    const unit = Math.min(r.width, r.height) / SIDE || 1;
    return [(x - r.left - r.width / 2) / unit, (y - r.top - r.height / 2) / unit];
  };

  svg.addEventListener('wheel', (e) => {
    e.preventDefault();
    const zoom = frame.zoom * Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.002));
    set(keptAt(drawingPoint(e.clientX, e.clientY), offset(e.clientX, e.clientY), zoom));
  }, { passive: false });

  // two fingers: zoom and move; the drawing point between them stays between them
  let gesture: { d0: number, zoom0: number, point: Point } | null = null;
  const fingers = (e: TouchEvent) => {
    const [a, b] = [e.touches[0], e.touches[1]];
    return { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2, d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) };
  };
  const moved = (e: TouchEvent) => {
    if (!gesture || e.touches.length !== 2) return;
    e.preventDefault();
    const { x, y, d } = fingers(e);
    set(keptAt(gesture.point, offset(x, y), (gesture.zoom0 * d) / Math.max(1, gesture.d0)));
  };
  const gone = (e: TouchEvent) => { if (e.touches.length < 2) gesture = null; };
  svg.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 2) return;
    e.preventDefault();
    onGesture();
    end();
    const { x, y, d } = fingers(e);
    gesture = { d0: d, zoom0: frame.zoom, point: drawingPoint(x, y) };
    // touch events go to the element the finger landed on, even after the drawing has replaced it
    for (const touch of e.touches) {
      touch.target.addEventListener('touchmove', moved as EventListener, { passive: false });
      touch.target.addEventListener('touchend', gone as EventListener);
      touch.target.addEventListener('touchcancel', gone as EventListener);
    }
  }, { passive: false });

  // dragging moves the view
  let drag: { id: number, point: Point } | null = null;
  const beginMove = (e: PointerEvent): boolean => {
    if (frame.zoom <= 1) return false;
    drag = { id: e.pointerId, point: drawingPoint(e.clientX, e.clientY) };
    svg.setPointerCapture(e.pointerId);
    svg.classList.add('moving');
    return true;
  };
  svg.addEventListener('pointermove', (e) => {
    if (drag?.id === e.pointerId) set(keptAt(drag.point, offset(e.clientX, e.clientY), frame.zoom));
  });
  const end = () => { drag = null; svg.classList.remove('moving'); };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);

  // space bar: while pressed, dragging moves the view, also on the pole
  let over = false, space = false;
  const release = () => { space = false; svg.classList.remove('spaceKey'); };
  svg.addEventListener('pointerenter', () => { over = true; });
  svg.addEventListener('pointerleave', () => { over = false; });
  const inField = (t: EventTarget | null) => t instanceof Element && !!t.closest('input, select, textarea, [contenteditable]');
  document.addEventListener('keydown', (e) => {
    if (e.key !== ' ' || frame.zoom <= 1 || inField(e.target) || !(over || document.activeElement === svg)) return;
    e.preventDefault();
    space = true;
    svg.classList.add('spaceKey');
  });
  document.addEventListener('keyup', (e) => { if (e.key === ' ') release(); });
  window.addEventListener('blur', release);

  // keys while the drawing has the focus
  svg.addEventListener('keydown', (e) => {
    const step = SIDE / 8 / frame.zoom;
    const pan = (dx: number, dy: number) => set(framed(frame.zoom, [frame.centre[0] + dx, frame.centre[1] + dy]));
    const by = (f: number) => set(framed(frame.zoom * f, frame.centre));
    const keys: Record<string, () => void> = {
      ArrowLeft: () => pan(-step, 0), ArrowRight: () => pan(step, 0), ArrowUp: () => pan(0, -step), ArrowDown: () => pan(0, step),
      '+': () => by(ZOOM_STEP), '=': () => by(ZOOM_STEP), '-': () => by(1 / ZOOM_STEP), '0': () => set(WHOLE),
    };
    const action = keys[e.key];
    // at the whole drawing the arrow keys are left to the page
    if (!action || e.ctrlKey || e.metaKey || e.altKey || (e.key.startsWith('Arrow') && frame.zoom <= 1)) return;
    e.preventDefault();
    action();
  });

  set(WHOLE);
  return {
    beginMove,
    spaceKey: () => space,
    reset: () => set(WHOLE),
    viewBox: () => viewBoxOf(frame),
  };
}

/** Zoom of the 3D construction: wheel and two fingers are those of its camera; here the buttons. */
export function zoomScene(view: { zoom: (factor: number) => void, fit: () => void, magnification: () => number, canZoom: () => { closer: boolean, farther: boolean } }) {
  const show = zoomTools('b', { by: (f) => { view.zoom(f); sync(); }, fit: () => { view.fit(); sync(); } });
  function sync() {
    const value = view.magnification();
    show(value, { ...view.canZoom(), fitted: Math.abs(value - 1) < 0.005 });
  }
  sync();
  return { sync };
}
