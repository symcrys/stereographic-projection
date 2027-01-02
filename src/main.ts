// Control of the app: state, controls, drawing of the stereogram and the key data.

import { initLanguage, searchWithoutLanguage, t } from '@symcrys/app-kit/js/language.js';
import { confirmTwice, plainSectionHeads } from '@symcrys/app-kit/js/menus.js';
import { initPhone } from '@symcrys/app-kit/js/phone.js';
import { initPortalLink } from '@symcrys/app-kit/js/portal.js';
import { initTheme, onThemeChange } from '@symcrys/app-kit/js/theme.js';
import { initHelp, placeHelp, setTip } from '@symcrys/app-kit/js/help.js';
import { $, button, download, element, elements, exportMenu, graphic, input_, insertVersion, limitEnterKey, offline, section, selection, toClipboard } from '@symcrys/app-kit/js/page.js';
// for the image export: the build inserts the addresses of the built font files
import sans400 from '@symcrys/app-kit/fonts/ibm-plex-sans-latin-400-normal.woff2?url';
import sans400italic from '@symcrys/app-kit/fonts/ibm-plex-sans-latin-400-italic.woff2?url';
import { crystalForms, faceNormalOf, symmetryDirections, formAt, formInSetting, formOfFace, freeParams, LATTICE_PARAMS, latticeDefaults, latticeParams, nearestCell, groupSymbols, MAX_SNAP, pointGroup, ratioSteps, settingsOf, snapPole, SYSTEMS, FREE_RANGE, LATTICE_RANGE, stretchDirections } from './core.ts';
import { faceWritten, habitOf } from './crystal.ts';
import { measureData, setUpMeasure, syncMeasure } from './measure.ts';
import { colors3dOf, colorsOf, contentOf, elementsShown, svgFile } from './content3d.ts';
import { exampleById, EXAMPLES, REFERENCES } from './examples.ts';
import { formName } from './form-names.ts';
import { setUpFrame } from './frame.ts';
import { setUpLearn } from './learn.ts';
import { setUpUnit } from './unit.ts';
import { experimentOf } from './units.ts';
import { phoneRedirect } from './phone-redirect.ts';
import { placeSetting, setUpPhoneView } from './phone-view.ts';
import { anglesOf, exampleOf, isDistorted, startPole, stateParams, newGroup, viewOf, viewsOf } from './scene.ts';
import { projectionsOf } from './projection.ts';
import { checkState, DEFAULT_STATE, DISTANCE_RANGE, FACTOR_RANGE, followLink, hashOf, RHO_STEP, STORAGE_KEY, stateOfHash, ZONE_VIEW } from './state.ts';
import { crossTransform, drawStereogram, project, symbolIcon, unproject, SIZE, CENTRE, RADIUS } from './stereogram.ts';
import { hklHTML, hmHTML, schoenfliesHTML, writtenIndices } from './text.ts';
import { faceUnit } from './face-unit.ts';
import { angleBetween, normalize, type Vec3 } from './vectors.ts';
import { HABIT_DRAWN, HABIT_TYPES, FACTS, FIG_TIPS, LABELS, PHONE_SECTIONS, PHONE_TIPS, SECTIONS, TIPS } from './help-texts.ts';
import type { FactKey } from './help-texts.ts';
import { OBLIQUE, View3D } from './view3d.ts';
import { VERSION } from './version.ts';
import { zoomDrawing, zoomScene } from './zoom.ts';

import type { AxisSymbol, CrystalFormKind, DirectionOp, GroupId, LatticeParam, PointGroup, System } from './core.ts';
import type { Combination, Crystal } from './crystal.ts';
import type { Example } from './examples.ts';
import type { View, ViewDirection } from './scene.ts';
import type { AppState } from './state.ts';
import type { Colors } from './stereogram.ts';
import type { Colors3d } from './view3d.ts';

initLanguage(); // before everything that reads or sets texts of the page
initPortalLink();
initTheme();
const phone = initPhone();
// A phone has no units (DESIGN.md, “Phone”): a link to one or to an experiment leads to its reading text in the notes
const away = phone ? phoneRedirect(location.hash, location.search) : null;
if (away) location.replace(away);
// “Try it in the app” of the help page. The address keeps the experiment only until it has started
const experiment = phone ? null : experimentOf(location.search);
if (experiment !== null) {
  const url = new URL(location.href);
  url.searchParams.delete('experiment');
  history.replaceState(history.state, '', url.pathname + url.search + url.hash);
}

// ------------------------------------------------------------------ state
/** Without `openForm`: without a link every visit starts with open forms open. */
function storedState(): AppState {
  try { return checkState({ ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'), openForm: true }); } catch { return { ...DEFAULT_STATE }; }
}
/**
 * A phone is for looking: of the tools of the zones it has the one for zones only, and it has the notes and the quiz in
 * place of “Learn”.
 */
const forDevice = (s: AppState): AppState => (phone ? { ...s, learn: false, unit: 0, tool: 'zone' } : s);
/** An address that names a unit and no state, e.g. “#unit=5”. */
const namesUnitOnly = (hash: string) => { const q = new URLSearchParams(hash.replace(/^#/, '')); return q.has('unit') && !q.has('m'); };
// the link takes precedence over the storage
const stored = storedState();
const fromLink = followLink(stored, location.hash);
let state: AppState = forDevice(fromLink ?? stored);
// only a link with a state: “#learn=1” stays as it is until something changes, so that a reload keeps the stored state
let writeLink = fromLink !== null && new URLSearchParams(location.hash.slice(1)).has('m');

function store() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* go on without storage */ }
  // opened without link: only a change writes one
  if (!writeLink) return;
  try { history.replaceState(history.state, '', location.pathname + location.search + hashOf(state)); } catch { /* embedded previews */ }
}

/** A new entry in the history. The present one gets the address of what it shows first, also if the app was opened
 *  without one: else “Back” would have nothing to return to. The next drawing rewrites the new entry. */
function newEntry() {
  writeLink = true;
  store();
  try { history.pushState(null, '', location.href); } catch { /* embedded previews */ }
}

function change(part: Partial<AppState>) {
  if (part.group && part.group !== state.group) part = newGroup(state, part.group, part);
  const crystal = (s: AppState) => `${s.group} ${s.form} ${s.example}`;
  const before = crystal(state);
  state = { ...state, ...part };
  // what was measured belongs to the crystal
  if (crystal(state) !== before) state = { ...state, picked: part.picked ?? [], zone: part.zone ?? '', zonesByAxis: part.zonesByAxis ?? [], hiddenZones: part.hiddenZones ?? [], measured: part.measured ?? [], atFace: part.atFace ?? '' };
  writeLink = true;
  schedule();
}
let pending = false;
/** Draw once per frame, however many changes arrive (dragging, sliders). */
function schedule() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => { pending = false; render(); });
}

/** Run `read` on an element with the light colours, for the image export also in dark mode. */
function inLight<T>(read: (el: Element) => T): T {
  const el = document.createElement('div');
  el.className = 'theme-light';
  document.body.append(el);
  const result = read(el);
  el.remove();
  return result;
}

// ------------------------------------------------------------------ choice of the group
const SYSTEM_NAMES: Record<System, string> = {
  triclinic: t('triklin', 'triclinic'), monoclinic: t('monoklin', 'monoclinic'), orthorhombic: t('orthorhombisch', 'orthorhombic'),
  tetragonal: 'tetragonal', trigonal: 'trigonal', hexagonal: 'hexagonal', cubic: t('kubisch', 'cubic'),
};
/** Label of a group: its symbol; the setting is shown by the switch beside the menu and in the key data. */
const groupLabel = (id: GroupId) => hmHTML(pointGroup(id).symbol);

// The picker names every point group once; a group with two settings keeps the one chosen last, and the monoclinic
// groups share their unique axis.
const chosen = new Map<string, GroupId>();
let uniqueAxis = 'b';
function remember(id: GroupId) {
  const g = pointGroup(id);
  if (g.system === 'monoclinic') uniqueAxis = id.slice(-1);
  else chosen.set(g.symbol, id);
}
function settingFor(symbol: string): GroupId {
  const all = settingsOf(symbol);
  return (pointGroup(all[0]).system === 'monoclinic' ? all.find((id) => id.endsWith(uniqueAxis)) : chosen.get(symbol)) ?? all[0];
}

// What tells the two settings of a group apart (tooltips of the switch). The directions are those of the positions
// of the Hermann-Mauguin symbol, ITA Vol. A, 2016, Table 2.1.3.1; unique axis b is the standard setting there.
const SETTING_TIPS: Partial<Record<GroupId, [string, string]>> = {
  '321': ['2-zählige Achsen entlang a₁, a₂, a₃.', '2-fold axes along a₁, a₂, a₃.'],
  '312': ['2-zählige Achsen zwischen den a-Achsen (um 30° gedreht).', '2-fold axes between the a axes (turned by 30°).'],
  '3m1': ['Spiegelebenen senkrecht zu a₁, a₂, a₃.', 'Mirror planes perpendicular to a₁, a₂, a₃.'],
  '31m': ['Spiegelebenen enthalten die a-Achsen (um 30° gedreht).', 'Mirror planes contain the a axes (turned by 30°).'],
  '-3m1': ['Spiegelebenen senkrecht zu a₁, a₂, a₃, 2-zählige Achsen entlang der a-Achsen.', 'Mirror planes perpendicular to a₁, a₂, a₃, 2-fold axes along the a axes.'],
  '-31m': ['Spiegelebenen enthalten die a-Achsen, 2-zählige Achsen dazwischen.', 'Mirror planes contain the a axes, 2-fold axes between them.'],
  '-42m': ['2-zählige Achsen entlang a und b, Spiegelebenen diagonal.', '2-fold axes along a and b, mirror planes diagonal.'],
  '-4m2': ['Spiegelebenen senkrecht zu a und b, 2-zählige Achsen diagonal.', 'Mirror planes perpendicular to a and b, 2-fold axes diagonal.'],
  '-6m2': ['Spiegelebenen senkrecht zu a₁, a₂, a₃.', 'Mirror planes perpendicular to a₁, a₂, a₃.'],
  '-62m': ['2-zählige Achsen entlang a₁, a₂, a₃.', '2-fold axes along a₁, a₂, a₃.'],
};
const AXIS_TIPS: Record<string, [string, string]> = {
  b: ['Eindeutige Achse b (Standard der International Tables): 2-zählige Achse bzw. Normale der Spiegelebene entlang b.', 'Unique axis b (the standard of the International Tables): 2-fold axis or normal of the mirror plane along b.'],
  c: ['Eindeutige Achse c: 2-zählige Achse bzw. Normale der Spiegelebene entlang c.', 'Unique axis c: 2-fold axis or normal of the mirror plane along c.'],
};

/** The switch between the settings, shown for a group that has two. */
function syncSettings() {
  if (phone) placeSetting(state.mode);
  const g = pointGroup(state.group);
  const all = settingsOf(g.symbol);
  $('setting-choice').hidden = all.length < 2 || !!exampleOf(state);
  const box = $('settings');
  const mono = g.system === 'monoclinic';
  box.classList.toggle('seg-text', mono);
  const html = all.length < 2 ? '' : all.map((id) => `<button type="button" data-g="${id}">${mono ? t(`Achse ${id.slice(-1)}`, `axis ${id.slice(-1)}`) : hmHTML(id)}</button>`).join('');
  // rebuild only on a change, so that the focus stays
  if (box.dataset.html !== html) {
    box.innerHTML = html;
    box.dataset.html = html;
    elements('#settings button').forEach((b) => {
      const tip = mono ? AXIS_TIPS[(b.dataset.g as GroupId).slice(-1)] : SETTING_TIPS[b.dataset.g as GroupId];
      if (tip) setTip(b, t(...tip));
    });
  }
  elements('#settings button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.g === state.group)));
}
/** Setting, where the class has more than one. */
function settingText(g: PointGroup) {
  if (g.system === 'monoclinic') return t(`Achse ${g.id.slice(-1)}`, `unique axis ${g.id.slice(-1)}`);
  return g.id !== g.symbol ? `${t('Aufstellung', 'setting')} ${hmHTML(g.id)}` : '';
}

function buildPicker() {
  $('picker').innerHTML = SYSTEMS.map((system) => `<div class="sysrow"><span class="sys">${SYSTEM_NAMES[system]}</span><div class="btns">${
    groupSymbols(system).map((symbol) => `<button class="pgb" type="button" data-symbol="${symbol}" aria-pressed="false">${hmHTML(symbol)}</button>`).join('')
  }</div></div>`).join('');
  elements('#picker .pgb').forEach((b) => b.addEventListener('click', () => {
    section('m-group').open = false;
    section('m-group').querySelector('summary')?.focus();
    change({ group: settingFor(b.dataset.symbol as string) });
  }));
}
function step(by: number) {
  const all = SYSTEMS.flatMap(groupSymbols);
  change({ group: settingFor(all[(all.indexOf(pointGroup(state.group).symbol) + by + all.length) % all.length]) });
}

// ------------------------------------------------------------------ choice of the form
/** The form that a crystal system starts with: of its group of highest symmetry, as in the app before. */
const SYSTEM_START: Record<System, [GroupId, string]> = {
  triclinic: ['-1', '1,1,1'], monoclinic: ['2/mb', '1,1,1'], orthorhombic: ['mmm', '1,1,1'], tetragonal: ['4/mmm', '1,0,1'],
  trigonal: ['-3m1', '1,0,1'], hexagonal: ['6/mmm', '1,0,1'], cubic: ['m-3m', '1,1,1'],
};
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const braces = (face: string, four: boolean) => `{${writtenIndices(face.split(',').map(Number), four).map((v) => hmHTML(String(v))).join('')}}`;
const examplesOf = (system: System) => EXAMPLES.filter((x) => pointGroup(x.group).system === system);
/** The state that shows an example crystal, with its own lattice and distances. */
const showExample = (x: Example): Partial<AppState> => ({ group: x.group, example: x.id, factors: [], exampleLattice: {}, distort: '', factor: 1, freeLattice: {} });
const showForm = (group: GroupId, form: string): Partial<AppState> => ({ group, form, example: '', factors: [], exampleLattice: {} });
/** What the menu of a crystal system offers: its example crystals, then all forms, group by group, each group in its chosen setting. */
const choicesOf = (system: System): Partial<AppState>[] => [
  ...examplesOf(system).map(showExample),
  ...groupSymbols(system).map(settingFor).flatMap((group) => crystalForms(group).map((f) => showForm(group, f.face))),
];

function buildSystems() {
  $('systems').innerHTML = SYSTEMS.map((system) => `<button type="button" class="button" data-system="${system}" aria-pressed="false">${capital(SYSTEM_NAMES[system])}</button>`).join('');
  elements('#systems button').forEach((b) => b.addEventListener('click', () => {
    section('m-system').open = false;
    section('m-system').querySelector('summary')?.focus();
    const [start, face] = SYSTEM_START[b.dataset.system as System];
    const group = settingFor(pointGroup(start).symbol);
    change(showForm(group, formInSetting(start, face, group)));
  }));
  $('form-picker').addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button[data-form], button[data-ex]');
    if (!b) return;
    section('m-form').open = false;
    section('m-form').querySelector('summary')?.focus();
    const example = exampleById(b.dataset.ex);
    change(example ? showExample(example) : showForm(b.dataset.g as GroupId, b.dataset.form as string));
  });
}

let formsShown = '';
/** The forms of the crystal system, one row for each of its point groups. */
function syncForms(v: View) {
  const system = v.group.system;
  const shown = groupSymbols(system).map(settingFor);
  // as in the drawings: a distortion that lowers the symmetry leaves three indices
  const four = state.fourIndices && !(v.distortion && !v.distortion.keeps);
  const built = `${shown.join()} ${four}`;
  if (formsShown !== built) {
    formsShown = built;
    const examples = examplesOf(system);
    const own = examples.length ? `<div class="sysrow examples"><span class="sys">${t('Beispiele', 'Examples')}</span><div class="btns">${
      examples.map((x) => `<button class="pgb" type="button" data-ex="${x.id}" aria-pressed="false">${t(...x.name)}</button>`).join('')
    }</div></div>` : '';
    $('form-picker').innerHTML = own + shown.map((id) => `<div class="sysrow"><span class="sys">${groupLabel(id)}</span><div class="btns">${
      crystalForms(id).map((f) => `<button class="pgb" type="button" data-g="${id}" data-form="${f.face}" aria-pressed="false">${formName(f)} ${braces(f.face, four && pointGroup(id).hexagonalAxes)}</button>`).join('')
    }</div></div>`).join('');
  }
  const example = exampleOf(state);
  elements('#form-picker button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ex ? b.dataset.ex === example?.id : !example && b.dataset.g === state.group && b.dataset.form === state.form)));
  elements('#systems button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.system === system)));
  $('system-now').textContent = capital(SYSTEM_NAMES[system]);
  // without the second name in brackets, which the menu and the key data give: the label has to fit one line
  if (v.crystal) {
    const x = v.crystal.example;
    $('form-now').innerHTML = x ? `${t(...x.name)}${x.formula ? ` (${x.formula})` : ''}` : `${groupLabel(state.group)} · ${formName(v.crystal.kind!).replace(/ \(.*\)$/, '')}`;
  }
}
function stepForm(by: number) {
  const list = choicesOf(pointGroup(state.group).system);
  const example = exampleOf(state);
  const at = list.findIndex((f) => (example ? f.example === example.id : !f.example && f.group === state.group && f.form === state.form));
  change(list[(at + by + list.length) % list.length]);
}

// ------------------------------------------------------------------ lattice and shape of the crystals
/** The sliders of b/a and c/a run over the positions of ratioSteps, so that 1 is not squeezed to one end. */
const isRatio = (k: LatticeParam): k is 'ba' | 'ca' => k === 'ba' || k === 'ca';
const RATIOS = { ba: ratioSteps('ba'), ca: ratioSteps('ca') };
const FREE_RATIOS = { ba: ratioSteps('ba', FREE_RANGE), ca: ratioSteps('ca', FREE_RANGE) };
/** The ratios of a distorted lattice reach further. */
const ratios = (k: 'ba' | 'ca') => (isDistorted(state) ? FREE_RATIOS : RATIOS)[k];
const nearestStep = (steps: number[], v: number) => steps.reduce((best, s, i) => (Math.abs(s - v) < Math.abs(steps[best] - v) ? i : best), 0);
function setParam(k: LatticeParam, value: number) {
  const system = pointGroup(state.group).system;
  const v = isRatio(k) ? ratios(k)[value] : nearestCell(stateParams(state, state.group), k, value);
  if (exampleOf(state)) change({ exampleLattice: { ...state.exampleLattice, [k]: v } });
  else if (state.distort === 'free') change({ freeLattice: { ...state.freeLattice, [k]: v } });
  else change({ lattices: { ...state.lattices, [system]: { ...state.lattices[system], [k]: v } } });
}
function bindShape() {
  for (const k of LATTICE_PARAMS) {
    input_(`lat-${k}`).addEventListener('input', () => setParam(k, Number(input_(`lat-${k}`).value)));
  }
  button('lattice-reset').addEventListener('click', () => {
    if (exampleOf(state)) return change({ exampleLattice: {} });
    const lattices = { ...state.lattices };
    delete lattices[pointGroup(state.group).system];
    change({ lattices, distort: '', factor: 1, freeLattice: {} });
  });
  selection('distort').addEventListener('change', () => {
    const distort = selection('distort').value;
    // all parameters free starts from the lattice shown, so that the crystal does not jump
    change({ distort, factor: 1, freeLattice: distort === 'free' ? stateParams(state, state.group) : {} });
  });
  input_('factor').addEventListener('input', () => change({ factor: Number(input_('factor').value) }));
  input_('size').addEventListener('input', () => change({ size: Number(input_('size').value) }));
  input_('distance').addEventListener('input', () => {
    const value = Number(input_('distance').value), example = exampleOf(state);
    if (!example) return change({ distance: value });
    const factors = example.forms.map((_, i) => (i === factorForm ? value : state.factors[i] ?? 1));
    change({ factors: factors.some((x) => x !== 1) ? factors : [] });
  });
  selection('factor-form').addEventListener('change', () => { factorForm = Number(selection('factor-form').value); schedule(); });
  selection('projection').addEventListener('change', () => change({ projection: selection('projection').value }));
  button('shape-reset').addEventListener('click', () => change(exampleOf(state) ? { size: DEFAULT_STATE.size, factors: [] } : { size: DEFAULT_STATE.size, distance: DEFAULT_STATE.distance }));
}
/** The form of an example whose distance the slider changes. */
let factorForm = 0;
let factorExample = '';
const formSwatch = (col: Colors, i: number) => col.forms[i % col.forms.length];
/** What the crystal system fixes in the lattice (ITA Vol. A, 2016, Table 3.1.2.2); trigonal with hexagonal axes. */
function fixedText(g: PointGroup) {
  const right = 'α = β = γ = 90°';
  switch (g.system) {
    case 'triclinic': return t('keine Einschränkung', 'no restrictions');
    case 'monoclinic': return g.id.endsWith('c') ? 'α = β = 90°' : 'α = γ = 90°';
    case 'orthorhombic': return right;
    case 'tetragonal': return `a = b, ${right}`;
    case 'trigonal':
    case 'hexagonal': return 'a = b, α = β = 90°, γ = 120°';
    case 'cubic': return `a = b = c, ${right}`;
  }
}
/** The choice of the distortion: none, all parameters free, or a stretching along a direction of the system. */
let distortSystem = '';
function syncDistortion(v: View) {
  const example = !!v.crystal?.example;
  if (distortSystem !== v.group.system) {
    distortSystem = v.group.system;
    selection('distort').innerHTML = [
      ['', t('Keine Verzerrung', 'No distortion')],
      ...stretchDirections(state.group).map((d) => [d.id, `${t('Strecken', 'Stretch')} ∥ [${d.id}] ${d.family}`]),
      ['free', t('Alle Parameter frei', 'All parameters free')],
    ].map(([value, text]) => `<option value="${value}">${text}</option>`).join('');
  }
  selection('distort').hidden = example;
  selection('distort').value = state.distort;
  const stretching = !example && !!state.distort && state.distort !== 'free';
  $('factor-range').hidden = !stretching;
  button('lattice-reset').hidden = stretching;
  input_('factor').value = String(state.factor);
  $('factor-out').textContent = state.factor.toFixed(2);
}
/** The name of the projection direction of a state: a direction of the cubic system, else a crystal axis. */
function projectionName(g: PointGroup, id: string): string {
  if (g.system === 'cubic') return `[${id || '001'}]`;
  if (!id) return 'c';
  return g.hexagonalAxes ? { a: 'a₁', b: 'a₂' }[id as 'a' | 'b'] : id;
}
const narrowScreen = matchMedia('(max-width: 359px)');
narrowScreen.addEventListener('change', () => schedule());
let projectionsShown = '';
function syncProjection(v: View) {
  const g = v.group, select = selection('projection');
  // a phone (in the corner of the drawing) and the narrowest windows have room for the sign only
  const word = phone || narrowScreen.matches ? '' : `${t('Projektion', 'Projection')} `;
  const key = `${g.system} ${g.hexagonalAxes} ${word}`;
  if (projectionsShown !== key) {
    projectionsShown = key;
    select.innerHTML = ['', ...projectionsOf(g.system).map((p) => p.id)]
      .map((id) => `<option value="${id}">${word}∥ ${projectionName(g, id)}</option>`).join('');
  }
  select.value = state.projection;
}
function syncShape(v: View) {
  const example = v.crystal?.example;
  syncDistortion(v);
  const params = stateParams(state, state.group), free = freeParams(state.group), start = example ? latticeParams(state.group, example.lattice) : latticeDefaults(state.group);
  for (const k of LATTICE_PARAMS) {
    const input = input_(`lat-${k}`);
    const distorted = isDistorted(state);
    input.disabled = distorted ? state.distort !== 'free' : !free.includes(k);
    // the range before the value, which the browser would else cut to the old one
    if (isRatio(k)) input.max = String(ratios(k).length - 1);
    else [input.min, input.max] = (distorted ? FREE_RANGE : LATTICE_RANGE)[k].map(String);
    input.value = String(isRatio(k) ? nearestStep(ratios(k), params[k]) : params[k]);
    const text = isRatio(k) ? params[k].toFixed(2) : `${Math.round(params[k])}°`;
    $(`lat-${k}-out`).textContent = text;
    input.setAttribute('aria-valuetext', text);
  }
  $('lattice-fixed').textContent = isDistorted(state) ? '' : fixedText(v.group);
  button('lattice-reset').disabled = !isDistorted(state) && free.every((k) => Math.abs(params[k] - start[k]) < 1e-6);
  input_('size').value = String(state.size);
  $('size-out').textContent = state.size.toFixed(2);
  syncDistance(v);
}
/** The slider of the distance: of the faces that close an open form, or of one form of an example. */
function syncDistance(v: View) {
  const example = v.crystal?.example ?? null;
  const slider = input_('distance');
  $('factor-pick').hidden = !example;
  const [min, max] = example ? FACTOR_RANGE : DISTANCE_RANGE;
  // the range before the value, which the browser would else cut to the old one
  Object.assign(slider, { min: String(min), max: String(max), step: example ? '0.01' : '0.05' });
  if (example) {
    if (factorExample !== example.id) {
      factorExample = example.id;
      factorForm = 0;
    }
    const options = example.forms.map((f, i) => `<option value="${i}">{${v.written(f.hkl).join('').replace(/-(\d)/g, '$1\u0305')}} ${formName(formOfFace(example.group, f.hkl)).replace(/ \(.*/, '')}</option>`).join('');
    if (selection('factor-form').dataset.html !== options) {
      selection('factor-form').innerHTML = options;
      selection('factor-form').dataset.html = options;
    }
    selection('factor-form').value = String(factorForm);
    $('factor-swatch').style.background = formSwatch(colorsOf(document.body), factorForm);
    const value = state.factors[factorForm] ?? 1;
    slider.disabled = false;
    slider.value = String(value);
    $('distance-out').textContent = value.toFixed(2);
    button('shape-reset').disabled = state.size === DEFAULT_STATE.size && !state.factors.length;
    return;
  }
  factorExample = '';
  slider.disabled = !v.crystal?.body.adjustable;
  slider.value = String(state.distance);
  $('distance-out').textContent = state.distance.toFixed(2);
  button('shape-reset').disabled = state.size === DEFAULT_STATE.size && state.distance === DEFAULT_STATE.distance;
}

// ------------------------------------------------------------------ controls
const SWITCHES = {
  'opt-elements': 'elements', 'opt-object': 'object', 'opt-poles': 'poles', 'opt-hands': 'hands', 'opt-colors': 'dirColors',
  'opt-axes': 'axes', 'opt-wulff': 'wulff', 'opt-indices': 'indices', 'opt-sphere': 'sphere', 'opt-globe': 'globe', 'opt-plane': 'plane', 'opt-rays': 'rays',
  'opt-facenormals': 'faceNormals', 'opt-pattern': 'facePattern', 'opt-fourindex': 'fourIndices',
} as const;

/** The switch of the symmetry elements has its own field among the zones, where they are off at the start. */
const fieldOf = (field: (typeof SWITCHES)[keyof typeof SWITCHES]) => (field === 'elements' && state.mode === 'zones' ? 'zoneElements' : field);

/**
 * The change to the mode of the zones: where no crystal has been chosen yet, galena, which has many zones. A form shown
 * in the mode of the forms is a chosen crystal, even if it is the one of the start.
 */
function toZones(): Partial<AppState> {
  const untouched = state.mode !== 'forms' && !state.example && state.group === DEFAULT_STATE.group && state.form === DEFAULT_STATE.form;
  return untouched ? { mode: 'zones', ...showExample(exampleById('galena')!) } : { mode: 'zones' };
}

function bindControls() {
  for (const [id, field] of Object.entries(SWITCHES)) input_(id).addEventListener('change', () => change({ [fieldOf(field)]: input_(id).checked }));
  input_('wulff-rot').addEventListener('input', () => change({ wulffRot: Number(input_('wulff-rot').value) }));
  input_('pole-rho').addEventListener('input', () => change({ theta: Number(input_('pole-rho').value) }));
  input_('pole-az').addEventListener('input', () => change({ az: Number(input_('pole-az').value) % 360 }));
  $('settings').addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button[data-g]');
    if (b) change({ group: b.dataset.g as GroupId });
  });
  button('tab-group').addEventListener('click', () => change({ mode: 'group' }));
  button('tab-forms').addEventListener('click', () => change({ mode: 'forms' }));
  button('tab-zones').addEventListener('click', () => change(toZones()));
  button('form-back').addEventListener('click', () => stepForm(-1));
  button('form-forward').addEventListener('click', () => stepForm(1));
  button('group-back').addEventListener('click', () => step(-1));
  button('group-forward').addEventListener('click', () => step(1));
  // the initial settings include the settings of the groups not shown
  confirmTwice(button('reset-all'), () => t('Alles zurücksetzen?', 'Reset all?'), () => { chosen.clear(); uniqueAxis = 'b'; change({ ...DEFAULT_STATE, mode: state.mode, lastUnit: state.lastUnit, unit: state.unit }); if (state.mode === 'zones') change(toZones()); turnTo(0); drawingZoom?.reset(); });
  button('tool-snap').addEventListener('click', () => change({ snap: !state.snap }));
  button('tool-unit').addEventListener('click', () => change({ faceUnit: !state.faceUnit }));
  button('tool-open').addEventListener('click', () => change({ openForm: !state.openForm }));
  button('tool-bare').addEventListener('click', () => change({ bare: !state.bare }));
}

const degrees = (x: number) => `${x < 0 ? '−' : ''}${Math.abs(x).toFixed(1)}°`;

function syncControls(v: View) {
  for (const [id, field] of Object.entries(SWITCHES)) input_(id).checked = state[fieldOf(field)];
  input_('wulff-rot').value = String(state.wulffRot);
  input_('wulff-rot').disabled = !state.wulff;
  $('wulff-rot-out').textContent = degrees(state.wulffRot);
  const forms = state.mode !== 'group';
  for (const mode of ['group', 'forms', 'zones']) button(`tab-${mode}`).setAttribute('aria-selected', String(state.mode === mode));
  input_('opt-poles').disabled = !forms && !state.object;
  input_('opt-hands').disabled = !(state.object && state.poles);
  input_('opt-indices').disabled = !state.poles;
  input_('opt-facenormals').disabled = !state.poles;
  $('row-fourindex').hidden = !v.group.hexagonalAxes;
  // a distortion that lowers the symmetry leaves three
  input_('opt-fourindex').disabled = !!v.distortion && !v.distortion.keeps;
  // an example brings its setting, which is no choice of the user (also while the group of an example is kept)
  if (!state.example) remember(state.group);
  syncSettings();
  syncForms(v);
  syncShape(v);
  syncProjection(v);
  // only an open form is closed by further faces
  button('tool-open').hidden = !v.crystal?.body.closing.length;
  button('tool-open').setAttribute('aria-pressed', String(state.openForm));
  button('tool-bare').setAttribute('aria-pressed', String(state.bare));
  button('tool-snap').setAttribute('aria-pressed', String(state.snap));
  button('tool-unit').setAttribute('aria-pressed', String(state.faceUnit));
  button('tool-snap').disabled = !(state.object && state.poles);
  syncMeasure(state, v);
  // the starting pole as placed on its elements; at the north and south pole there is no azimuth to show. The ρ
  // slider runs from the north pole over the equator to the south pole
  const shown = anglesOf(v.site.p);
  const lower = state.theta > 90 + 1e-9;
  const atPole = shown.theta < 1e-6 || shown.theta > 180 - 1e-6;
  input_('pole-rho').value = String(Math.round(state.theta / RHO_STEP) * RHO_STEP);
  input_('pole-az').value = String(Math.round(state.az * 2) / 2);
  input_('pole-rho').disabled = input_('pole-az').disabled = !state.object;
  // “−0.0°” is the south pole
  const rhoText = `${lower ? '−' : ''}${Math.abs(lower ? shown.theta - 180 : shown.theta).toFixed(1)}°`;
  $('pole-rho-out').textContent = rhoText;
  // the slider counts from the north pole; a screen reader says ρ
  input_('pole-rho').setAttribute('aria-valuetext', rhoText);
  $('pole-az-out').textContent = degrees(atPole ? state.az : shown.az);
  elements('#picker .pgb').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.symbol === pointGroup(state.group).symbol)));
  $('group-now').innerHTML = groupLabel(state.group);
  element('#m-group > summary', HTMLElement).setAttribute('aria-label', `${t('Punktgruppe', 'Point group')} ${pointGroup(state.group).symbol}`);
}

// ------------------------------------------------------------------ legend and key data
const dot = (color: string, open = false) => `<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="${open ? 4.5 : 3.5}" fill="${open ? 'none' : color}" stroke="${color}" stroke-width="1.5"/></svg>`;

function legend(v: View, col: Colors) {
  const items: string[] = [];
  if (v.crystal) {
    // the forms of an example by their colours; the key data give their names
    const swatch = (i: number, hkl: number[]) => `<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><rect x="1" y="1" width="10" height="10" rx="2" fill="${formSwatch(col, i)}"/></svg><span>{${hklHTML(v.written(hkl))}}</span>`;
    if (v.crystal.example) {
      v.crystal.body.forms.forEach((f, i) => { if (f.present) items.push(swatch(i, f.hkl)); });
    } else if (v.crystal.parts.length > 1) v.crystal.parts.forEach((faces, i) => items.push(swatch(i, faceWritten(faces))));
    if (state.poles || v.zones) items.push(`${dot(col.ink)}${t('obere Halbkugel', 'upper hemisphere')}`, `${dot(col.ink, true)}${t('untere Halbkugel', 'lower hemisphere')}`);
    if (v.scene.zones) items.push(`<svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><path d="M1 6H17" stroke="${col.accent}" stroke-width="3" stroke-linecap="round"/></svg>${v.scene.zones.length > 1 ? t('Zonenkreise', 'zone circles') : t('Zonenkreis', 'zone circle')}`);
    if (v.scene.zoneAxes) items.push(`<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2L10 10M2 10L10 2" stroke="${col.accent}" stroke-width="2" stroke-linecap="round"/></svg>${v.scene.zoneAxes.length > 1 ? t('Zonenachsen', 'zone axes') : t('Zonenachse', 'zone axis')}`);
    if (v.crystal.body.closing.length && !state.openForm) items.push(`<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="2" y="2" width="10" height="10" fill="${col.muted}" fill-opacity="0.45" stroke="${col.ink}"/></svg>${t('grau: nur zum Schliessen', 'grey: only closes the body')}`);
  } else if (state.object && state.poles) {
    items.push(`${dot(col.ink)}${t('obere Halbkugel', 'upper hemisphere')}`, `${dot(col.ink, true)}${t('untere Halbkugel', 'lower hemisphere')}`);
    if (state.hands) {
      items.push(`${dot(col.upper)}${t('Ausgangshändigkeit', 'original handedness')}`, `${dot(col.accent2)}${t('gespiegelt', 'mirrored')}`);
      if (v.poles.some((p) => p.mixed)) items.push(`${dot(col.muted)}${t('beide übereinander', 'both on top of each other')}`);
    }
  }
  if (!v.crystal && state.object && state.poles) {
    const above = v.poles.filter((a) => a.p[2] > 1e-9);
    if (v.poles.some((a) => a.p[2] < -1e-9 && above.some((b) => Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]) < 1e-6))) {
      items.push(`<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.5" fill="none" stroke="${col.ink}" stroke-width="1.5"/><circle cx="6" cy="6" r="2" fill="${col.ink}"/></svg>${t('oben und unten übereinander', 'upper and lower on top of each other')}`);
    }
    items.push(`<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5.5" fill="none" stroke="${col.ink}" stroke-width="1.3" stroke-dasharray="2.2 1.8"/><circle cx="7" cy="7" r="2" fill="${col.ink}"/></svg>${t('Ausgangspol', 'starting pole')}`);
  }
  if (((!v.zones && state.elements) || elementsShown(state)) && v.group.centrosymmetric) items.push(`<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="3.6" fill="${col.paper}" stroke="${col.ink}" stroke-width="1.3"/></svg>${t('Inversionszentrum', 'inversion centre')}`);
  if ((v.scene.mirrors.length || elementsShown(state)) && v.group.mirrors.length) items.push(`<svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><path d="M1 6H17" stroke="${col.ink}" stroke-width="3" stroke-linecap="round"/></svg>${t('Spiegelebene', 'mirror plane')}`);
  if (v.scene.areas) {
    const where = faceUnit(v.group.id).both ? t('asymmetrische Flächeneinheit (oben und unten)', 'asymmetric face unit (above and below)') : t('asymmetrische Flächeneinheit (oben)', 'asymmetric face unit (above)');
    items.push(`<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="1" y="1" width="12" height="12" rx="2" fill="${col.accent}" fill-opacity="0.3" stroke="${col.accent}"/></svg>${where}`);
  }
  $('legend').innerHTML = items.map((i) => `<span class="lg">${i}</span>`).join('');
}

/** One entry of the key data, with its explanation (help-texts.ts). */
const fact = (key: FactKey, name: string, value: string, wide = false) => `<div${wide ? ' class="wide"' : ''} data-fact="${key}" data-tip="${FACTS[key].tip}"><dt>${name}</dt><dd>${value}</dd></div>`;

const yesno = (v: boolean) => (v ? t('ja', 'yes') : t('nein', 'no'));
function axisText(symbol: AxisSymbol, n: number) {
  const order = Math.abs(Number(symbol));
  const inversion = symbol.startsWith('-');
  return inversion
    ? `${n} ${t(`Inversionsachse${n > 1 ? 'n' : ''}`, `rotoinversion ${n > 1 ? 'axes' : 'axis'}`)} ${hmHTML(symbol)}`
    : `${n} × ${t(`${order}-zählige Drehachse`, `${order}-fold rotation axis`)}`;
}
const mirrorIcon = (color: string) => `<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M3 19L19 3" stroke="${color}" stroke-width="3" stroke-linecap="round"/></svg>`;

/** The pattern of symcrys, e.g. 'h,0,-h,l'; with hexagonal axes without the redundant third index, as the faces are named. */
const patternText = (pattern: string, four = false) => {
  const parts = pattern.split(',');
  if (parts.length === 4 && !four) parts.splice(2, 1);
  return parts.join('');
};
const patternHTML = (pattern: string, four = false) => patternText(pattern, four).replace(/-(\d?[a-z]|\d)/g, '<span class="ov">$1</span>');

/** What a distortion leaves of the point group, and the forms into which the form falls apart. */
function distortionData(v: View, kind: CrystalFormKind, parts: number[][][], col: Colors) {
  const d = v.distortion;
  if (!d) return '';
  const title = `<h3>${t('Verzerrung', 'Distortion')}</h3>`;
  if (d.keeps) {
    return `${title}<p class="note">${state.distort !== 'free' && state.factor === 1
      ? t('Faktor 1: unverzerrt. Mit dem Faktor wird der Kristall entlang der gewählten Richtung gestreckt oder gestaucht.', 'Factor 1: not distorted. The factor stretches or compresses the crystal along the direction chosen.')
      : t('Die Verzerrung erhält die Punktgruppe.', 'The distortion keeps the point group.')}</p>`;
  }
  const rows = parts.map((faces, i) => `<li>${parts.length > 1 ? `<i class="sw" style="background:${formSwatch(col, i)}"></i>` : ''}{${hklHTML(v.written(faceWritten(faces)))}}, ${faces.length} ${faces.length > 1 ? t('Flächen', 'faces') : t('Fläche', 'face')}</li>`).join('');
  return `${title}<p><strong>${t('Symmetrie erniedrigt', 'Symmetry lowered')}: ${hmHTML(v.group.symbol)} → ${hmHTML(d.symbol)}</strong></p>
    <p class="note">${parts.length > 1
    ? t(`Die Form {${hklHTML(v.written(kind.hkl))}} zerfällt in ${parts.length} Formen:`, `The form {${hklHTML(v.written(kind.hkl))}} splits into ${parts.length} forms:`)
    : t(`Die Form {${hklHTML(v.written(kind.hkl))}} bleibt eine Form der übrigen Symmetrie:`, `The form {${hklHTML(v.written(kind.hkl))}} stays one form of the symmetry left:`)}</p><ul class="partlist">${rows}</ul>`;
}

function formData(v: View, kind: CrystalFormKind, body: Crystal, parts: number[][][], col: Colors) {
  const g = v.group;
  const closing = body.closing.map((f) => `${formName(f)} {${hklHTML(v.written(f.hkl))}}`).join(', ');
  $('info').innerHTML = `
    <div class="info-head"><div class="hm-big">{${hklHTML(v.written(kind.hkl))}}</div>
      <div class="hm-meta"><span>${formName(kind)}</span><span>${t('Punktgruppe', 'point group')} ${hmHTML(g.symbol)} · ${SYSTEM_NAMES[g.system]}${settingText(g) ? ` · ${settingText(g)}` : ''}</span></div></div>
    ${distortionData(v, kind, parts, col)}
    ${v.distortion && !v.distortion.keeps ? `<h3>${t('Unverzerrte Form', 'Form without distortion')}</h3>` : ''}
    <dl class="facts">
      ${fact('indices', t('Indizes der Form', 'Indices of the form'), `{${patternHTML(kind.pattern, v.written(kind.hkl).length === 4)}}`)}
      ${fact('faces', t('Flächen', 'Faces'), String(kind.faces))}
      ${fact('faceSym', t('Flächensymmetrie', 'Face symmetry'), hmHTML(kind.faceSymmetry))}
      ${fact('eigen', t('Eigensymmetrie', 'Eigensymmetry'), hmHTML(kind.eigensymmetry))}
      ${fact('position', t('Lage', 'Position'), `${kind.general ? t('allgemein', 'general') : t('speziell', 'special')} (${kind.faces} <i>${kind.letter}</i>)`)}
      ${fact('closed', t('Geschlossen', 'Closed'), yesno(!body.closing.length))}
      ${body.closing.length && !state.openForm ? fact('closing', t('In der Zeichnung geschlossen durch', 'Closed in the drawing by'), closing, true) : ''}
    </dl>`;
}

/** A text of an example: its form symbols in braces set as such. */
const exampleText = (text: readonly [string, string], v: View) => t(...text).replace(/\{(-?\d+),(-?\d+),(-?\d+)\}/g, (_, h, k, l) => `{${hklHTML(v.written([+h, +k, +l]))}}`);
const HABIT_NAMES = {
  isometric: t('isometrisch', 'isometric'), prismatic: t('prismatisch oder nadelig', 'prismatic or acicular'), planar: t('planar oder taflig', 'planar or tabular'),
};

function exampleData(v: View, example: Example, body: Combination, col: Colors) {
  const g = v.group;
  const rows = body.forms.map((f, i) => {
    const kind = formOfFace(example.group, f.hkl);
    return `<tr${f.present ? '' : ' class="gone"'}><td><i class="sw" style="background:${formSwatch(col, i)}"></i>${formName(kind)}</td><td>{${hklHTML(v.written(f.hkl))}}</td><td class="num">${
      f.present < f.faces ? t(`${f.present} von ${f.faces}`, `${f.present} of ${f.faces}`) : f.faces}</td><td>${hmHTML(kind.eigensymmetry)}</td></tr>`;
  }).join('');
  const habit = habitOf(body.faces);
  const number = (x: number) => t(x.toFixed(2).replace('.', ','), x.toFixed(2));
  $('info').innerHTML = `
    <div class="info-head"><div class="hm-big ex-name">${t(...example.name)}</div>
      <div class="hm-meta"><span>${example.formula ? `${example.formula} · ` : ''}${SYSTEM_NAMES[g.system]}</span><span>${t('Punktgruppe', 'point group')} ${hmHTML(g.symbol)}${settingText(g) ? ` · ${settingText(g)}` : ''}</span></div></div>
    <h3>${t('Kombination von Formen (Tracht)', 'Combination of forms')}</h3>
    <div class="formscroll" tabindex="0" role="region" aria-label="${t('Formen', 'Forms')}"><table class="formtab"><thead><tr>
      <th>${t('Form', 'Form')}</th><th>${t('Symbol', 'Symbol')}</th><th>${t('Flächen', 'Faces')}</th><th>${t('Eigen&shy;symmetrie', 'Eigen&shy;symmetry')}</th></tr></thead><tbody>${rows}</tbody></table></div>
    ${body.forms.some((f) => f.present < f.faces) ? `<p class="note">${t('Grau: Die Form ist bei diesen Abständen ganz weggeschnitten; „x von y“: einzelne Flächen fehlen.', 'Grey: the form is cut away completely at these distances; “x of y”: single faces are missing.')}</p>` : ''}
    <dl class="facts">
      ${fact('total', t('Flächen insgesamt', 'Faces in all'), String(body.faces.length))}
      ${fact('habit', t('Habitus', 'Habit'), `${HABIT_NAMES[habit.type]} <span class="muted">(L₁ : L₂ : L₃ = 1 : ${number(habit.ratios[0])} : ${number(habit.ratios[1])})</span>`, true)}
    </dl>
    ${exampleText(example.note, v).split('\n\n').map((p) => `<p class="note">${p}</p>`).join('')}
    <p class="note">${HABIT_TYPES} ${HABIT_DRAWN}</p>
    <h3>${t('Literatur', 'References')}</h3>
    <ul class="refs">${example.refs.map((key) => `<li>${exampleText(REFERENCES[key], v)}</li>`).join('')}</ul>`;
}

/** Which crystal the tools measure: the example, or the form. */
function crystalName(v: View) {
  const example = v.crystal!.example;
  if (example) return `${t(...example.name)}${example.formula ? ` · ${example.formula}` : ''}`;
  const kind = v.crystal!.kind!;
  return `{${hklHTML(v.written(kind.hkl))}} ${formName(kind)}`;
}

function keyData(v: View, col: Colors) {
  if (v.zones) {
    const info = $('info');
    // a button of the list keeps the focus; after a × the entry that moved into its place takes it, not the × itself,
    // so that a second press of Enter takes nothing else away
    const active = info.contains(document.activeElement) ? document.activeElement as HTMLElement : undefined;
    const { family, zone, measured, current, drop, unmeasure } = active?.dataset ?? {};
    const name = active?.closest('li')?.querySelector<HTMLElement>('button[data-family]')?.dataset.family;
    const kind = drop ? 'current' : unmeasure ? 'measured' : '';
    const at = kind ? [...info.querySelectorAll(drop ? '[data-drop]' : '[data-unmeasure]')].indexOf(active!) : -1;
    const refocus = [family && `[data-family="${family}"]`, zone && `[data-zone="${zone}"]`, measured && `[data-measured="${measured}"]`, current && `[data-current="${current}"]`, name && `[data-family="${name}"]`].filter(Boolean) as string[];
    info.innerHTML = measureData(state, v, crystalName(v));
    placeHelp();
    const neighbours = kind ? info.querySelectorAll<HTMLElement>(`[data-${kind}]`) : undefined;
    // with nothing left there, the list of the faces below the drawings
    const target = kind ? neighbours![Math.min(at, neighbours!.length - 1)] ?? $('face-add') : refocus.map((s) => info.querySelector<HTMLElement>(s)).find(Boolean);
    if (target) {
      target.focus({ preventScroll: true });
      // what has the focus stays in sight, also when the entries above it have grown
      target.scrollIntoView({ block: 'nearest' });
    }
    return;
  }
  const g = v.group;
  if (v.crystal?.example) return exampleData(v, v.crystal.example, v.crystal.body, col);
  if (v.crystal && !v.crystal.example) { formData(v, v.crystal.kind, v.crystal.body, v.crystal.parts, col); return; }
  const color = (position: number) => (state.dirColors ? col.dir[position] : col.ink);
  const full = g.full.split(' ').map((part, i) => (state.dirColors && part !== '1' && g.directions[i]
    ? `<span style="color:${col.dir[i]}">${hmHTML(part)}</span>` : hmHTML(part))).join('&#8239;');
  // positions without a symbol and without elements (e.g. ⟨100⟩ in 4) are left out
  const rows = g.directions.filter((d) => d.symbol !== null || d.axes.length || d.mirrors.length).map((d) => {
    const items: string[] = [];
    const counts = new Map<AxisSymbol, number>();
    for (const a of d.axes) counts.set(a.symbol, (counts.get(a.symbol) ?? 0) + 1);
    for (const [symbol, n] of counts) items.push(`<li>${symbolIcon(symbol, color(d.position), col.paper)}<span>${axisText(symbol, n)}</span></li>`);
    const m = d.mirrors.length;
    if (m) items.push(`<li>${mirrorIcon(color(d.position))}<span>${m} ${t(`Spiegelebene${m > 1 ? 'n' : ''} ⊥ dazu`, `mirror plane${m > 1 ? 's ⊥ to them' : ' ⊥ to it'}`)}</span></li>`);
    if (!items.length) items.push(`<li class="muted">${t('keine Symmetrieelemente', 'no symmetry elements')}</li>`);
    const n = d.dirs.length;
    return `<div class="dirrow" style="--dc:${color(d.position)}"><div class="dirhead"><span class="dirlab">${d.label}</span>${d.symbol ? `<span class="dirhm">${hmHTML(d.symbol)}</span>` : ''}<span class="muted">${n > 1 ? t(`${n} <span class="eq">äquivalente </span>Richtungen`, `${n} <span class="eq">equivalent </span>directions`) : t('1 Richtung', '1 direction')}</span></div><ul>${items.join('')}</ul></div>`;
  });
  const centre = g.centrosymmetric ? `<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="4.5" fill="${col.paper}" stroke="${col.ink}" stroke-width="1.4"/></svg><span>${t('Inversionszentrum', 'inversion centre')} ${hmHTML('-1')}</span>` : '';
  if (g.order === 1) rows.push(`<div class="dirrow"><ul><li>${t('nur die Identität', 'only the identity')} 1</li></ul></div>`);
  // under the drawings where there is room (the inversion centre then stands beside the title), else with the key data
  const boxed = document.body.classList.contains('boxed');
  if (!boxed && centre) rows.push(`<div class="dirrow"><ul><li>${centre}</li></ul></div>`);
  const elementsTitle = t('Symmetrieelemente nach Blickrichtung', 'Symmetry elements by viewing direction');
  const list = rows.length ? `<div class="dirlist">${rows.join('')}</div>` : '';
  $('elements-box').innerHTML = boxed ? `<div class="boxhead"><h2>${elementsTitle}</h2>${centre ? `<span class="centre">${centre}</span>` : ''}</div>${list}` : '';
  const special = v.site.stabiliser > 1;
  const n = v.site.multiplicity;
  const position = `${special ? t('speziell', 'special') : t('allgemein', 'general')} (${n} <i>${v.site.letter}</i>, ${t('Lagesymmetrie', 'site symmetry')} ${hmHTML(v.site.symbol)})`;
  const lower = v.poles.filter((p) => p.p[2] < -1e-9).length;
  const note = !state.object ? '' : special
    ? t(`${v.site.stabiliser} der ${g.order} Operationen halten den Ausgangspol fest: ${n} ${n === 1 ? 'Stelle' : 'Stellen'} (${n - lower} oben, ${lower} unten).`, `${v.site.stabiliser} of the ${g.order} operations keep the starting pole in place: ${n} ${n === 1 ? 'place' : 'places'} (${n - lower} above, ${lower} below).`)
    : t(`${n} ${n === 1 ? 'Pol' : 'Pole'} (${n - lower} oben, ${lower} unten).`, `${n} ${n === 1 ? 'pole' : 'poles'} (${n - lower} above, ${lower} below).`);
  const hint = state.object && state.poles
    ? t('Der gestrichelte Ring markiert den Ausgangspol. Ziehen verschiebt ihn, mit „Einrasten“ auf nahe Achsen und Spiegelebenen; Antippen spiegelt ihn auf die andere Halbkugel.', 'The dashed ring marks the starting pole. Drag it to move it, with “Snap” onto axes and mirror planes nearby; tap it to move it to the other hemisphere.')
    : '';
  const info = $('info');
  const focused = info.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset : undefined;
  const refocus = focused?.mark ? `[data-mark="${focused.mark}"]` : focused?.face ? `[data-face="${focused.face}"]` : focused?.form ? `[data-form="${focused.form}"]` : '';
  info.innerHTML = `
    <div class="info-head"><div class="hm-big">${hmHTML(g.symbol)}</div>
      <div class="hm-meta"><span>${SYSTEM_NAMES[g.system]}${settingText(g) ? ` · ${settingText(g)}` : ''}</span><span>Schoenflies ${schoenfliesHTML(g.schoenflies)}</span></div></div>
    <dl class="facts">
      ${fact('full', t('Volles Symbol', 'Full symbol'), full)}
      ${fact('order', t('Ordnung', 'Order'), String(g.order))}
      ${fact('laue', t('Laue-Klasse', 'Laue class'), hmHTML(g.laue))}
      ${fact('centro', t('Zentrosymmetrisch', 'Centrosymmetric'), yesno(g.centrosymmetric))}
      ${fact('enantio', t('Enantiomorph', 'Enantiomorphic'), yesno(g.enantiomorphic))}
      ${fact('polar', t('Polar', 'Polar'), yesno(g.polar))}
      ${state.object ? fact('start', t('Lage des Ausgangspols', 'Position of the starting pole'), position, true) : ''}
    </dl>
    ${note ? `<p class="note">${note} ${hint}</p>` : ''}
    ${!boxed && list ? `<h3>${elementsTitle}</h3>${list}` : ''}
    <div class="kd-ops">${operationList(g, color)}</div>
    <div class="kd-pos">${positionTable(v)}</div>`;
  // the open explanations before the focus: without them the column is shorter and its scroll position would be lost
  placeHelp();
  // without scrolling: a button may keep the focus while the pole is dragged elsewhere
  if (refocus) info.querySelector<HTMLElement>(refocus)?.focus({ preventScroll: true });
}

/** The symmetry operations under the directions along which they lie; a direction can be marked in both drawings. */
function operationList(g: PointGroup, color: (position: number) => string) {
  const op = (o: DirectionOp) => `<span>${hmHTML(o.symbol)}${o.sense ? `<sup>${o.sense === '+' ? '+' : '−'}</sup>` : ''}</span>`;
  const row = (head: string, ops: DirectionOp[]) => `<li>${head}<span class="ops">${ops.map(op).join('')}</span></li>`;
  const free: DirectionOp[] = (g.centrosymmetric ? ['1', '-1'] : ['1']).map((symbol) => ({ symbol, sense: '' }));
  const rows = symmetryDirections(state.group).map((d) => {
    const name = `[${d.uvw.join('')}]`;
    const label = t(`${name}: Elemente dieser Richtung hervorheben`, `${name}: mark the elements of this direction`);
    return row(`<button type="button" class="mark" data-mark="${d.key}" aria-pressed="${d.key === state.mark}" aria-label="${label}" style="--dc:${color(d.position)}">${uvwText(d.uvw)}</button>`, d.ops);
  });
  const hint = t('Eine Zeile je Richtung; eine Spiegelebene <i>m</i> steht bei ihrer Normalen.', 'One row per direction; a mirror plane <i>m</i> is listed under its normal.');
  return `<h3>${t('Symmetrieoperationen', 'Symmetry operations')}</h3><p class="note">${hint}</p><ul class="oplist">${row(`<span class="mark nodir">${t('ohne Richtung', 'no direction')}</span>`, free)}${rows.join('')}</ul>`;
}

/** General and special positions of a face pole (ITA Vol. A, 2016, Table 3.2.3.2); a row places the starting pole. */
function positionTable(v: View) {
  const here = state.object ? formAt(state.group, v.site.p) : null;
  const four = state.fourIndices && v.group.hexagonalAxes;
  const rows = crystalForms(state.group).map((k) => `<tr${k === here ? ' class="on"' : ''}>
    <th scope="row"><button type="button" data-face="${k.face}"${k === here ? ' aria-current="true"' : ''} aria-label="${k.faces} ${k.letter}: ${t('Pol in diese Lage setzen', 'put the pole into this position')}"${state.object ? '' : ' disabled'}>${k.faces} <i>${k.letter}</i></button></th>
    <td>${hmHTML(k.faceSymmetry)}</td><td><a href="${hashOf({ ...state, ...formShown(k.face) })}" data-form="${k.face}" aria-label="${formName(k)} {${patternText(k.pattern, four)}}: ${t('bei den Kristallformen zeigen', 'show in crystal forms')}">${formName(k)}</a></td><td class="num">{${patternHTML(k.pattern, four)}}</td></tr>`).join('');
  // without the object the rows are disabled
  const hint = state.object
    ? t('Eine Zeile setzt den Pol in die Lage; der Name zeigt die Form bei den Kristallformen.', 'A row puts the pole into the position; the name shows the form in crystal forms.')
    : t('Der Name zeigt die Form bei den Kristallformen.', 'The name shows the form in crystal forms.');
  return `<h3>${t('Allgemeine und spezielle Lagen', 'General and special positions')}</h3><p class="note">${hint}</p>
    <table class="formtab postab"><thead><tr><th>${t('Lage', 'Position')}</th><th>${t('Symm.', 'Sym.')}</th><th>${t('Flächenform', 'Face form')}</th><th>{${four ? 'hkil' : 'hkl'}}</th></tr></thead><tbody>${rows}</tbody></table>`;
}

/** What scrolls the key data: they themselves, in a unit the field of the tabs around them. */
const keyScroller = () => $(state.unit ? 'e-data-content' : 'info');

/** The mode 'forms' with this form of the group, on its undistorted lattice and without an example. */
const formShown = (face: string): Partial<AppState> => ({ mode: 'forms', form: face, projection: '', example: '', factors: [], exampleLattice: {}, distort: '', factor: 1, freeLattice: {} });

/** A tap in the key data of a point group: mark a direction, put the starting pole into a position, or open its form. */
function bindKeyData() {
  $('info').addEventListener('click', (e) => {
    if (state.mode !== 'group') return;
    const target = e.target as Element;
    const mark = target.closest<HTMLElement>('button[data-mark]')?.dataset.mark;
    if (mark) { change({ mark: state.mark === mark ? '' : mark }); return; }
    const link = target.closest<HTMLAnchorElement>('a[data-form]');
    if (link) {
      // a new tab or window is left to the browser; here the state is kept, with an entry to go back to
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      // the entry to go back to: its link, also when the app was opened without one, and where the list was
      history.replaceState({ info: keyScroller().scrollTop, y: scrollY, form: link.dataset.form }, '', location.pathname + location.search + hashOf(state));
      history.pushState({ info: 0, y: 0, form: '' }, '', link.hash);
      writeLink = true;
      change(formShown(link.dataset.form!));
      keyScroller().scrollTop = 0;
      scrollTo(0, 0);
      return;
    }
    const row = target.closest('.postab tbody tr')?.querySelector<HTMLButtonElement>('button[data-face]');
    const form = row && !row.disabled && crystalForms(state.group).find((k) => k.face === row.dataset.face);
    if (!row || !form) return;
    const top = row.getBoundingClientRect().top;
    change(anglesOf(normalize(faceNormalOf(state.group, form.hkl))));
    // the text above may get longer or shorter: keep the tapped row where it is (after the redraw asked for above)
    requestAnimationFrame(() => {
      const now = $('info').querySelector(`button[data-face="${form.face}"]`);
      if (!now) return;
      const moved = now.getBoundingClientRect().top - top, scroller = keyScroller();
      if (scroller.scrollHeight > scroller.clientHeight) scroller.scrollTop += moved; else scrollBy(0, moved);
    });
  });
}

// ------------------------------------------------------------------ 3D construction
/** Fill a 3D view with the state; resolves when the stereogram in the equator plane is drawn. */
function show3d(view: View3D, v: View, col: Colors3d): Promise<void> {
  const drawn = view.setStereogram(svgFile(drawStereogram(v.plane)));
  view.show(contentOf(state, v, col), col);
  return drawn;
}

let view3d: View3D | null = null;
let views: ViewDirection[] = [];

/** the direction of the axis of the zone shown, the view ZONE_VIEW */
let zoneDir: Vec3 | undefined;
const dirOfView = (view: number) => (view === ZONE_VIEW ? zoneDir : views[view - 1]?.dir);

/** Turn the camera to the view of the state (0: the oblique one). */
function turnTo(view: number) {
  view3d?.setViewDir(view ? dirOfView(view) ?? OBLIQUE : OBLIQUE);
}
function selectView(view: number) {
  change({ view });
  turnTo(view);
}
const uvwText = (uvw: number[]) => `[${uvw.map((x) => hmHTML(String(x))).join('')}]`;

function viewButtons(v: View, col: Colors) {
  const before = dirOfView(state.view);
  views = viewsOf(state, state.group);
  zoneDir = v.zones?.zone?.dir;
  // without a zone there is no view along its axis: the camera stays, and no view is marked
  if (state.view === ZONE_VIEW && !zoneDir) state = { ...state, view: 0 };
  // the other mode or another zone can have this view along another direction; a link can open the view of a zone
  const now = dirOfView(state.view);
  if (now && (before ? angleBetween(before, now) > 0.001 : state.view === ZONE_VIEW)) turnTo(state.view);
  const box = $('view-dirs');
  const html = views.map((d, k) => {
    const color = state.dirColors && d.position >= 0 ? ` style="--dc:${col.dir[d.position]}"` : '';
    return `<button type="button" data-view="${k + 1}" aria-pressed="false"${color}>${uvwText(d.uvw)}</button>`;
  }).join('');
  // rebuild only on a change, so that the focus stays
  if (box.dataset.html !== html) {
    box.innerHTML = html;
    box.dataset.html = html;
    elements('#view-dirs button').forEach((b, k) => setTip(b, t(`Blick entlang ${uvwText(views[k].uvw)}.`, `View along ${uvwText(views[k].uvw)}.`)));
  }
  elements('#view-dirs button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.view) === state.view)));
  const along = button('view-zone');
  along.hidden = !v.zones;
  along.disabled = !zoneDir;
  along.setAttribute('aria-pressed', String(state.view === ZONE_VIEW));
  // the oblique view is marked only while the camera is there
  button('view-oblique').setAttribute('aria-pressed', String(!state.view && !!view3d && angleBetween(view3d.viewDir(), OBLIQUE) < 0.01));
}

/** Switches above the 3D view: the symmetry elements of single viewing directions. */
function directionChips(v: View, col: Colors) {
  const box = $('dir-chips');
  // of a distorted crystal only the directions that still have an element
  const left = !v.distortion || v.distortion.keeps ? null : new Set([...v.group.axes, ...v.group.mirrors].map((e) => e.position));
  const used = v.group.directions.filter((d) => (left ? left.has(d.position) : d.axes.length || d.mirrors.length));
  // a single switch is not offered, unless it is off: then it is the way back
  box.hidden = !elementsShown(state) || (used.length < 2 && !used.some((d) => state.hidden.includes(d.position)));
  const focused = box.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.position : undefined;
  box.innerHTML = used.map((d) => {
    const on = !state.hidden.includes(d.position);
    const color = state.dirColors ? ` style="--dc:${col.dir[d.position]}"` : '';
    return `<button type="button" data-position="${d.position}" aria-pressed="${on}"${color}>${d.label}</button>`;
  }).join('');
  if (focused !== undefined) box.querySelector<HTMLElement>(`[data-position="${focused}"]`)?.focus();
}

function start3d() {
  try {
    view3d = new View3D($('image-b'));
  } catch {
    $('no3d').hidden = false;
    element('.p-b .chips3d.bottom3d').hidden = true;
    button('export-b').disabled = true;
    return;
  }
  views = viewsOf(state, state.group);
  turnTo(state.view);
  const sceneZoom = zoomScene(view3d);
  view3d.onCamera(() => {
    sceneZoom.sync();
    // turned by hand: no view is marked any more
    const want = state.view ? dirOfView(state.view) : OBLIQUE;
    if (view3d && want && angleBetween(view3d.viewDir(), want) > 0.01) {
      button('view-oblique').setAttribute('aria-pressed', 'false');
      if (state.view) change({ view: 0 });
    }
  });
  button('view-oblique').addEventListener('click', () => selectView(0));
  button('view-zone').addEventListener('click', () => selectView(ZONE_VIEW));
  $('view-dirs').addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button[data-view]');
    if (b) selectView(Number(b.dataset.view));
  });
  $('dir-chips').addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button[data-position]');
    if (!b) return;
    const k = Number(b.dataset.position);
    change({ hidden: state.hidden.includes(k) ? state.hidden.filter((h) => h !== k) : [...state.hidden, k].sort() });
  });
}

/** The 3D view as PNG in the light colours without background: a second, invisible view of the same size and camera. */
async function snapshot3d(): Promise<Blob> {
  const source = $('image-b');
  const w = source.clientWidth || 600, h = source.clientHeight || 600;
  const box = document.createElement('div');
  box.className = 'theme-light offscreen';
  box.setAttribute('aria-hidden', 'true');
  Object.assign(box.style, { left: `-${w + 100}px`, width: `${w}px`, height: `${h}px` });
  document.body.append(box);
  const v = new View3D(box, { transparent: true });
  try {
    if (view3d) v.copyCamera(view3d);
    const col = colors3dOf(box);
    await show3d(v, viewOf(state, col), col);
    return await v.snapshot();
  } finally {
    v.destroy();
    box.remove();
  }
}

// ------------------------------------------------------------------ drawing
let current: View;
// the axis cross at the upper left of what is visible of the stereogram, also zoomed or in a wide panel
function placeCross() {
  const svg = graphic('image-a');
  const { width, height } = svg.getBoundingClientRect();
  if (!width) return; // not shown, e.g. on the start page of “Learn”
  svg.querySelector('.cross')?.setAttribute('transform', crossTransform(drawingZoom?.viewBox() ?? `0 0 ${SIZE} ${SIZE}`, width, height));
}

/** Heights under the drawings that the box of the symmetry elements needs beside the sliders: legend, box, gaps. */
const LEGEND_HEIGHT = 38, BOX_HEIGHT = 96, GAPS = 18;
/** The drawings give way to the box by up to a tenth of their side. */
const LOWEST_DRAWING = 0.9;
/** Narrower, the three columns of the box wrap their lines. */
const BOX_WIDTH = 760;
const oneScreen = window.matchMedia('(min-width: 1000px) and (min-height: 620px)');

/**
 * Whether the box of the symmetry elements fits under the two drawings. It depends on the window only, never on the
 * group, so that the drawings keep their size.
 */
function roomForBox() {
  const has = (name: string) => document.body.classList.contains(name);
  // a unit has the list with the key data below the drawings; a phone has its sliders in a sheet, also once a foldable
  // is unfolded
  if (state.unit || state.mode !== 'group' || !oneScreen.matches || document.documentElement.hasAttribute('data-phone') || has('fullscreen') || has('large-a') || has('large-b')) return false;
  const links = element('.links', HTMLElement);
  if (links.clientWidth < BOX_WIDTH) return false;
  const side = (links.clientWidth - 8) / 2;
  const fixed = element('.p-a > .panel-head', HTMLElement).offsetHeight + element('.links > .controls', HTMLElement).offsetHeight;
  return links.clientHeight >= LOWEST_DRAWING * side + fixed + LEGEND_HEIGHT + BOX_HEIGHT + GAPS;
}
/** A window that changes, full screen and one drawing alone can make or take the room. */
function watchRoom() {
  const check = () => {
    // the sliders are hidden in the other mode: its own change() renders
    if (roomForBox() !== document.body.classList.contains('boxed')) render();
  };
  new ResizeObserver(check).observe(element('.links', HTMLElement));
  new MutationObserver(check).observe(document.body, { attributes: true, attributeFilter: ['class'] });
}

function render() {
  // the area first: on the start page of “Learn” there are no drawings
  learn.reconcile();
  unit.reconcile();
  if (state.learn) { store(); return; }
  // the mode first: what is shown, and so measured, depends on it
  document.body.dataset.mode = state.mode;
  document.body.classList.toggle('boxed', roomForBox());
  const col = colorsOf(document.body);
  current = viewOf(state, col);
  graphic('image-a').innerHTML = drawStereogram(current.scene);
  placeCross();
  const hex = current.group.hexagonalAxes;
  const x = current.crystal?.example;
  const lowered = current.distortion && !current.distortion.keeps ? current.distortion.symbol : '';
  const drawn = (de: boolean) => (lowered ? `${lowered} (${de ? 'verzerrt aus' : 'distorted from'} ${current!.group.id})` : current!.group.id);
  const what = x ? `, ${t(...x.name)}` : current.crystal ? t(`, Form ${formName(current.crystal.kind!)}`, `, form ${formName(current.crystal.kind!)}`) : '';
  const turned = state.mode !== 'group' && state.projection ? projectionName(current.group, state.projection) : '';
  // with another projection direction the crystal is turned: the axes no longer lie as named
  const frameDe = turned ? `Projektion entlang ${turned}` : `${hex ? 'a₁ nach links unten, a₂ nach rechts' : 'a nach unten, b nach rechts'}, c zum Betrachter`;
  const frameEn = turned ? `projection along ${turned}` : `${hex ? 'a₁ to the lower left, a₂ to the right' : 'a down, b to the right'}, c towards the viewer`;
  const zones = current.zones?.shown.map((z) => `[${z.axis.join(' ')}]`) ?? [];
  const zoneDe = zones.length ? `, ${zones.length > 1 ? 'Zonen' : 'Zone'} ${zones.join(', ')}` : '';
  const zoneEn = zones.length ? `, ${zones.length > 1 ? 'zones' : 'zone'} ${zones.join(', ')}` : '';
  graphic('image-a').setAttribute('aria-label', t(`Stereogramm der Punktgruppe ${drawn(true)}${what}${zoneDe}, ${frameDe}; + und − zoomen, mit Zoom verschieben die Pfeiltasten den Ausschnitt`, `Stereogram of point group ${drawn(false)}${what}${zoneEn}, ${frameEn}; + and − zoom, when zoomed the arrow keys move the view`));
  syncControls(current);
  legend(current, col);
  keyData(current, col);
  placeHelp();
  viewButtons(current, col);
  directionChips(current, col);
  if (view3d) void show3d(view3d, current, colors3dOf(document.body));
  store();
}

// ------------------------------------------------------------------ the starting pole in the stereogram
const coarse = window.matchMedia('(pointer: coarse)');
let drawingZoom: ReturnType<typeof zoomDrawing> | null = null;

function bindPole() {
  const svg = graphic('image-a');
  const point = (e: { clientX: number, clientY: number }) => {
    const m = svg.getScreenCTM();
    return m ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()) : new DOMPoint();
  };
  const usable = () => state.mode === 'group' && state.object && state.poles;
  /** Pixels of the screen per unit of the viewBox. */
  const scale = () => svg.getScreenCTM()?.a || 1;
  const onStart = (e: { clientX: number, clientY: number, pointerType?: string }) => {
    const q = project(startPole(state.theta, state.az)), s = point(e);
    // at least 24 px on the screen around the pole, for a finger
    const reach = Math.max(14, 24 / scale());
    return Math.hypot(s.x - q.x, s.y - q.y) < reach;
  };
  const place = (e: { clientX: number, clientY: number }) => {
    const s = point(e);
    let p = unproject(s.x, s.y, drag?.lower ?? state.theta > 90);
    if (state.snap) {
      // as in the plane-groups app: within 14 px of the screen for a finger, 9 px for the mouse. The projection keeps
      // angles, so a length in the drawing is an angle of the sphere; capped, so that general positions remain
      const length = (coarse.matches ? 14 : 9) / scale();
      p = snapPole(state.group, p, Math.min(MAX_SNAP, (length * (1 + Math.abs(p[2]))) / RADIUS));
    }
    change(anglesOf(p));
  };
  // lower: the hemisphere at the start; a pole dragged to the rim and back stays in it
  let drag: { x: number, y: number, moved: boolean, onStart: boolean, lower: boolean } | null = null;
  // a finger on the pole drags it; elsewhere it scrolls the page
  svg.addEventListener('touchstart', (e) => { if (usable() && e.touches.length === 1 && onStart(e.touches[0])) e.preventDefault(); }, { passive: false });
  // two fingers zoom: no drag or tap goes on
  const zoom = zoomDrawing(svg, {
    onGesture: () => { drag = null; },
    onView: placeCross,
  });
  new ResizeObserver(placeCross).observe(svg);
  drawingZoom = zoom;
  svg.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    const start = usable() && !zoom.spaceKey() && onStart(e);
    const inside = Math.hypot(point(e).x - CENTRE, point(e).y - CENTRE) <= RADIUS + 2;
    // elsewhere on a zoomed drawing: move the view; with the mouse, inside the circle places the pole
    if (!start && (zoom.spaceKey() || !usable() || !(e.pointerType === 'mouse' && inside))) { zoom.beginMove(e); return; }
    drag = { x: e.clientX, y: e.clientY, moved: false, onStart: start, lower: state.theta > 90 };
    svg.setPointerCapture(e.pointerId);
    if (!start) place(e);
  });
  svg.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) return;
    drag.moved = true;
    place(e);
  });
  svg.addEventListener('pointerup', () => {
    // tapped without moving: to the other hemisphere
    if (drag?.onStart && !drag.moved) change({ theta: 180 - state.theta });
    drag = null;
  });
  svg.addEventListener('pointercancel', () => { drag = null; });
}

// ------------------------------------------------------------------ image export
let fontCss: Promise<string> | null = null;
/** Fonts as data: URLs, so that they take effect in the rasterised SVG (an image loads no other files). */
function embeddedFonts(): Promise<string> {
  fontCss ??= Promise.all([['normal', sans400], ['italic', sans400italic]].map(async ([style, file]) => {
    const answer = await fetch(file);
    if (!answer.ok) throw new Error(`font: ${answer.status}`);
    const blob = await answer.blob();
    const url = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
    return `@font-face{font-family:'IBM Plex Sans';font-style:${style};font-weight:400;src:url(${url}) format('woff2');}`;
  })).then((x) => x.join('')).catch(() => { fontCss = null; return ''; }); // with fallback fonts, a new attempt next time
  return fontCss;
}
/** The stereogram as shown, as a file of its own in the light colours. */
const imageSVG = () => {
  const viewBox = drawingZoom?.viewBox();
  return svgFile(drawStereogram(viewOf(state, inLight(colorsOf)).scene, undefined, viewBox), SIZE, viewBox);
};
async function imagePNG(svgText: string): Promise<Blob> {
  const px = 2048;
  const css = await embeddedFonts();
  const text = svgText.replace(`width="${SIZE}" height="${SIZE}">`, `width="${px}" height="${px}"><style>${css}</style>`);
  const img = new Image();
  await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`; });
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = px;
  (canvas.getContext('2d') as CanvasRenderingContext2D).drawImage(img, 0, 0, px, px);
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('PNG failed'))), 'image/png'));
}
function exportButtons() {
  const file = (what: string, ending: string) => `${what}-${state.group.replace('/', '_')}${state.mode !== 'group' ? `-${exampleOf(state)?.id ?? state.form.replace(/,/g, '')}${state.projection ? `-along-${state.projection}` : ''}${current.zones?.zone ? `-zone_${current.zones.zone.axis.join(',')}` : ''}` : ''}.${ending}`;
  const name = (ending: string) => file('stereogram', ending);
  exportMenu(button('export-a'), [
    { text: t('Kopieren (PNG)', 'Copy (PNG)'), run: () => { const svg = imageSVG(); return toClipboard(() => imagePNG(svg)); }, success: t('Kopiert', 'Copied') },
    { text: t('SVG-Datei speichern', 'Save SVG file'), run: () => download(new Blob([imageSVG()], { type: 'image/svg+xml' }), name('svg')) },
    { text: t('PNG-Datei speichern', 'Save PNG file'), run: async () => { const svg = imageSVG(); const to = name('png'); download(await imagePNG(svg), to); } },
  ]);
  exportMenu(button('export-b'), [
    { text: t('Kopieren (PNG)', 'Copy (PNG)'), run: () => toClipboard(snapshot3d), success: t('Kopiert', 'Copied') },
    { text: t('PNG-Datei speichern', 'Save PNG file'), run: async () => { const to = file('construction', 'png'); download(await snapshot3d(), to); } },
  ]);
}

function copyLinkButton() {
  let back = 0;
  button('copy-link').addEventListener('click', async () => {
    const url = location.origin + location.pathname + searchWithoutLanguage(location.search) + hashOf(state);
    let done = true;
    try { await navigator.clipboard.writeText(url); } catch { done = false; } // also without a clipboard
    button('copy-link').textContent = $('copy-status').textContent = done ? t('Kopiert', 'Copied') : t('Nicht möglich', 'Not possible');
    window.clearTimeout(back);
    back = window.setTimeout(() => { button('copy-link').textContent = t('Link kopieren', 'Copy link'); $('copy-status').textContent = ''; }, 1600);
  });
}

// ------------------------------------------------------------------ start
const learn = setUpLearn({
  state: () => state,
  change,
  openUnit: (n) => { newEntry(); unit.open(n); },
});
const unit = setUpUnit({
  state: () => state,
  change,
  draw: render,
  remember: (lastUnit) => { state = { ...state, lastUnit }; store(); },
  newEntry,
  address: () => hashOf(state),
  applyTo: (hash) => {
    const s = stateOfHash(hash);
    if (!s) return;
    // the unit stays; the lattices of other crystal systems are not in a link
    state = forDevice({ ...s, lattices: { ...state.lattices, ...s.lattices }, lastUnit: state.lastUnit, unit: state.unit, learn: false });
    writeLink = true;
    views = viewsOf(state, state.group);
    turnTo(state.view);
    drawingZoom?.reset();
    render();
  },
});
unit.fresh(namesUnitOnly(location.hash) && fromLink !== null);
$('area-notes').setAttribute('href', t('notes.de.html', 'notes.html'));
buildPicker();
buildSystems();
bindControls();
bindShape();
bindPole();
bindKeyData();
setUpMeasure({ state: () => state, change, redraw: schedule, view: () => current, pickFace3d: (x, y) => view3d?.pickFace(x, y) ?? null });
exportButtons();
copyLinkButton();
if (phone) setUpPhoneView();
else plainSectionHeads();
setUpFrame(() => render());
start3d();
insertVersion(VERSION);
initHelp({
  tips: phone ? PHONE_TIPS : TIPS, sections: phone ? PHONE_SECTIONS : SECTIONS, labels: LABELS,
  helpMode: () => (state.mode === 'forms' && exampleOf(state) ? 'example' : state.mode),
});
for (const b of elements('.figswitch button')) setTip(b, FIG_TIPS[b.dataset.fig as 'a' | 'b']);
elements('#picker .pgb').forEach((b) => setTip(b, `Schoenflies ${schoenfliesHTML(pointGroup(settingsOf(b.dataset.symbol as string)[0]).schoenflies)}`));
render();
if (experiment !== null) unit.openExperiment(experiment);
watchRoom();
onThemeChange(render);
window.addEventListener('hashchange', () => {
  const away = phone ? phoneRedirect(location.hash) : null;
  if (away) { location.replace(away); return; }
  const s = followLink(state, location.hash);
  // read before the redraw writes the link anew
  const at = history.state as { info: number, y: number, form: string } | null;
  if (!s) return;
  // back from a form to the point group, or forward again: the lattices of other crystal systems are not in the link
  if (at) s.lattices = { ...state.lattices, ...s.lattices };
  state = forDevice(s);
  writeLink = true;
  if (namesUnitOnly(location.hash)) writeLink = false;
  unit.fresh(namesUnitOnly(location.hash));
  // “Back” out of a unit in full screen: the start page has no button that would leave it
  if (state.learn) document.body.classList.remove('fullscreen');
  views = viewsOf(state, state.group);
  turnTo(state.view);
  render();
  if (!at) return;
  $('info').querySelector<HTMLElement>(`a[data-form="${at.form}"]`)?.focus({ preventScroll: true });
  keyScroller().scrollTop = at.info;
  scrollTo(0, at.y);
});
limitEnterKey();
offline({ local: true, reloadPage: true });
