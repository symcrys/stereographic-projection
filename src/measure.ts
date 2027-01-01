// The mode “Zones”: the tools that measure zones, angles and faces of a crystal. Their box under the drawings, what a
// tap on a face or a pole does, and the results beside the drawings.

import { t } from '@symcrys/app-kit/js/language.js';
import { $, button, elements, graphic, input_, selection } from '@symcrys/app-kit/js/page.js';

import { pointGroup, zoneAxisOf } from './core.ts';
import { FACTS } from './help-texts.ts';
import { anglesOf } from './scene.ts';
import { rhoOf, TOOLS } from './state.ts';
import { project, RADIUS, SIZE } from './stereogram.ts';
import { hklHTML, hmHTML } from './text.ts';
import { sameLine } from './vectors.ts';
import { canonicalAxis } from './zones.ts';

import type { FactKey } from './help-texts.ts';
import type { View } from './scene.ts';
import type { AppState, Tool } from './state.ts';
import type { Vec3 } from './vectors.ts';
import type { ZoneFamily } from './zones.ts';

type App = {
  state: () => AppState,
  change: (part: Partial<AppState>) => void,
  view: () => View,
  /** the face of the crystal in the 3D construction under a point of the window */
  pickFace3d: (x: number, y: number) => Vec3 | null,
};

const key = (v: readonly number[]) => v.join(',');
const face = (hkl: readonly number[]) => `(${hklHTML(hkl)})`;
const uvw = (axis: readonly number[]) => `[${hklHTML(axis)}]`;
const degrees = (x: number) => `${x.toFixed(1)}°`;

/** What the tool does with a face: chosen or taken back, or measured. */
export function chosen(state: AppState, hkl: Vec3): Partial<AppState> {
  const k = key(hkl);
  if (state.tool === 'face') return { measured: [...state.measured.filter((f) => f !== k), k] };
  // a third face starts anew
  const picked = state.picked.includes(k) ? state.picked.filter((f) => f !== k) : state.picked.length >= 2 ? [k] : [...state.picked, k];
  // another tool than 'zone' leaves no zone behind: it would not be the zone of the faces chosen now
  if (state.tool !== 'zone') return { picked, zone: '' };
  const [a, b] = picked.map((f) => f.split(',').map(Number) as Vec3);
  const axis = a && b && zoneAxisOf(a, b);
  return { picked, zone: axis ? key(canonicalAxis(axis)) : '' };
}

const TOOL_NAMES: Record<Tool, string> = { zone: t('Zone', 'Zone'), angle: t('Winkel', 'Angle'), face: t('Fläche', 'Face') };
const TOOL_TIPS: Record<Tool, string> = {
  zone: t('Die Zone zweier Flächen: Zonenkreis, Achse und alle ihre Flächen.', 'The zone of two faces: zone circle, axis and all its faces.'),
  angle: t('Den Winkel zwischen zwei Flächen messen.', 'Measure the angle between two faces.'),
  face: t('Flächen einzeln messen und das Stereogramm aufbauen.', 'Measure faces one by one and build up the stereogram.'),
};
const HINTS: Record<Tool, string> = {
  zone: t('Zwei Flächen am Kristall oder zwei Pole im Stereogramm antippen.', 'Tap two faces on the crystal or two poles in the stereogram.'),
  angle: t('Zwei Flächen am Kristall oder zwei Pole im Stereogramm antippen.', 'Tap two faces on the crystal or two poles in the stereogram.'),
  face: t('Fläche antippen: Ihr Pol kommt ins Stereogramm, mit φ und ρ wie am Goniometer.', 'Tap a face: its pole joins the stereogram, with φ and ρ as on a goniometer.'),
};

export function setUpMeasure(app: App) {
  $('tools').innerHTML = TOOLS.map((k) => `<button type="button" data-tool="${k}" aria-pressed="false" data-tip="${TOOL_TIPS[k]}">${TOOL_NAMES[k]}</button>`).join('');
  $('tools').addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button[data-tool]');
    if (b) app.change({ tool: b.dataset.tool as Tool });
  });
  const choose = (hkl: Vec3) => {
    // a face that the distances of the forms have cut away is no longer chosen
    const state = app.state();
    app.change(chosen({ ...state, picked: state.tool === 'face' ? state.picked : app.view().zones!.picked.map(key) }, hkl));
  };
  button('tool-clear').addEventListener('click', () => app.change(app.state().tool === 'face' ? { measured: [] } : { picked: [], zone: '' }));
  button('tool-all').addEventListener('click', () => app.change({ measured: app.view().zones!.faces.map(key) }));
  // A face picked in the opened list, with a pointer or a finger, is chosen at once. On the closed list the arrow keys
  // and other keys would change the value and so choose a face at every press: they only step through it here, and
  // Enter chooses.
  const list = selection('face-add');
  const take = () => {
    const value = list.value;
    list.value = '';
    if (value) choose(value.split(',').map(Number) as Vec3);
  };
  list.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); take(); return; }
    // typing on the closed list would choose the face typed; Space still opens it
    if (e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); return; }
    const last = list.options.length - 1, at = list.selectedIndex;
    const to = { ArrowDown: at + 1, ArrowRight: at + 1, ArrowUp: at - 1, ArrowLeft: at - 1, PageDown: at + 10, PageUp: at - 10, Home: 0, End: last }[e.key];
    if (to === undefined || e.altKey) return;
    e.preventDefault();
    list.selectedIndex = Math.max(0, Math.min(last, to));
  });
  list.addEventListener('change', take);
  list.addEventListener('blur', () => { list.value = ''; });
  input_('zone-wulff').addEventListener('change', () => app.change({ wulff: input_('zone-wulff').checked }));
  input_('zone-wulff-rot').addEventListener('input', () => app.change({ wulffRot: Number(input_('zone-wulff-rot').value) }));
  input_('opt-all').addEventListener('change', () => app.change({ allIndices: input_('opt-all').checked }));
  input_('opt-ball').addEventListener('change', () => app.change({ zoneSphere: input_('opt-ball').checked }));
  input_('opt-normals').addEventListener('change', () => app.change({ zoneNormals: input_('opt-normals').checked }));
  input_('opt-edges').addEventListener('change', () => app.change({ zoneEdges: input_('opt-edges').checked }));

  // a tap, not a drag that turns or moves a drawing, and not with a second finger
  const taps = (el: Element, tapped: (x: number, y: number) => void) => {
    let start: { id: number, x: number, y: number } | null = null;
    el.addEventListener('pointerdown', (e) => {
      const p = e as PointerEvent;
      start = p.isPrimary && p.button === 0 ? { id: p.pointerId, x: p.clientX, y: p.clientY } : null;
    });
    // a drag that comes back to where it started is no tap either
    const still = (p: PointerEvent) => Math.hypot(p.clientX - start!.x, p.clientY - start!.y) < 6;
    el.addEventListener('pointermove', (e) => {
      const p = e as PointerEvent;
      if (start?.id === p.pointerId && !still(p)) start = null;
    });
    el.addEventListener('pointercancel', () => { start = null; });
    el.addEventListener('pointerup', (e) => {
      const p = e as PointerEvent;
      if (app.state().mode === 'zones' && start?.id === p.pointerId && still(p)) tapped(p.clientX, p.clientY);
      start = null;
    });
  };
  taps(graphic('image-a'), (x, y) => {
    const hkl = poleAt(app, x, y);
    if (hkl) choose(hkl);
  });
  taps($('image-b'), (x, y) => {
    const hkl = app.pickFace3d(x, y);
    if (hkl) choose(hkl);
  });

  // the zones of the key data and the measured faces
  $('info').addEventListener('click', (e) => {
    const target = e.target as Element, state = app.state();
    if (state.mode !== 'zones') return;
    const family = target.closest<HTMLElement>('button[data-family]');
    // an open family closes, as it says to a screen reader
    if (family) return app.change({ zone: family.getAttribute('aria-expanded') === 'true' ? '' : family.dataset.family!, picked: [] });
    const zone = target.closest<HTMLElement>('button[data-zone]');
    if (zone) return app.change({ zone: zone.dataset.zone === state.zone ? '' : zone.dataset.zone!, picked: [] });
    const row = target.closest('tr')?.querySelector<HTMLElement>('button[data-measured]');
    if (row) app.change(chosen(state, row.dataset.measured!.split(',').map(Number) as Vec3));
  });
}

/** The face of the pole of the stereogram at a point of the window; of two poles on top of each other the upper one first. */
function poleAt(app: App, x: number, y: number): Vec3 | null {
  const m = graphic('image-a').getScreenCTM();
  if (!m) return null;
  const at = new DOMPoint(x, y).matrixTransform(m.inverse());
  const poles = app.view().scene.poles.map((pole) => ({ pole, q: project(pole.p) }));
  const near = poles.map((p) => ({ ...p, d: Math.hypot(p.q.x - at.x, p.q.y - at.y) })).sort((a, b) => a.d - b.d);
  // at least 22 px on the screen around a pole, for a finger
  if (!near.length || near[0].d > Math.max(RADIUS / 25, SIZE / 520 * 22 / (m.a || 1))) return null;
  const there = near.filter((p) => Math.hypot(p.q.x - near[0].q.x, p.q.y - near[0].q.y) < 2).sort((a, b) => Number(b.q.upper) - Number(a.q.upper));
  const state = app.state(), taken = state.tool === 'face' ? state.measured : app.view().zones!.picked.map(key);
  return (there.find((p) => !taken.includes(key(p.pole.hkl!))) ?? there[0]).pole.hkl ?? null;
}

/** The state of the box under the drawings. */
export function syncMeasure(state: AppState, v: View) {
  const zones = v.zones;
  if (!zones) return;
  elements('#tools button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tool === state.tool)));
  $('tool-hint').textContent = HINTS[state.tool];
  const measuring = state.tool === 'face';
  const list = measuring ? zones.measured : zones.picked;
  const said = measuring
    ? t(`Gemessen <b>${list.length} von ${zones.faces.length}</b> Flächen`, `Measured <b>${list.length} of ${zones.faces.length}</b> faces`)
    : `${t('Gewählt', 'Chosen')} <b>${list.length ? list.map(face).join(', ') : '–'}</b>`;
  // a live region: written only on a change, or a screen reader says it again at every redraw
  const status = $('tool-state');
  if (status.dataset.html !== said) {
    status.innerHTML = said;
    status.dataset.html = said;
  }
  button('tool-all').hidden = !measuring;
  button('tool-all').disabled = zones.measured.length === zones.faces.length;
  button('tool-clear').textContent = measuring ? t('Von vorn', 'Start again') : t('Löschen', 'Clear');
  button('tool-clear').disabled = measuring ? !state.measured.length : !zones.picked.length && !(state.tool === 'zone' && state.zone);
  // the faces as a list, for the keyboard and for faces that are hard to hit
  const select = selection('face-add');
  // an option holds text only: the bar of a negative index as a combining mark
  const text = (hkl: Vec3) => `(${hkl.map((x) => (x < 0 ? `${-x}\u0305` : String(x))).join('')})`;
  const options = `<option value="">${t('Fläche wählen …', 'Choose a face …')}</option>${zones.faces.map((f) => `<option value="${key(f)}">${text(f)}</option>`).join('')}`;
  if (select.dataset.html !== options) {
    select.innerHTML = options;
    select.dataset.html = options;
  }
  input_('zone-wulff').checked = state.wulff;
  input_('zone-wulff-rot').value = String(state.wulffRot);
  input_('zone-wulff-rot').disabled = !state.wulff;
  $('zone-wulff-rot-out').textContent = degrees(state.wulffRot);
  input_('opt-all').checked = state.allIndices;
  input_('opt-ball').checked = state.zoneSphere;
  input_('opt-normals').checked = state.zoneNormals;
  input_('opt-normals').disabled = !zones.zone;
  input_('opt-edges').checked = state.zoneEdges;
  input_('opt-edges').disabled = !zones.zone;
}

const fact = (k: FactKey, name: string, value: string) => `<div data-fact="${k}" data-tip="${FACTS[k].tip}"><dt>${name}</dt><dd>${value}</dd></div>`;

/** φ and ρ of a face pole; at the middle of the stereogram there is no azimuth. */
function angles(normal: Vec3) {
  const { theta, az } = anglesOf(normal);
  const lower = theta > 90 + 1e-6;
  return {
    phi: theta < 1e-6 || theta > 180 - 1e-6 ? '–' : degrees(az),
    rho: `${lower ? '−' : ''}${degrees(Math.abs(lower ? theta - 180 : rhoOf(theta)))}`,
  };
}

function familyList(state: AppState, v: View) {
  const zones = v.zones!;
  if (!zones.families.length) return `<p class="note">${t('Dieser Kristall hat keine Zone mit drei oder mehr Flächen.', 'This crystal has no zone of three or more faces.')}</p>`;
  const shown = zones.zone && key(zones.zone.axis);
  const family = (f: ZoneFamily) => {
    const open = f.zones.some((z) => key(z.axis) === shown);
    const n = f.zones.length, faces = f.zones[0].faces.length;
    const count = n === 1 ? t(`1 Zone · ${faces} Flächen`, `1 zone · ${faces} faces`) : t(`${n} Zonen · je ${faces} Flächen`, `${n} zones · ${faces} faces each`);
    return `<li><button type="button" class="family" data-family="${key(f.name)}" aria-expanded="${open}"><b>⟨${hklHTML(f.name)}⟩</b><span>${count}</span></button>${
      open ? `<div class="members"><span class="membershead">${t('Achse wählen', 'Choose an axis')}</span>${f.zones.map((z) => `<button type="button" data-zone="${key(z.axis)}" aria-pressed="${key(z.axis) === shown}">${uvw(z.axis)}</button>`).join('')}</div>` : ''}</li>`;
  };
  return `<ul class="zonelist">${zones.families.map(family).join('')}</ul>`;
}

/** The results of the tool as the key data; `crystal` says which crystal is measured. */
export function measureData(state: AppState, v: View, crystal: string): string {
  const zones = v.zones!;
  // a distorted crystal has the symmetry that the distortion leaves
  const lowered = v.distortion && !v.distortion.keeps ? v.distortion.symbol : '';
  const group = `${hmHTML(pointGroup(v.group.id).symbol)}${lowered ? ` → ${hmHTML(lowered)} (${t('verzerrt', 'distorted')})` : ''}`;
  const head = (title: string) => `<div class="info-head"><div class="hm-big">${title}</div><div class="hm-meta"><span>${crystal}</span><span>${t('Punktgruppe', 'point group')} ${group}</span></div></div>`;
  const normal = (hkl: Vec3) => v.crystal!.body.form.find((f) => key(f.hkl) === key(hkl))!.normal;
  if (state.tool === 'face') {
    const current = zones.measured[zones.measured.length - 1];
    if (!current) return `${head(t('Fläche', 'Face'))}<p class="note">${t('Noch keine Fläche gemessen.', 'No face measured yet.')}</p>`;
    const a = angles(normal(current));
    const rows = zones.measured.map((f) => {
      const b = angles(normal(f));
      return `<tr${key(f) === key(current) ? ' class="on"' : ''}><th scope="row"><button type="button" data-measured="${key(f)}">${face(f)}</button></th><td class="num">${b.phi}</td><td class="num">${b.rho}</td></tr>`;
    }).join('');
    return `${head(`${t('Fläche', 'Face')} ${face(current)}`)}
      <dl class="facts">${fact('azimuth', t('Azimut φ', 'Azimuth φ'), a.phi)}${fact('polarDistance', t('Poldistanz ρ', 'Pole distance ρ'), a.rho)}</dl>
      <h3>${t('Gemessene Flächen', 'Measured faces')}</h3>
      <div class="formscroll"><table class="formtab postab"><thead><tr><th scope="col">${t('Fläche', 'Face')}</th><th scope="col">φ</th><th scope="col">ρ</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  const [a, b] = zones.picked;
  if (state.tool === 'angle') {
    if (zones.angle === null) return `${head(t('Winkel', 'Angle'))}<p class="note">${a ? t(`Zu ${face(a)} eine zweite Fläche wählen.`, `Choose a second face for ${face(a)}.`) : t('Zwei Flächen wählen.', 'Choose two faces.')}</p>`;
    return `${head(t('Winkel', 'Angle'))}
      <dl class="facts">${fact('anglePair', t('Flächen', 'Faces'), `${face(a)}, ${face(b)}`)}${fact('normalAngle', t('Winkel der Normalen n', 'Angle between the normals n'), degrees(zones.angle))}${fact('interfacial', t('Flächenwinkel 180° − n', 'Angle between the faces 180° − n'), degrees(180 - zones.angle))}</dl>
      <p class="note">${t('Mit dem Wulffschen Netz: Netz drehen, bis beide Pole der oberen Halbkugel auf demselben Grosskreis liegen, dann die Grade dazwischen zählen. Liegt einer der beiden Pole auf der unteren Halbkugel, spiegelt man ihn an der Mitte und liest 180° − n ab; liegen beide unten, spiegelt man beide und liest n ab.', 'With the Wulff net: turn the net until two poles of the upper hemisphere lie on the same great circle, then count the degrees between them. If one of the two poles is on the lower hemisphere, mirror it through the centre and read 180° − n; if both are, mirror both and read n.')}</p>`;
  }
  const zone = zones.zone;
  const parallel = !zone && a && b && sameLine(normal(a), normal(b))
    ? `<p class="note">${t(`${face(a)} und ${face(b)} sind parallel und liegen in vielen Zonen zugleich. Zwei nicht parallele Flächen wählen.`, `${face(a)} and ${face(b)} are parallel and lie in many zones at once. Choose two faces that are not parallel.`)}</p>` : '';
  // the faces in the order whose product is the axis as written
  const order = zone && a && b ? [[a, b], [b, a]].find(([p, q]) => key(zoneAxisOf(p, q) ?? []) === key(zone.axis)) : undefined;
  const facts = zone ? `<dl class="facts">
      ${fact('zoneAxis', t('Zonenachse', 'Zone axis'), order ? `${uvw(zone.axis)} = ${face(order[0])} × ${face(order[1])}` : uvw(zone.axis))}
      ${zones.angle === null ? '' : fact('normalAngle', t('Winkel der Normalen', 'Angle between the normals'), degrees(zones.angle))}
      ${fact('zoneFaces', t('Flächen in der Zone', 'Faces in the zone'), String(zone.faces.length))}
    </dl><p class="facelist">${zone.faces.map((f) => `<span>${face(f)}</span>`).join(' ')}</p>` : '';
  return `${head(zone ? `Zone ${uvw(zone.axis)}` : t('Zonen', 'Zones'))}${parallel}${facts}
    <h3>${t('Zonen dieses Kristalls', 'Zones of this crystal')}</h3>${familyList(state, v)}`;
}

