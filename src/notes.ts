// Notes of the app “Stereographic Projection”: draws the figures with the code of the app (figures.ts) and the few
// sketches that do not exist in the app: projection (ch. 2), growth (ch. 8) and the legend of symbols (ch. 4). Table of
// contents, app links and overbars come from @symcrys/app-kit js/notes-core.

import { initLanguage, t } from '@symcrys/app-kit/js/language.js';
import { appLink, overbars, reload, sections, toc } from '@symcrys/app-kit/js/notes-core.js';
import { elements, insertVersion, offline } from '@symcrys/app-kit/js/page.js';
import { initPhone } from '@symcrys/app-kit/js/phone.js';
import { initPortalLink } from '@symcrys/app-kit/js/portal.js';
import { initTheme, onThemeChange } from '@symcrys/app-kit/js/theme.js';
import { colors3dOf, colorsOf, contentOf, svgFile } from './content3d.ts';
import { figureView, type Figure } from './figures.ts';
import { viewOf } from './scene.ts';
import { stateOfHash, type AppState } from './state.ts';
import { drawStereogram, symbolIcon } from './stereogram.ts';
import { VERSION } from './version.ts';

import type { AxisSymbol } from './core.ts';
import type { Vec3 } from './vectors.ts';
import type { View3D } from './view3d.ts';

const art = (fig: Element) => fig.querySelector('.fig-art') as HTMLElement;
const figureOf = (fig: HTMLElement): Figure => ({ app: fig.dataset.app as string, face: fig.dataset.face, zones: fig.dataset.zones, dirs: fig.dataset.dirs, closing: fig.dataset.closing, marks: fig.dataset.marks, unit: fig.dataset.unit });
const svg = (content: string, label: string) => `<svg viewBox="0 0 520 520" role="img" aria-label="${label.replaceAll('"', '&quot;')}">${content}</svg>`;

function renderStereo(fig: HTMLElement) {
  const { view } = figureView(figureOf(fig), colorsOf(document.body));
  art(fig).innerHTML = svg(drawStereogram(view.scene), fig.dataset.alt ?? t('Stereogramm', 'Stereogram'));
}

// ------------------------------------------------------------------ 3D
// three.js is loaded when a 3D figure comes into view. Every view needs a WebGL context of its own, browsers keep only a
// few of them, and the notes have more 3D figures: only those near the visible area live (reload). Leaving it, a view
// is destroyed and the direction of its camera kept.
const views = new Map<Element, View3D>();
const cameras = new Map<Element, Vec3>();
let lazy: { alive: (fig: Element) => boolean } = { alive: () => false };
/** “side” of data-view: the construction from the side, almost in the equator plane. */
const SIDE: Vec3 = [1, 0.0001 / 5.2, 0.35 / 5.2];

function release3d(fig: Element) {
  const view = views.get(fig);
  if (!view) return;
  cameras.set(fig, view.viewDir());
  view.destroy();
  views.delete(fig);
}

/** The 3D view of a figure in `box`; null: the figure has left the visible area while three.js was loading. */
async function view3dOf(fig: HTMLElement, box: HTMLElement): Promise<View3D | null> {
  const { View3D, OBLIQUE } = await import('./view3d.ts');
  if (!lazy.alive(fig)) return null;
  let view = views.get(fig);
  if (!view) {
    box.innerHTML = '';
    view = new View3D(box);
    views.set(fig, view);
    view.setViewDir(cameras.get(fig) ?? (fig.dataset.view === 'side' ? SIDE : OBLIQUE));
  }
  return view;
}

async function render3d(fig: HTMLElement) {
  if (fig.classList.contains('wachs')) return growth3d(fig);
  const view = await view3dOf(fig, art(fig));
  if (!view) return;
  art(fig).setAttribute('role', 'img');
  art(fig).setAttribute('aria-label', fig.dataset.alt ?? t('3D-Ansicht', '3D view'));
  const col = colors3dOf(document.body);
  const { state, view: v, zones } = figureView(figureOf(fig), col);
  void view.setStereogram(svgFile(drawStereogram(v.plane)));
  const content = contentOf(state, v, col);
  // data-labels="off": indices only left out in this figure, the link into the app keeps them
  view.show({ ...content, indices: content.indices && fig.dataset.labels !== 'off', zones }, col);
}

// ------------------------------------------------------------------ legend of symbols (ch. 4)
/** The symbols of the axes are those of the stereogram; poles, mirror plane and inversion centre as in the app’s legend. */
function symbolLegend() {
  const { ink, paper } = colorsOf(document.body);
  const extra: Record<string, string> = {
    z: `<svg viewBox="-10 -10 20 20" width="20" height="20" aria-hidden="true"><circle r="4.2" fill="${paper}" stroke="${ink}" stroke-width="1.4"/></svg>`,
    m: `<svg viewBox="0 0 26 10" width="26" height="10" aria-hidden="true"><line x1="1" y1="5" x2="25" y2="5" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/></svg>`,
    po: `<svg viewBox="-8 -8 16 16" width="16" height="16" aria-hidden="true"><circle r="4.5" fill="${ink}"/></svg>`,
    pu: `<svg viewBox="-8 -8 16 16" width="16" height="16" aria-hidden="true"><circle r="6" fill="none" stroke="${ink}" stroke-width="1.6"/></svg>`,
    pb: `<svg viewBox="-8 -8 16 16" width="16" height="16" aria-hidden="true"><circle r="6.5" fill="none" stroke="${ink}" stroke-width="1.6"/><circle r="3.6" fill="${ink}"/></svg>`,
  };
  for (const el of elements('.symlegende .sym')) {
    const s = el.dataset.sym as string;
    el.innerHTML = extra[s] ?? symbolIcon(s as AxisSymbol, ink, paper, 26, 'centre' in el.dataset);
  }
}

// ------------------------------------------------------------------ projection sketch (ch. 2)
// Left a section through the sphere (N above, S below, the equatorial plane from the side), right the view from above
// onto the plane of projection. A slider sets the pole distance ρ (Borchardt-Ott: the upper hemisphere is projected
// from the south pole, the lower one from the north pole).
const sketches: (() => void)[] = [];

function projectionSketch(fig: HTMLElement) {
  const drawing = fig.querySelector('svg') as SVGSVGElement;
  const input = fig.querySelector('input[type="range"]') as HTMLInputElement;
  const out = fig.querySelector('output') as HTMLOutputElement;
  const R = 120, L = { x: 165, y: 175 };
  const isNarrow = () => fig.clientWidth > 0 && fig.clientWidth < 540;
  const draw = () => {
    // narrow (phone): section and stereogram one below the other, so that the writing stays readable
    const narrow = isNarrow();
    const T = narrow ? { x: 165, y: 175 + 345 } : { x: 485, y: 175 };
    drawing.setAttribute('viewBox', narrow ? '0 0 330 700' : '0 0 650 335');
    const rho = Number(input.value);
    const upper = rho >= 0;
    const theta = upper ? rho : 180 + rho; // angle to the north pole
    const a = (theta * Math.PI) / 180;
    const P = { x: L.x + R * Math.sin(a), y: L.y - R * Math.cos(a) };
    const target = upper ? { x: L.x, y: L.y + R } : { x: L.x, y: L.y - R }; // S or N
    const r = upper ? R * Math.tan(a / 2) : R * Math.tan((Math.PI - a) / 2);
    const Pp = { x: L.x + r, y: L.y };
    const onEquator = Math.abs(Math.abs(rho) - 90) < 1e-9;
    // the crystal face: a short stroke perpendicular to its normal near the centre
    const n = [Math.sin(a), -Math.cos(a)], q = [-n[1], n[0]], d = 26, h = 20;
    const F1 = { x: L.x + n[0] * d + q[0] * h, y: L.y + n[1] * d + q[1] * h };
    const F2 = { x: L.x + n[0] * d - q[0] * h, y: L.y + n[1] * d - q[1] * h };
    // arc of ρ, from the pole of reference
    const a0 = upper ? -90 : 90, a1 = upper ? -90 + theta : 90 - (180 - theta);
    const radius = 46;
    const at = (deg: number, length = radius) => ({ x: L.x + length * Math.cos((deg * Math.PI) / 180), y: L.y + length * Math.sin((deg * Math.PI) / 180) });
    const A0 = at(a0), A1 = at(a1), name = at((a0 + a1) / 2, radius + 16);
    const marker = (x: number, y: number) => `<circle class="${upper || onEquator ? 'pt' : 'pt-open'}" cx="${x}" cy="${y}" r="6"/>`;
    drawing.innerHTML = `
      <text class="cap" x="${L.x}" y="22" text-anchor="middle">${t('Schnitt durch die Umkugel', 'Section through the sphere')}</text>
      <text class="cap" x="${T.x}" y="${T.y - 153}" text-anchor="middle">${t('Stereogramm (Blick von oben)', 'Stereogram (view from above)')}</text>
      <circle class="sphere" cx="${L.x}" cy="${L.y}" r="${R}"/>
      <line class="plane" x1="${L.x - R - 22}" y1="${L.y}" x2="${L.x + R + 22}" y2="${L.y}"/>
      <text class="small" x="${L.x - R - 20}" y="${L.y + 16}">${t('Äquatorebene', 'equatorial plane')}</text>
      <circle class="pole-ns" cx="${L.x}" cy="${L.y - R}" r="3.5"/><text class="lbl" x="${L.x - 8}" y="${L.y - R - 8}" text-anchor="end">N</text>
      <circle class="pole-ns" cx="${L.x}" cy="${L.y + R}" r="3.5"/><text class="lbl" x="${L.x - 8}" y="${L.y + R + 18}" text-anchor="end">S</text>
      <line class="axis" x1="${L.x}" y1="${L.y - R}" x2="${L.x}" y2="${L.y + R}"/>
      ${theta > 0.5 && theta < 179.5 ? `<path class="arc" d="M${A0.x},${A0.y} A${radius},${radius} 0 0 ${upper ? 1 : 0} ${A1.x},${A1.y}"/>` : ''}
      <text class="rho" x="${name.x}" y="${name.y + 4}" text-anchor="middle">ρ</text>
      <line class="face" x1="${F1.x}" y1="${F1.y}" x2="${F2.x}" y2="${F2.y}"/>
      <line class="normal" x1="${L.x}" y1="${L.y}" x2="${P.x}" y2="${P.y}"/>
      ${onEquator ? '' : `<line class="ray" x1="${P.x}" y1="${P.y}" x2="${target.x}" y2="${target.y}"/>`}
      <circle class="pole" cx="${P.x}" cy="${P.y}" r="5"/>
      <text class="lbl" x="${P.x + 10}" y="${P.y + (upper ? -6 : 16)}">P</text>
      ${marker(Pp.x, Pp.y)}
      <text class="lbl" x="${Pp.x + (onEquator ? 10 : 4)}" y="${Pp.y + (upper ? 20 : -10)}">P′</text>
      <circle class="base" cx="${T.x}" cy="${T.y}" r="${R}"/>
      <line class="tick" x1="${T.x - 5}" y1="${T.y}" x2="${T.x + 5}" y2="${T.y}"/><line class="tick" x1="${T.x}" y1="${T.y - 5}" x2="${T.x}" y2="${T.y + 5}"/>
      ${marker(T.x + r, T.y)}
      <text class="lbl" x="${T.x + r + (onEquator ? 10 : 4)}" y="${T.y + (upper ? 20 : -10)}">P′</text>
      <text class="small" x="${T.x}" y="${T.y + R + 22}" text-anchor="middle">${t('Grundkreis = Äquator der Umkugel', 'primitive circle = equator of the sphere')}</text>`;
    const where = onEquator ? t('auf dem Äquator: Der Pol liegt auf dem Grundkreis', 'on the equator: the pole lies on the primitive circle')
      : upper ? t('obere Halbkugel: Strahl zum Südpol, Punkt ●', 'upper hemisphere: ray to the south pole, dot ●')
        : t('untere Halbkugel: Strahl zum Nordpol, Kreis ○', 'lower hemisphere: ray to the north pole, circle ○');
    const percent = Math.round((r / R) * 100), value = `${rho < 0 ? '−' : ''}${Math.abs(rho)}°`;
    out.textContent = `ρ = ${value} (${where}). ${t(`Abstand vom Mittelpunkt: ${percent} % des Radius.`, `Distance from the centre: ${percent}% of the radius.`)}`;
  };
  input.addEventListener('input', draw);
  let wasNarrow = isNarrow();
  new ResizeObserver(() => { if (isNarrow() !== wasNarrow) { wasNarrow = isNarrow(); draw(); } }).observe(fig);
  sketches.push(draw);
}

// ------------------------------------------------------------------ growth (ch. 8)
// Galena of cube {100} and octahedron {111}, at the start equally far from the centre. Both forms move outwards parallel
// to themselves at constant speed, one twice as fast as the other; the slider sets the time. The octahedron disappears
// when its distance reaches √3 times that of the cube (the corner of the cube), the cube when its distance reaches √3
// times that of the octahedron. The rhombic dodecahedron of galena is moved out of the crystal.
const DURATION = 4;

/** The state of the growth figure at its slider position, and the distances of cube and octahedron. */
function growthState(fig: Element) {
  const cubeFast = (fig.querySelector('input[type="radio"]:checked') as HTMLInputElement | null)?.value === 'wue';
  const time = (Number((fig.querySelector('input[type="range"]') as HTMLInputElement).value) / 100) * DURATION;
  const cube = 1 + (cubeFast ? 2 : 1) * time, octahedron = 1 + (cubeFast ? 1 : 2) * time;
  const base = stateOfHash('#m=forms&g=m-3m&ex=galena&elements=0&indices=0') as AppState;
  // the example has its octahedron at 1.45 times the distance of the cube
  const distance = base.factors.slice();
  distance[0] = 1;
  distance[1] = octahedron / cube / 1.45;
  distance[2] = 10;
  return { state: { ...base, factors: distance }, cube, octahedron, cubeFast, time };
}

async function growth3d(fig: HTMLElement) {
  const box = fig.querySelector('.w-3d') as HTMLElement;
  const view = await view3dOf(fig, box);
  if (!view) return;
  box.setAttribute('role', 'img');
  box.setAttribute('aria-label', t('3D-Ansicht des Kristalls', '3D view of the crystal'));
  const col = colors3dOf(document.body);
  // the crystal alone, larger, as there is no sphere around it
  const state = { ...growthState(fig).state, size: 1.2, sphere: false, globe: false, plane: false, poles: false, axes: false, rays: false, faceNormals: false };
  view.show(contentOf(state, viewOf(state, col), col), col);
}

function growthFigure(fig: HTMLElement) {
  const input = fig.querySelector('input[type="range"]') as HTMLInputElement;
  const out = fig.querySelector('output') as HTMLOutputElement;
  const stereogram = fig.querySelector('.w-st') as HTMLElement;
  const draw = () => {
    const { state, cube, octahedron, cubeFast, time } = growthState(fig);
    const v = viewOf(state, colorsOf(document.body));
    stereogram.innerHTML = svg(drawStereogram(v.scene), t('Stereogramm dazu', 'Its stereogram'));
    const faces = (form: number) => v.crystal!.faces.filter((f) => f.form === form).length;
    const nCube = faces(0), nOctahedron = faces(1);
    const ratio = (octahedron / cube).toFixed(2);
    const distances = t(`Abstand vom Mittelpunkt, Oktaeder : Würfel = ${ratio.replace('.', ',')} : 1`, `Distance from the centre, octahedron : cube = ${ratio} : 1`);
    const rest = !nOctahedron
      ? t('Das Oktaeder ist verschwunden: Der Kristall ist ein Würfel, und im Stereogramm fehlen die Pole von {111}.', 'The octahedron has disappeared: the crystal is a cube, and the poles of {111} are missing in the stereogram.')
      : !nCube ? t('Der Würfel ist verschwunden: Der Kristall ist ein Oktaeder, und im Stereogramm fehlen die Pole von {100}.', 'The cube has disappeared: the crystal is an octahedron, and the poles of {100} are missing in the stereogram.')
        : `${t(`Flächen: ${nCube} des Würfels, ${nOctahedron} des Oktaeders.`, `Faces: ${nCube} of the cube, ${nOctahedron} of the octahedron.`)} ${cubeFast
          ? t('Der Würfel verschwindet bei 0,58 : 1 (1/√3).', 'The cube disappears at 0.58 : 1 (1/√3).')
          : t('Das Oktaeder verschwindet bei 1,73 : 1 (√3).', 'The octahedron disappears at 1.73 : 1 (√3).')}`;
    const [fast, slow] = cubeFast
      ? [t('Würfelflächen', 'faces of the cube'), t('Oktaederflächen', 'faces of the octahedron')]
      : [t('Oktaederflächen', 'faces of the octahedron'), t('Würfelflächen', 'faces of the cube')];
    const motion = time === 0
      ? t(`Start: beide Formen gleich weit vom Mittelpunkt. Mit dem Regler schieben sich die ${fast} doppelt so schnell nach aussen wie die ${slow}.`, `Start: both forms equally far from the centre. With the slider the ${fast} move outwards twice as fast as the ${slow}.`)
      : t(`Die ${fast} haben sich doppelt so weit nach aussen verschoben wie die ${slow}.`, `The ${fast} have moved outwards twice as far as the ${slow}.`);
    out.textContent = `${motion} ${distances}. ${rest}`;
    if (views.has(fig)) void growth3d(fig);
  };
  input.addEventListener('input', draw);
  fig.querySelectorAll('input[type="radio"]').forEach((radio) => radio.addEventListener('change', () => { input.value = '0'; draw(); }));
  sketches.push(draw);
}

// ------------------------------------------------------------------ page
/** The overbars are placed from the rendered text. The view of a unit (unit.ts) shows this page with sections hidden:
 * they are shown for the moment of measuring. While the whole frame is hidden nothing can be measured (overbars()
 * would take the bars away and fail): they are placed when the page is rendered again. */
let barsWaiting = false;
function bars() {
  const rendered = () => document.body.getClientRects().length > 0;
  if (!rendered()) {
    if (barsWaiting) return;
    barsWaiting = true;
    const observer = new ResizeObserver(() => {
      if (!rendered()) return;
      observer.disconnect();
      barsWaiting = false;
      bars();
    });
    observer.observe(document.body);
    return;
  }
  const hidden = elements('article [hidden]');
  for (const el of hidden) el.hidden = false;
  try { overbars(); } finally { for (const el of hidden) el.hidden = true; }
}
/** Draw everything anew: at the start and with other colours. */
function render() {
  for (const fig of elements('figure[data-app]')) {
    if (fig.dataset.kind !== '3d') renderStereo(fig);
    else if (views.has(fig)) void render3d(fig);
  }
  for (const draw of sketches) draw();
  symbolLegend();
}

initLanguage();
initPortalLink();
initTheme();
initPhone();
insertVersion(VERSION);
elements('figure.proj').forEach(projectionSketch);
elements('figure.wachs').forEach(growthFigure);
for (const fig of elements('figure[data-app]')) if (fig.dataset.link !== 'off') appLink(fig, 'index.html');
// in the view of a unit (unit.ts) the links show the figure in the drawing beside the text. Said here and not there:
// this script may finish after the frame has loaded
if (window.parent !== window) {
  for (const a of elements('.to-app')) a.textContent = t('In der Zeichnung zeigen', 'Show in the drawing');
  // and the quiz links lead to the questions beside the text
  for (const a of elements('.quizlink a')) a.title = t('Die Fragen dieser Einheit auf dieser Stufe; hat sie keine, das Quiz zum Kapitel.', 'The questions of this unit at this level; if it has none, the quiz on the chapter.');
}
render();
lazy = reload(elements('figure[data-kind="3d"], figure.wachs'), {
  show: (fig) => render3d(fig as HTMLElement),
  release: release3d,
  errorText: t('Die 3D-Ansicht konnte nicht geladen werden.', 'The 3D view could not be loaded.'),
});
sections();
toc();
void document.fonts.ready.then(bars);
onThemeChange(() => { render(); bars(); });
offline();
