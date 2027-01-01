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
import { allZonesOf, hiddenAfter, tappedPole, toggled, zoneAfter, zonesOfFaces } from './zones.ts';

import type { FactKey } from './help-texts.ts';
import type { ShownZone, View } from './scene.ts';
import type { AppState, Tool } from './state.ts';
import type { Vec3 } from './vectors.ts';
import type { ZoneFamily } from './zones.ts';

type App = {
  state: () => AppState,
  change: (part: Partial<AppState>) => void,
  view: () => View,
  /** draw again without a change of the state */
  redraw: () => void,
  /** the face of the crystal in the 3D construction under a point of the window */
  pickFace3d: (x: number, y: number) => Vec3 | null,
};

const key = (v: readonly number[]) => v.join(',');
/** How a face is written: its indices, three or four, in round brackets. */
const faceWith = (v: View) => (hkl: readonly number[]) => `(${hklHTML(v.written(hkl))})`;
/** A face in the zone equation and in products, which hold for three indices. */
const three = (hkl: readonly number[]) => `(${hklHTML(hkl)})`;
const uvw = (axis: readonly number[]) => `[${hklHTML(axis)}]`;
const degrees = (x: number) => `${x.toFixed(1)}°`;

/** The axes of all zones of the first chosen face; null: no face chosen, or all of them are shown. */
function allZones(v: View): string[] | null {
  const zones = v.zones!;
  if (!zones.picked.length) return null;
  const all = allZonesOf(zones.picked[0], zones.faces);
  const shown = new Set(zones.shown.map((z) => key(z.axis)));
  return all.some((axis) => !shown.has(axis)) ? all : null;
}

/**
 * Zones put into the picture: their axes are picked, and none of them stays hidden. With `keepFixed` a zone that the
 * chosen faces fix only comes back, without being picked.
 */
function showZones(state: AppState, v: View, axes: readonly string[], keepFixed = false): Pick<AppState, 'zonesByAxis' | 'hiddenZones'> {
  const fixed = keepFixed ? zonesOfFaces(v.zones!.picked) : new Map<string, unknown>();
  return {
    zonesByAxis: [...state.zonesByAxis, ...axes.filter((a) => !fixed.has(a) && !state.zonesByAxis.includes(a))],
    hiddenZones: state.hiddenZones.filter((a) => !axes.includes(a)),
  };
}

/** What the tool does with a face: chosen or taken back, or measured. */
export function chosen(state: AppState, hkl: Vec3): Partial<AppState> {
  const k = key(hkl);
  // a measured face tapped again is only marked: the measurements keep their order
  if (state.tool === 'face') return state.measured.includes(k) ? { atFace: k } : { measured: [...state.measured, k], atFace: k };
  const picked = toggled(state.picked, k, state.tool === 'angle');
  const added = picked.includes(k) ? k : undefined;
  const hiddenZones = hiddenAfter(picked, state.hiddenZones, added);
  // another tool than 'zone' leaves no zone behind: it would not be the zone of the faces chosen now
  return { picked, hiddenZones, zone: state.tool === 'zone' ? zoneAfter(picked, state.zone, added, state.zonesByAxis, hiddenZones) : '' };
}

/** A zone taken out of the picture: its axis is no longer picked, and the zone of chosen faces is hidden. */
function dropZone(state: AppState, v: View, axis: string): Partial<AppState> {
  const zones = v.zones!;
  const picked = zones.picked.map(key), zonesByAxis = state.zonesByAxis.filter((a) => a !== axis);
  const hiddenZones = zonesOfFaces(zones.picked).has(axis) ? [...state.hiddenZones.filter((a) => a !== axis), axis] : state.hiddenZones;
  const marked = zones.zone ? key(zones.zone.axis) : '';
  return { picked, zonesByAxis, hiddenZones, zone: zoneAfter(picked, marked === axis ? '' : marked, undefined, zonesByAxis, hiddenZones) };
}

/** The families of zones that are open in the list, each with its crystal; which are open is not part of the state. */
const openFamilies = new Set<string>();
const familyKey = (state: AppState, family: string) => `${state.group} ${state.example || state.form} ${family}`;

const TOOL_NAMES: Record<Tool, string> = { zone: t('Zone', 'Zone'), angle: t('Winkel', 'Angle'), face: t('Fläche', 'Face') };
const TOOL_TIPS: Record<Tool, string> = {
  zone: t('Zonen: die aller gewählten Flächen miteinander, je mit Zonenkreis, Achse und Flächen.', 'Zones: those of all chosen faces with one another, with zone circle, axis and faces.'),
  angle: t('Den Winkel zwischen zwei Flächen messen.', 'Measure the angle between two faces.'),
  face: t('Flächen einzeln messen und das Stereogramm aufbauen.', 'Measure faces one by one and build up the stereogram.'),
};
const HINTS: Record<Tool, string> = {
  zone: t('Zwei Flächen am Kristall oder zwei Pole im Stereogramm antippen.', 'Tap two faces on the crystal or two poles in the stereogram.'),
  angle: t('Zwei Flächen am Kristall oder zwei Pole im Stereogramm antippen.', 'Tap two faces on the crystal or two poles in the stereogram.'),
  face: t('Fläche antippen: Ihr Pol kommt ins Stereogramm, mit φ und ρ wie am Goniometer.', 'Tap a face: its pole joins the stereogram, with φ and ρ as on a goniometer.'),
};

/** With a zone shown, what a further face does. */
const MORE_HINT = t('Jede weitere Fläche zeigt ihre Zonen mit allen gewählten; nochmals antippen nimmt sie zurück.', 'Each further face shows its zones with all chosen ones; tap it again to take it back.');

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
  button('tool-clear').addEventListener('click', () => {
    const tool = app.state().tool;
    // with 'angle' the zones picked by their axis are not in sight and stay
    app.change(tool === 'face' ? { measured: [], atFace: '' } : { picked: [], zone: '', hiddenZones: [], ...(tool === 'zone' && { zonesByAxis: [] }) });
  });
  button('tool-all').addEventListener('click', () => {
    const state = app.state(), zones = app.view().zones!;
    // those measured keep their place, the others follow, and the mark stays where it is
    if (state.tool === 'face') return app.change({ measured: [...state.measured, ...zones.faces.map(key).filter((f) => !state.measured.includes(f))], atFace: zones.current ? key(zones.current) : '' });
    const all = allZones(app.view());
    if (!all) return;
    const shown = showZones(state, app.view(), all);
    const picked = zones.picked.map(key);
    app.change({ ...shown, picked, zone: zoneAfter(picked, zones.zone ? key(zones.zone.axis) : '', undefined, shown.zonesByAxis, shown.hiddenZones) });
  });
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
    const zoneButton = target.closest<HTMLElement>('button[data-drop], button[data-family], button[data-current], button[data-zone]');
    if (zoneButton) {
      const { drop, family, current, zone } = zoneButton.dataset;
      if (drop) return app.change(dropZone(state, app.view(), drop));
      // opening or closing a family changes nothing in the picture
      if (family) {
        const k = familyKey(state, family);
        if (!openFamilies.delete(k)) openFamilies.add(k);
        return app.redraw();
      }
      // of the zones shown one is marked
      if (current) return app.change({ zone: current });
      // a zone of the list goes into the picture or out of it
      if (app.view().zones!.shown.some((z) => key(z.axis) === zone)) return app.change(dropZone(state, app.view(), zone!));
      return app.change({ ...showZones(state, app.view(), [zone!], true), zone });
    }
    const unmeasure = target.closest<HTMLElement>('button[data-unmeasure]')?.dataset.unmeasure;
    if (unmeasure) return app.change({ measured: state.measured.filter((f) => f !== unmeasure), atFace: state.atFace === unmeasure ? '' : state.atFace });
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
  const state = app.state(), measuring = state.tool === 'face';
  const taken = measuring ? state.measured : app.view().zones!.picked.map(key);
  const meant = tappedPole(there.map((p) => key(p.pole.hkl!)), taken, !measuring);
  return there.find((p) => key(p.pole.hkl!) === meant)!.pole.hkl!;
}

/** The state of the box under the drawings. */
export function syncMeasure(state: AppState, v: View) {
  const zones = v.zones;
  if (!zones) return;
  elements('#tools button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tool === state.tool)));
  $('tool-hint').textContent = state.tool === 'zone' && zones.picked.length > 1 ? MORE_HINT : HINTS[state.tool];
  const measuring = state.tool === 'face';
  const face = faceWith(v);
  const list = measuring ? zones.measured : zones.picked;
  const said = measuring
    ? t(`Gemessen <b>${list.length} von ${zones.faces.length}</b> Flächen`, `Measured <b>${list.length} of ${zones.faces.length}</b> faces`)
    // more than three do not fit into the line: then their number
    : list.length > 3 ? t(`Gewählt <b>${list.length} Flächen</b>`, `Chosen <b>${list.length} faces</b>`)
    : `${t('Gewählt', 'Chosen')} <b>${list.length ? list.map(face).join(', ') : '–'}</b>`;
  // a live region: written only on a change, or a screen reader says it again at every redraw
  const status = $('tool-state');
  if (status.dataset.html !== said) {
    status.innerHTML = said;
    status.dataset.html = said;
  }
  button('tool-all').hidden = state.tool === 'angle';
  button('tool-all').textContent = measuring ? t('Alle zeigen', 'Show all') : t('Alle Zonen', 'All zones');
  button('tool-all').disabled = measuring ? zones.measured.length === zones.faces.length : !allZones(v);
  button('tool-clear').textContent = measuring ? t('Von vorn', 'Start again') : t('Löschen', 'Clear');
  button('tool-clear').disabled = measuring ? !state.measured.length : !zones.picked.length && !zones.shown.length;
  // the faces as a list, for the keyboard and for faces that are hard to hit
  const select = selection('face-add');
  // an option holds text only: the bar of a negative index as a combining mark
  const text = (hkl: Vec3) => `(${v.written(hkl).map((x) => (x < 0 ? `${-x}\u0305` : String(x))).join('')})`;
  // those chosen or measured are marked, so that one can tell without the drawings what picking one does
  const marked = new Set(list.map(key));
  const options = `<option value="">${t('Fläche wählen …', 'Choose a face …')}</option>${zones.faces.map((f) => `<option value="${key(f)}">${marked.has(key(f)) ? '✓ ' : ''}${text(f)}</option>`).join('')}`;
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
  const shown = new Set(zones.shown.map((z) => key(z.axis)));
  const family = (f: ZoneFamily) => {
    const open = openFamilies.has(familyKey(state, key(f.name)));
    const n = f.zones.length, faces = f.zones[0].faces.length;
    const count = n === 1 ? t(`1 Zone · ${faces} Flächen`, `1 zone · ${faces} faces`) : t(`${n} Zonen · je ${faces} Flächen`, `${n} zones · ${faces} faces each`);
    return `<li><button type="button" class="family" data-family="${key(f.name)}" aria-expanded="${open}"><b>⟨${hklHTML(f.name)}⟩</b><span>${count}</span></button>${
      open ? `<div class="members">${f.zones.map((z) => `<button type="button" data-zone="${key(z.axis)}" aria-pressed="${shown.has(key(z.axis))}">${uvw(z.axis)}</button>`).join('')}</div>` : ''}</li>`;
  };
  return `<ul class="zonelist catalogue">${zones.families.map(family).join('')}</ul>`;
}

/** The measurements of the tool 'face', in the order of measuring. */
function measurements(v: View, head: (title: string) => string, normal: (hkl: Vec3) => Vec3): string {
  const zones = v.zones!, face = faceWith(v), current = zones.current;
  const purpose = `<p class="note">${t('Wie am Goniometer wird jede Fläche mit φ und ρ gemessen; so entsteht das Stereogramm Pol für Pol. Nochmals antippen markiert nur, die Reihenfolge bleibt.', 'As on a goniometer, each face is measured by φ and ρ; this builds up the stereogram pole by pole. Tapping again only marks it; the order stays.')}</p>`;
  if (!current) return `${head(t('Fläche', 'Face'))}<p class="note">${t('Noch keine Fläche gemessen.', 'No face measured yet.')}</p>${purpose}`;
  const a = angles(normal(current));
  const rows = zones.measured.map((f, i) => {
    const b = angles(normal(f));
    const remove = t(`Messung von (${v.written(f).join(' ')}) wegnehmen`, `Remove the measurement of (${v.written(f).join(' ')})`);
    return `<tr${key(f) === key(current) ? ' class="on"' : ''}><td class="num">${i + 1}</td><th scope="row"><button type="button" data-measured="${key(f)}" aria-current="${key(f) === key(current)}">${face(f)}</button></th><td class="num">${b.phi}</td><td class="num">${b.rho}</td><td><button type="button" class="drop" data-unmeasure="${key(f)}" aria-label="${remove}">×</button></td></tr>`;
  }).join('');
  const n = zones.measured.length, all = zones.faces.length;
  return `${head(`${t('Fläche', 'Face')} ${face(current)}`)}
    <dl class="facts">${fact('azimuth', t('Azimut φ', 'Azimuth φ'), a.phi)}${fact('polarDistance', t('Poldistanz ρ', 'Pole distance ρ'), a.rho)}</dl>
    <h3>${t(`Messprotokoll: ${n} von ${all} Flächen`, `Measurements: ${n} of ${all} faces`)}</h3>
    ${purpose}
    <div class="formscroll"><table class="formtab postab measured"><thead><tr><th scope="col">${t('Nr.', 'No.')}</th><th scope="col">${t('Fläche', 'Face')}</th><th scope="col">φ</th><th scope="col">ρ</th><td></td></tr></thead><tbody>${rows}</tbody></table></div>`;
}

/** The zones in the picture, the marked one with its data. */
function picture(v: View): string {
  const zones = v.zones!, face = faceWith(v), zone = zones.zone;
  const [a] = zones.picked;
  if (!zones.shown.length) {
    // without a list there is nothing to pick below
    const listed = zones.families.length > 0;
    const hint = zonesOfFaces(zones.picked).size
      ? t('Die Zonen der gewählten Flächen sind weggenommen. Eine Fläche ab- und wieder antippen bringt ihre Zonen zurück.', 'The zones of the chosen faces are taken away. Tapping a face off and on again brings its zones back.')
      : a ? (listed ? t(`Zu ${face(a)} eine zweite Fläche antippen oder unten eine Zone wählen.`, `Tap a second face for ${face(a)} or pick a zone below.`) : t(`Zu ${face(a)} eine zweite Fläche antippen.`, `Tap a second face for ${face(a)}.`))
      : listed ? t('Noch keine Zone. Zwei Flächen antippen oder unten eine Zone wählen.', 'No zone yet. Tap two faces or pick a zone below.')
      : t('Noch keine Zone. Zwei Flächen antippen.', 'No zone yet. Tap two faces.');
    return `<h3>${t('Im Bild', 'In the picture')} (0)</h3><p class="note">${hint}</p>`;
  }
  const data = (z: ShownZone) => {
    // the faces in the order whose product is the axis as written
    const order = z.by ? [z.by, [z.by[1], z.by[0]]].find(([p, q]) => key(zoneAxisOf(p, q) ?? []) === key(z.axis)) : undefined;
    return `<dl class="facts">
      ${fact('zoneAxis', t('Zonenachse', 'Zone axis'), order ? `${uvw(z.axis)} = ${three(order[0])} × ${three(order[1])}` : uvw(z.axis))}
      ${zones.angle === null ? '' : fact('normalAngle', t('Winkel der Normalen', 'Angle between the normals'), degrees(zones.angle))}
      ${fact('zoneFaces', t('Flächen in der Zone', 'Faces in the zone'), String(z.faces.length))}
    </dl><p class="facelist">${z.faces.map((f) => `<span>${face(f)}</span>`).join(' ')}</p>`;
  };
  const card = (z: ShownZone) => {
    const from = z.by ? t(`aus den Flächen ${face(z.by[0])} und ${face(z.by[1])}`, `from the faces ${face(z.by[0])} and ${face(z.by[1])}`) : t('direkt gewählt', 'picked directly');
    const remove = t(`Zone [${z.axis.join(' ')}] wegnehmen`, `Remove the zone [${z.axis.join(' ')}]`);
    return `<li class="zonecard${z === zone ? ' on' : ''}"><div class="cardhead"><button type="button" class="pickzone" data-current="${key(z.axis)}" aria-pressed="${z === zone}"><b>${uvw(z.axis)}</b><span>${from}</span></button><button type="button" class="drop" data-drop="${key(z.axis)}" aria-label="${remove}">×</button></div>${z === zone ? data(z) : ''}</li>`;
  };
  const hint = zones.shown.length > 1
    ? t('Antippen markiert eine Zone: Auf sie beziehen sich der dicke Kreis, der Blick «Zonenachse», Normalen und parallele Kanten. × nimmt eine Zone weg.', 'Tap a zone to mark it: the thick circle, the view “Zone axis”, normals and parallel edges belong to it. × takes a zone away.')
    : t('× nimmt die Zone weg.', '× takes the zone away.');
  return `<h3>${t('Im Bild', 'In the picture')} (${zones.shown.length})</h3><ul class="zonelist shownzones">${zones.shown.map(card).join('')}</ul><p class="note">${hint}</p>`;
}

/** The results of the tool as the key data; `crystal` says which crystal is measured. */
export function measureData(state: AppState, v: View, crystal: string): string {
  const zones = v.zones!;
  const face = faceWith(v);
  // a distorted crystal has the symmetry that the distortion leaves
  const lowered = v.distortion && !v.distortion.keeps ? v.distortion.symbol : '';
  const group = `${hmHTML(pointGroup(v.group.id).symbol)}${lowered ? ` → ${hmHTML(lowered)} (${t('verzerrt', 'distorted')})` : ''}`;
  const head = (title: string) => `<div class="info-head"><div class="hm-big">${title}</div><div class="hm-meta"><span>${crystal}</span><span>${t('Punktgruppe', 'point group')} ${group}</span></div></div>`;
  const normal = (hkl: Vec3) => v.crystal!.body.form.find((f) => key(f.hkl) === key(hkl))!.normal;
  if (state.tool === 'face') return measurements(v, head, normal);
  const [a, b] = zones.picked;
  if (state.tool === 'angle') {
    if (zones.angle === null) return `${head(t('Winkel', 'Angle'))}<p class="note">${a ? t(`Zu ${face(a)} eine zweite Fläche wählen.`, `Choose a second face for ${face(a)}.`) : t('Zwei Flächen wählen.', 'Choose two faces.')}</p>`;
    return `${head(t('Winkel', 'Angle'))}
      <dl class="facts">${fact('anglePair', t('Flächen', 'Faces'), `${face(a)}, ${face(b)}`)}${fact('normalAngle', t('Winkel der Normalen n', 'Angle between the normals n'), degrees(zones.angle))}${fact('interfacial', t('Flächenwinkel 180° − n', 'Angle between the faces 180° − n'), degrees(180 - zones.angle))}</dl>
      <p class="note">${t('Mit dem Wulffschen Netz: Netz drehen, bis beide Pole der oberen Halbkugel auf demselben Grosskreis liegen, dann die Grade dazwischen zählen. Liegt einer der beiden Pole auf der unteren Halbkugel, spiegelt man ihn an der Mitte und liest 180° − n ab; liegen beide unten, spiegelt man beide und liest n ab.', 'With the Wulff net: turn the net until two poles of the upper hemisphere lie on the same great circle, then count the degrees between them. If one of the two poles is on the lower hemisphere, mirror it through the centre and read 180° − n; if both are, mirror both and read n.')}</p>`;
  }
  // a face parallel to a chosen one fixes no zone with it and lies in the same zones
  const last = zones.picked[zones.picked.length - 1];
  const other = last && zones.picked.find((f) => f !== last && sameLine(normal(f), normal(last)));
  const parallel = !other ? ''
    : `<p class="note">${zonesOfFaces(zones.picked).size
      ? t(`${face(last)} ist parallel zu ${face(other)} und liegt in denselben Zonen wie diese.`, `${face(last)} is parallel to ${face(other)} and lies in the same zones.`)
      : t(`${face(other)} und ${face(last)} sind parallel und liegen in vielen Zonen zugleich. Eine Fläche wählen, die nicht parallel zu ${face(other)} ist.`, `${face(other)} and ${face(last)} are parallel and lie in many zones at once. Choose a face that is not parallel to ${face(other)}.`)}</p>`;
  return `${head(t('Zonen', 'Zones'))}${parallel}${picture(v)}
    <h3 class="cataloguehead">${t('Zonen dieses Kristalls', 'Zones of this crystal')}</h3>
    ${zones.families.length ? `<p class="note">${t('Antippen legt eine Zone ins Bild oder nimmt sie weg.', 'Tap a zone to put it into the picture or to take it away.')}</p>` : ''}
    ${familyList(state, v)}`;
}
