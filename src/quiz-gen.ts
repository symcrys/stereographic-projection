// Generated questions: from the data of the app, with a certain correct answer. A generator: { id, chapter, levels,
// status, params(level) → parameters, make(param) → question }; the question has the structure of those in quiz-bank.ts
// (without id, level, chapter and status, which quiz-core sets). The correct answer is the first one; the quiz shuffles.
// Image specs: see quiz-image.ts.

import { t } from '@symcrys/app-kit/js/language.js';
import { crystalForms, faceNormalOf, GROUP_IDS, pointGroup, settingsOf } from './core.ts';
import { hklHTML, hmHTML } from './text.ts';
import { dot, length, mulVec, normalize, sub } from './vectors.ts';

import type { Generator, ImageAnswer, Level, QuestionContent } from '@symcrys/app-kit/js/quiz-core.js';
import type { AxisSymbol, CrystalFormKind, GroupId, PointGroup, System } from './core.ts';
import type { Mat3, Vec3 } from './vectors.ts';

type Gen = Generator & { make: (param: string) => QuestionContent };

// ------------------------------------------------------------------ symmetry elements in words
const COUNT = [t('keine', 'no'), t('eine', 'a'), t('zwei', 'two'), t('drei', 'three'), t('vier', 'four'), t('fünf', 'five'), t('sechs', 'six'), t('sieben', 'seven'), t('acht', 'eight'), t('neun', 'nine')];
const AXIS_ORDER: readonly AxisSymbol[] = ['6', '-6', '4', '-4', '3', '-3', '2'];
const CENTRE = t('ein Inversionszentrum', 'an inversion centre');
const SYSTEM: Record<System, string> = {
  triclinic: t('triklin', 'triclinic'), monoclinic: t('monoklin', 'monoclinic'), orthorhombic: t('orthorhombisch', 'orthorhombic'),
  tetragonal: t('tetragonal', 'tetragonal'), trigonal: t('trigonal', 'trigonal'), hexagonal: t('hexagonal', 'hexagonal'), cubic: t('kubisch', 'cubic'),
};

/** “a, b and c” */
const list = (l: readonly string[]) => (l.length === 1 ? l[0] : `${l.slice(0, -1).join(', ')} ${t('und', 'and')} ${l.at(-1)}`);
/** “4-fold rotation axis”, without article */
const axisName = (symbol: AxisSymbol, n: number) => {
  const fold = symbol.replace('-', ''), inversion = symbol.startsWith('-');
  return t(`${fold}-zählige ${inversion ? 'Drehinversionsachse' : 'Drehachse'}${n === 1 ? '' : 'n'}`, `${fold}-fold ${inversion ? 'rotoinversion' : 'rotation'} ${n === 1 ? 'axis' : 'axes'}`);
};
const axesText = (symbol: AxisSymbol, n: number) => `${COUNT[n]} ${axisName(symbol, n)}`;
/** After “statt” (genitive) and “instead of” */
const insteadOf = (symbol: AxisSymbol, n: number) => t(`statt der ${axisName(symbol, n).replace('zählige', 'zähligen')}`, `instead of the ${axisName(symbol, n)}`);

const upright = (v: Vec3) => Math.abs(v[2]) > 1 - 1e-6;
const level = (v: Vec3) => Math.abs(v[2]) < 1e-6;
/** Place of a mirror plane: perpendicular to c, parallel to c, inclined (cubic). */
type Place = 'across' | 'along' | 'inclined';
const PLACES: readonly Place[] = ['across', 'along', 'inclined'];
const placeOf = (normal: Vec3): Place => (upright(normal) ? 'across' : level(normal) ? 'along' : 'inclined');
const planesText = (n: number) => `${COUNT[n]} ${t(n === 1 ? 'Spiegelebene' : 'Spiegelebenen', n === 1 ? 'mirror plane' : 'mirror planes')}`;
const mirrorText = (place: Place, n: number) => (place !== 'inclined' ? `${planesText(n)} ${place === 'across' ? '⊥' : '∥'} c`
  : t(`${COUNT[n]} schräge ${n === 1 ? 'Spiegelebene' : 'Spiegelebenen'}`, n === 1 ? 'an inclined mirror plane' : `${COUNT[n]} inclined mirror planes`));

/** The elements of a group: “a 4-fold rotation axis, four 2-fold rotation axes, five mirror planes and an inversion centre”. */
export function elementsText({ axes, mirrors, centrosymmetric }: PointGroup): string {
  const parts = AXIS_ORDER.flatMap((s) => { const n = axes.filter((a) => a.symbol === s).length; return n ? [axesText(s, n)] : []; });
  if (mirrors.length) parts.push(planesText(mirrors.length));
  if (centrosymmetric) parts.push(CENTRE);
  return parts.length ? list(parts) : t('keine Symmetrieelemente ausser der Identität', 'no symmetry elements but the identity');
}

/** The elements with their directions: “a 4-fold rotation axis ∥ c, four mirror planes ∥ c, a mirror plane ⊥ c …”. */
function placedElementsText({ axes, mirrors, centrosymmetric }: PointGroup): string {
  const parts = AXIS_ORDER.flatMap((s) => [['∥ c', upright], ['⊥ c', level]].flatMap(([where, test]) => {
    const n = axes.filter((a) => a.symbol === s && (test as (v: Vec3) => boolean)(a.dir)).length;
    return n ? [`${axesText(s, n)} ${where as string}`] : [];
  }));
  for (const place of ['along', 'across'] as const) {
    const n = mirrors.filter((m) => placeOf(m.normal) === place).length;
    if (n) parts.push(mirrorText(place, n));
  }
  if (centrosymmetric) parts.push(CENTRE);
  return parts.length ? list(parts) : t('keine Symmetrieelemente', 'no symmetry elements');
}

/** Number of elements per kind: symbol of the axes, place of the mirror planes, inversion centre. */
function kinds({ axes, mirrors, centrosymmetric }: PointGroup): Record<string, number> {
  const n: Record<string, number> = centrosymmetric ? { centre: 1 } : {};
  for (const k of [...axes.map((a) => a.symbol), ...mirrors.map((m) => placeOf(m.normal))]) n[k] = (n[k] ?? 0) + 1;
  return n;
}

/** Key of a line: direction without its sense. */
function lineKey(v: Vec3): string {
  const s = v.find((c) => Math.abs(c) > 1e-6)! < 0 ? -1 : 1;
  return v.map((c) => (Math.abs(c) < 5e-5 ? 0 : c * s).toFixed(4)).join(',');
}

/** The setting where there are two (3m1), else the symbol of the group. */
const settingSymbol = (g: PointGroup) => hmHTML(g.system === 'trigonal' && settingsOf(g.symbol).length > 1 ? g.id : g.symbol);

/**
 * What the symmetry diagram of another group has more or less than the one shown. Axes and mirror planes are compared
 * by their lines: another axis on the same line (3 and −3 along c) is “instead of”, the same kind on another line is “in
 * another direction”, neither counts as missing and additional at once.
 */
export function difference(shown: PointGroup, other: PointGroup, name = settingSymbol(other)): string {
  const own = new Map(shown.axes.map((a) => [lineKey(a.dir), a.symbol])), its = new Map(other.axes.map((a) => [lineKey(a.dir), a.symbol]));
  const more: Record<string, number> = {}, less: Record<string, number> = {}, replaced = new Map<string, number>();
  const count = (r: Record<string, number>, k: string) => { r[k] = (r[k] ?? 0) + 1; };
  for (const [line, symbol] of its) {
    const before = own.get(line);
    if (!before) count(more, symbol);
    else if (before !== symbol) replaced.set(`${symbol}|${before}`, (replaced.get(`${symbol}|${before}`) ?? 0) + 1);
  }
  for (const [line, symbol] of own) if (!its.has(line)) count(less, symbol);
  const planes = (g: PointGroup) => new Map(g.mirrors.map((m) => [lineKey(m.normal), placeOf(m.normal)]));
  const ownPlanes = planes(shown), itsPlanes = planes(other);
  for (const [line, place] of itsPlanes) if (!ownPlanes.has(line)) count(more, place);
  for (const [line, place] of ownPlanes) if (!itsPlanes.has(line)) count(less, place);

  const plus: string[] = [], minus: string[] = [], elsewhere: string[] = [];
  let turned = 0;
  const text = (k: string, n: number) => ((PLACES as readonly string[]).includes(k) ? mirrorText(k as Place, n) : axesText(k as AxisSymbol, n));
  for (const k of [...AXIS_ORDER, ...PLACES]) {
    const m = more[k] ?? 0, l = less[k] ?? 0, both = Math.min(m, l);
    if (both) { elsewhere.push(text(k, both)); turned += both; }
    if (m > both) plus.push(text(k, m - both));
    if (l > both) minus.push(text(k, l - both));
  }
  if (other.centrosymmetric && !shown.centrosymmetric) plus.push(CENTRE);
  if (!other.centrosymmetric && shown.centrosymmetric) minus.push(CENTRE);

  const parts: string[] = [];
  if (replaced.size) {
    const places = [...replaced.values()].reduce((a, b) => a + b, 0);
    const texts = [...replaced].map(([key, n]) => { const [now, before] = key.split('|') as AxisSymbol[]; return `${axesText(now, n)} ${insteadOf(before, n)}`; });
    parts.push(t(`an ${places === 1 ? 'derselben Stelle' : 'denselben Stellen'} ${list(texts)}`, `${list(texts)} at the same place${places === 1 ? '' : 's'}`));
  }
  if (elsewhere.length) parts.push(`${list(elsewhere)} ${t('in anderer Richtung', turned > 1 ? 'in other directions' : 'in another direction')}`);
  if (plus.length) parts.push(t(`zusätzlich ${list(plus)}`, `${parts.length ? 'in addition' : 'also has'} ${list(plus)}`));
  const lacks = minus.length === 1 && minus[0].startsWith('ein') ? 'fehlt' : 'fehlen';
  if (!parts.length && !minus.length) return t(`Das Gerüst von ${name} hat dieselben Elemente in anderer Anordnung.`, `The diagram of ${name} has the same elements in another arrangement.`);
  if (!parts.length) return t(`Dem Gerüst von ${name} ${lacks} ${list(minus)}.`, `The diagram of ${name} lacks ${list(minus)}.`);
  return t(`Das Gerüst von ${name} hat ${parts.join(' und ')}${minus.length ? `; dafür ${lacks} ihm ${list(minus)}` : ''}.`,
    `The diagram of ${name} ${parts[0].startsWith('also has') ? '' : 'has '}${parts.join(' and ')}${minus.length ? `, but lacks ${list(minus)}` : ''}.`);
}

// ------------------------------------------------------------------ symmetry diagram → point group
/** Every point group once, in its first setting, so that no symbol occurs twice. */
export const DIAGRAMS = GROUP_IDS.filter((id) => settingsOf(pointGroup(id).symbol)[0] === id);
/** Level 1: the diagrams of the basics in the notes; the others are level 2. */
const BASIC_DIAGRAMS: readonly GroupId[] = ['2b', 'mb', '-1', 'mm2', 'mmm', '4', '-4', '4/mmm', '6/mmm', 'm-3m'];
/** Distractors come from the same crystal system; if it has too few, from these. */
const NEIGHBOURS: Partial<Record<System, System[]>> = { triclinic: ['monoclinic'], monoclinic: ['orthorhombic', 'triclinic'], orthorhombic: ['monoclinic', 'tetragonal'], trigonal: ['hexagonal'] };

const inSystem = (system: System, but: PointGroup) => DIAGRAMS.map(pointGroup).filter((g) => g.system === system && g.symbol !== but.symbol);

/** Groups whose diagrams serve as distractors, those of the same system first. */
function otherGroups(g: PointGroup): PointGroup[] {
  const out = inSystem(g.system, g);
  for (const system of NEIGHBOURS[g.system] ?? []) if (out.length < 3) out.push(...inSystem(system, g));
  return out;
}

/** Viewing directions and symbol. Positions without an element (1) are left out; they belong to the depth of the notes. */
function symbolText(g: PointGroup): string {
  const directions = g.directions.filter((d) => d.symbol && d.symbol !== '1');
  if (!directions.length) return '';
  const view = ` ${t(`Blickrichtung${directions.length > 1 ? 'en' : ''}`, `Viewing direction${directions.length > 1 ? 's' : ''}`)}: ${directions.map((d) => `${d.label}: ${hmHTML(d.symbol!)}`).join(' · ')}.`;
  const symbol = hmHTML(g.symbol), setting = settingSymbol(g);
  if (g.system === 'monoclinic') return t(`${view} Symbol ${symbol} (Standardaufstellung mit <i>b</i> als eindeutiger Achse; gebräuchlich ist auch <i>c</i>).`, `${view} Symbol ${symbol} (standard setting with unique axis <i>b</i>; <i>c</i> is also in use).`);
  const short = setting === symbol ? symbol : t(`${setting} (Punktgruppe ${symbol})`, `${setting} (point group ${symbol})`);
  return [g.symbol, g.id].includes(g.full.replaceAll(' ', '')) ? `${view} ${t('Symbol', 'Symbol')} ${short}.`
    : t(`${view} Volles Symbol ${hmHTML(g.full)}, gekürzt ${short}.`, `${view} Full symbol ${hmHTML(g.full)}, short ${short}.`);
}

const diagramLink = (id: GroupId) => `#m=group&g=${id}&object=0`;
const diagramImage = (id: GroupId) => `${diagramLink(id)}&colors=0`;

export const DIAGRAM: Gen = {
  id: 'gen-diagram', chapter: 4, levels: [1, 2], status: 'reviewed',
  params: (s: Level) => DIAGRAMS.filter((id) => BASIC_DIAGRAMS.includes(id) === (s === 1)),
  make(param) {
    const g = pointGroup(param as GroupId);
    const others = otherGroups(g);
    // spread evenly over the candidates, so that the distractors are not always the same
    const step = Math.max(1, Math.floor(others.length / 3));
    const wrong = [...new Set([0, 1, 2].map((k) => others[(k * step) % others.length]).concat(others))].slice(0, 3);
    return {
      type: 'image-text',
      learningGoal: t('ein Stereogramm einer Symmetrie zuordnen', 'to assign a stereogram to a symmetry'),
      question: t('Welche Punktgruppe hat dieses Symmetriegerüst? Die c-Achse zeigt in Projektionsrichtung.', 'Which point group has this symmetry diagram? The c axis points in the projection direction.'),
      image: diagramImage(g.id), imageAlt: t('Stereogramm eines Symmetriegerüsts', 'Stereogram of a symmetry diagram'),
      answers: [g, ...wrong].map((x) => hmHTML(x.symbol)),
      correct: [0],
      answerNotes: [null, ...wrong.map((x) => difference(g, x, hmHTML(x.symbol)))],
      explanation: t(`Das Gerüst enthält ${elementsText(g)} (Kristallsystem ${SYSTEM[g.system]}).`, `The diagram contains ${elementsText(g)} (crystal system: ${SYSTEM[g.system]}).`) + symbolText(g),
      notes: 'elemente', app: diagramLink(g.id),
      source: t('nach Borchardt-Ott & Sowa (2018), Aufg. 9.9 (S. 180) und Abb. 7.8–7.13', 'after Borchardt-Ott & Sowa (2018), Exercise 9.9 (p. 180) and Figs. 7.8–7.13'),
    };
  },
};

// ------------------------------------------------------------------ number of faces and face symmetry (chapter 10, level 3)
/** Forms in a special position, in groups with at least eight operations; parameter “group:indices of a face”. */
type SpecialForm = CrystalFormKind & { param: string, g: PointGroup, /** order of the face symmetry */ order: number };
export const SPECIAL_FORMS: readonly SpecialForm[] = DIAGRAMS.map(pointGroup).filter((g) => g.order >= 8)
  .flatMap((g) => crystalForms(g.id).filter((f) => f.faceSymmetry !== '1' && f.faces > 1).map((f) => ({ ...f, param: `${g.id}:${f.face}`, g, order: g.order / f.faces })));
const specialForm = (param: string) => SPECIAL_FORMS.find((f) => f.param === param)!;
/** What a question written by hand asks already (lag-3-01, lag-3-03). */
const ASKED_COUNT = '-43m:1,1,1', ASKED_SYMMETRY = '4/mmm:0,0,1';

const indices = (f: CrystalFormKind) => `{${hklHTML(f.hkl)}}`;
const formLink = (f: SpecialForm) => `#m=forms&g=${f.g.id}&f=${f.face}`;
const FORM_SOURCE = t('Borchardt-Ott & Sowa (2018), Abschn. 9.2.1, S. 142–150, Tab. 9.5–9.8 (S. 152–157); International Tables Vol. A (2006), Tab. 10.1.2.2', 'Borchardt-Ott & Sowa (2018), Sect. 9.2.1, pp. 142–150, Tables 9.5–9.8 (pp. 152–157); International Tables Vol. A (2006), Table 10.1.2.2');

export const FACE_COUNT: Gen = {
  id: 'gen-face-count', chapter: 10, levels: [3], status: 'reviewed',
  params: () => SPECIAL_FORMS.map((f) => f.param).filter((p) => p !== ASKED_COUNT),
  make(param) {
    const f = specialForm(param), { g, order, faces } = f, n = g.order, symbol = hmHTML(f.faceSymmetry);
    const here = t(`Hier: ${n}/${order} = ${faces}.`, `Here: ${n}/${order} = ${faces}.`);
    // typical errors: the face symmetry forgotten, its order given, the number of faces of another form
    const typical: [number, string][] = [
      [n, t(`So viele Flächen hat nur die allgemeine Form mit der Flächensymmetrie 1. Hier halten die ${order} Operationen von ${symbol} jeden Pol fest; je ${order} Bilder fallen zusammen.`, `Only the general form with the face symmetry 1 has this many faces. Here the ${order} operations of ${symbol} keep every pole in place; its images coincide in groups of ${order}.`)],
      [order, t(`${order} ist die Ordnung der Flächensymmetrie ${symbol}, nicht die Flächenzahl.`, `${order} is the order of the face symmetry ${symbol}, not the number of faces.`)],
      ...SPECIAL_FORMS.filter((x) => x.g === g && x.faceSymmetry !== f.faceSymmetry).map((x): [number, string] => [x.faces,
        t(`So viele Flächen hat die Form ${indices(x)} mit der Flächensymmetrie ${hmHTML(x.faceSymmetry)} (${n}/${x.order}). ${here}`, `The form ${indices(x)} with the face symmetry ${hmHTML(x.faceSymmetry)} has this many faces (${n}/${x.order}). ${here}`)]),
    ];
    if (order % 2 === 0) typical.push([faces * 2, t(`So viele Flächen hätte die Form bei einer halb so grossen Flächensymmetrie. ${here}`, `The form would have this many faces with a face symmetry of half the order. ${here}`)]);
    if (faces % 2 === 0) typical.push([faces / 2, t(`So viele Flächen hätte die Form bei einer doppelt so grossen Flächensymmetrie. ${here}`, `The form would have this many faces with a face symmetry of twice the order. ${here}`)]);
    typical.push(
      [1, t(`Eine einzige Fläche bliebe nur, wenn alle ${n} Operationen den Pol festhielten. Hier sind es ${order}: ${n}/${order} = ${faces}.`, `A single face would remain only if all ${n} operations kept the pole in place. Here ${order} do: ${n}/${order} = ${faces}.`)],
    );
    const wrong = typical.filter(([x], i) => x !== faces && Number.isInteger(x) && x <= n && typical.findIndex(([y]) => y === x) === i).slice(0, 3);
    return {
      type: 'simple',
      learningGoal: t('die Flächenzahl einer Form aus der Ordnung der Punktgruppe und der Flächensymmetrie berechnen', 'to calculate the number of faces of a form from the order of the point group and of the face symmetry'),
      question: t(`Wie viele Flächen hat die Form ${indices(f)} in der Punktgruppe ${settingSymbol(g)} (${n} Operationen), wenn ihre Flächensymmetrie <b>${symbol}</b> ist?`,
        `How many faces does the form ${indices(f)} have in the point group ${settingSymbol(g)} (${n} operations) if its face symmetry is <b>${symbol}</b>?`),
      answers: [faces, ...wrong.map(([x]) => x)].map(String),
      correct: [0],
      answerNotes: [null, ...wrong.map(([, note]) => note)],
      explanation: t(`Die Flächensymmetrie ${symbol} hat ${order} Operationen. Flächenzahl = Ordnung der Punktgruppe / Ordnung der Flächensymmetrie = ${n}/${order} = ${faces}. Die Form gehört zur Wyckoff-Lage ${faces}<i>${f.letter}</i>.`,
        `The face symmetry ${symbol} has ${order} operations. Number of faces = order of the point group / order of the face symmetry = ${n}/${order} = ${faces}. The form belongs to the Wyckoff position ${faces}<i>${f.letter}</i>.`),
      notes: 'multiplizitaet', app: `${formLink(f)}&elements=0&pattern=1`, source: FORM_SOURCE,
    };
  },
};

/** Groups with at least four different special face symmetries. */
const MANY_SYMMETRIES = new Set(DIAGRAMS.filter((id) => new Set(SPECIAL_FORMS.filter((f) => f.g.id === id).map((f) => f.faceSymmetry)).size >= 4));

/** The operations (their numbers) that keep a direction. */
const keeping = (operations: readonly Mat3[], p: Vec3) => new Set(operations.flatMap((m, i) => (length(sub(mulVec(m, p), p)) < 1e-6 ? [i] : [])));
const poleOf = (f: SpecialForm) => normalize(faceNormalOf(f.g.id, f.hkl));
/**
 * The elements through the pole of f against those through the poles of x, for the pole of x that has most in common:
 * f has all of them and more, only some of them, some and others, or none.
 */
type Overlap = 'more' | 'fewer' | 'partly' | 'none';
function overlap(f: SpecialForm, x: SpecialForm): Overlap {
  const own = keeping(f.g.operations, poleOf(f)), p = poleOf(x);
  const found = new Set(f.g.operations.map((m): Overlap => {
    const its = keeping(f.g.operations, mulVec(m, p)), common = [...its].filter((i) => own.has(i)).length;
    return common === its.size ? 'more' : common === own.size ? 'fewer' : common > 1 ? 'partly' : 'none'; // the identity keeps every pole
  }));
  return (['more', 'fewer', 'partly'] as const).find((o) => found.has(o)) ?? 'none';
}
const overlapText = (f: SpecialForm, x: SpecialForm) => {
  const poles = t(`Die Pole von ${indices(f)} liegen`, `The poles of ${indices(f)}`);
  return `${poles} ${{
    more: t('auch auf diesen Elementen, aber zusätzlich auf weiteren; das Symbol nennt alle Elemente durch die Fläche.', 'also lie on these elements, but on others as well; the symbol names all elements through the face.'),
    fewer: t('nur auf einem Teil dieser Elemente.', 'lie on some of these elements only.'),
    partly: t('nur auf einem Teil dieser Elemente, dazu auf anderen.', 'lie on some of these elements only, and on others.'),
    none: t('auf anderen Symmetrieelementen.', 'lie on other symmetry elements.'),
  }[overlap(f, x)]}`;
};

/** How the face symmetry is read off the stereogram: the elements through the pole, by viewing direction. */
function readingText(f: SpecialForm): string {
  const { g } = f, p = poleOf(f);
  const passing = g.directions.map((d) => ({
    label: d.label, axis: d.axes.find((a) => Math.abs(dot(a.dir, p)) > 1 - 1e-6)?.symbol, planes: d.mirrors.filter((m) => Math.abs(dot(m.normal, p)) < 1e-6),
  }));
  const axis = passing.find((d) => d.axis)?.axis, inversion = !!axis?.startsWith('-');
  // of a rotoinversion axis only its rotations keep the pole
  const fold = !axis ? 0 : inversion ? { '-3': 3, '-4': 2, '-6': 3 }[axis as '-3' | '-4' | '-6'] : Number(axis);
  const planes = passing.flatMap((d) => d.planes), n = planes.length;
  // said of every pole of the form, so all of them must lie there
  const primitive = planes.some((m) => upright(m.normal)) && g.operations.every((m) => level(mulVec(m, p)));
  const places = [
    ...(axis ? [inversion ? t(`auf dem Symbol einer ${hmHTML(axis)}-Achse`, `on the symbol of a ${hmHTML(axis)} axis`) : t(`auf dem Symbol einer ${fold}-zähligen Achse`, `on the symbol of a ${fold}-fold axis`)] : []),
    ...(n ? [(n === 1 ? t('auf einer Spiegellinie', 'on a mirror line') : t(`auf ${COUNT[n]} Spiegellinien`, `on ${COUNT[n]} mirror lines`))
      + (!primitive ? '' : n === 1 ? t(', dem kräftigen Grundkreis', ', the bold primitive circle') : t(' (eine davon ist der kräftige Grundkreis)', ' (one of them is the bold primitive circle)'))] : []),
  ];
  const elements = passing.filter((d) => d.axis || d.planes.length).map((d) => {
    const own = [
      ...(d.axis ? [inversion ? t(`die ${hmHTML(d.axis)}-Achse entlang der Flächennormalen (den Pol hält davon nur die ${fold}-zählige Drehung fest)`, `the ${hmHTML(d.axis)} axis along the face normal (of which only the ${fold}-fold rotation keeps the pole in place)`)
        : t(`die ${fold}-zählige Achse entlang der Flächennormalen`, `the ${fold}-fold axis along the face normal`)] : []),
      ...(d.planes.length ? [planesText(d.planes.length)] : []),
    ];
    return t(`zu ${d.label} ${own.join(' und ')}`, `for ${d.label} ${own.join(' and ')}`);
  });
  const empty = passing.filter((d) => !d.axis && !d.planes.length).map((d) => d.label);
  const once = fold >= 3 && passing.some((d) => d.planes.length > 1)
    ? t(` Spiegelebenen derselben Blickrichtung, die die ${fold}-zählige Drehung ineinander überführt, sind gleichwertig und stehen im Symbol nur einmal.`, ` Mirror planes of the same viewing direction that the ${fold}-fold rotation maps onto each other are equivalent and stand in the symbol only once.`) : '';
  return t(`Im Stereogramm liegt jeder Pol der Form ${list(places)}. Diese Elemente gehen durch die Fläche: ${list(elements)}${empty.length ? `; zu ${list(empty)} keines` : ''}.`,
    `In the stereogram every pole of the form lies ${list(places)}. These elements pass through the face: ${list(elements)}${empty.length ? `; for ${list(empty)} none` : ''}.`) + once;
}

export const FACE_SYMMETRY: Gen = {
  id: 'gen-face-symmetry', chapter: 10, levels: [3], status: 'reviewed',
  params: () => SPECIAL_FORMS.filter((f) => MANY_SYMMETRIES.has(f.g.id)).map((f) => f.param).filter((p) => p !== ASKED_SYMMETRY),
  make(param) {
    const f = specialForm(param), { g, order, faces } = f;
    // distractors: other face symmetries of the group, those of the nearest order first
    const same = SPECIAL_FORMS.filter((x) => x.g === g && x.faceSymmetry !== f.faceSymmetry);
    const away = (x: SpecialForm) => Math.abs(Math.log(x.order / order));
    const wrong = same.filter((x, i) => same.findIndex((y) => y.faceSymmetry === x.faceSymmetry) === i).sort((a, b) => away(a) - away(b)).slice(0, 3);
    const symbol = hmHTML(f.faceSymmetry);
    return {
      type: 'image-text',
      learningGoal: t('ein orientiertes Symbol der Flächensymmetrie lesen, z. B. 4m.m oder ..m', 'to read an oriented symbol of the face symmetry, e.g. 4m.m or ..m'),
      question: t(`Das Stereogramm zeigt die Form ${indices(f)} der Punktgruppe ${settingSymbol(g)} über ihrem Symmetriegerüst. Welche Flächensymmetrie haben ihre Flächen?`, `The stereogram shows the form ${indices(f)} of the point group ${settingSymbol(g)} over its symmetry diagram. Which face symmetry do its faces have?`),
      image: `${formLink(f)}&indices=0`, imageAlt: t(`Stereogramm einer Form der Punktgruppe ${g.symbol} über dem Symmetriegerüst`, `Stereogram of a form of the point group ${g.symbol} over the symmetry diagram`),
      answers: [f, ...wrong].map((x) => hmHTML(x.faceSymmetry)),
      correct: [0],
      answerNotes: [null, ...wrong.map((x) => t(`${hmHTML(x.faceSymmetry)} ist die Flächensymmetrie der Form ${indices(x)} (${x.faces} Flächen).`, `${hmHTML(x.faceSymmetry)} is the face symmetry of the form ${indices(x)} (${x.faces} faces).`) + ` ${overlapText(f, x)}`)],
      explanation: `${readingText(f)} ${t(`Das orientierte Symbol schreibt sie je Blickrichtung (${g.directions.map((d) => d.label).join(', ')}) an eine Stelle, ein Punkt steht für keines: ${symbol} mit ${order} Operationen, also ${g.order}/${order} = ${faces} Flächen (Wyckoff-Lage ${faces}<i>${f.letter}</i>).`,
        `The oriented symbol gives each viewing direction (${g.directions.map((d) => d.label).join(', ')}) one position, a dot stands for none: ${symbol} with ${order} operations, hence ${g.order}/${order} = ${faces} faces (Wyckoff position ${faces}<i>${f.letter}</i>).`)}`,
      notes: 'lagesymbol', app: `${formLink(f)}&pattern=1`, source: FORM_SOURCE,
    };
  },
};

// ------------------------------------------------------------------ crystal ↔ stereogram
/** Number of places in a stereogram: in the centre, on the primitive circle, elsewhere with a pole above and below, or with one only. */
export type PoleCount = { centre: number, primitive: number, double: number, single: number };
type Pattern = { text: string, count: PoleCount };
const pattern = (text: string, centre: number, primitive: number, double: number, single: number): Pattern => ({ text, count: { centre, primitive, double, single } });
type Body = {
  /** link address of the app */
  app: string,
  /** German nominative and genitive, English “the …” and “of the …” */
  name: string, of: string,
  /** an open form, closed by the pinacoid */
  closed?: boolean,
  /** the stereogram in words; the test counts and measures it */
  shown: Pattern,
};

/** ρ in a text, with the decimal sign of the language */
const rho = (x: number) => `ρ = ${t(String(x).replace('.', ','), String(x))}°`;
const ca = (x: number) => `c/a = ${t(String(x).replace('.', ','), String(x))}`;

export const BODIES = {
  cube: { app: '#m=forms&g=m-3m&f=1,0,0', name: t('der Würfel {100}', 'the cube {100}'), of: t('des Würfels {100}', 'of the cube {100}'),
    shown: pattern(t('ein Punkt im Kreis in der Mitte (Deck- und Grundfläche) und vier Pole auf dem Grundkreis im Abstand von 90°', 'a dot in a circle in the centre (top and bottom face) and four poles on the primitive circle, 90° apart'), 1, 4, 0, 0) },
  octahedron: { app: '#m=forms&g=m-3m&f=1,1,1', name: t('das Oktaeder {111}', 'the octahedron {111}'), of: t('des Oktaeders {111}', 'of the octahedron {111}'),
    shown: pattern(t(`vier Punkte im Kreis auf den Diagonalen, bei ${rho(54.7)}`, `four dots in circles on the diagonals, at ${rho(54.7)}`), 0, 0, 4, 0) },
  rhombicDodecahedron: { app: '#m=forms&g=m-3m&f=0,1,1', name: t('das Rhombendodekaeder {110}', 'the rhombic dodecahedron {110}'), of: t('des Rhombendodekaeders {110}', 'of the rhombic dodecahedron {110}'),
    shown: pattern(t(`vier Pole auf dem Grundkreis (auf den Diagonalen) und vier Punkte im Kreis bei ${rho(45)} (oben, unten, links, rechts)`, `four poles on the primitive circle (on the diagonals) and four dots in circles at ${rho(45)} (top, bottom, left, right)`), 0, 4, 4, 0) },
  tetrahedron: { app: '#m=forms&g=-43m&f=1,1,1', name: t('das Tetraeder {111}', 'the tetrahedron {111}'), of: t('des Tetraeders {111}', 'of the tetrahedron {111}'),
    shown: pattern(t('vier Pole auf den Diagonalen, abwechselnd ● (obere Halbkugel) und ○ (untere Halbkugel)', 'four poles on the diagonals, alternately ● (upper hemisphere) and ○ (lower hemisphere)'), 0, 0, 0, 4) },
  tetragonalPrism: { app: '#m=forms&g=4/mmm&f=1,0,0&open=0', name: t('das tetragonale Prisma {100} mit Pinakoid {001}', 'the tetragonal prism {100} with pinacoid {001}'), of: t('des tetragonalen Prismas {100} mit Pinakoid {001}', 'of the tetragonal prism {100} with pinacoid {001}'), closed: true,
    shown: pattern(t('vier Pole auf dem Grundkreis im Abstand von 90° und der graue Punkt im Kreis des Pinakoids in der Mitte', 'four poles on the primitive circle, 90° apart, and the grey dot in a circle of the pinacoid in the centre'), 1, 4, 0, 0) },
  hexagonalPrism: { app: '#m=forms&g=6/mmm&f=1,0,0&open=0', name: t('das hexagonale Prisma {100} mit Pinakoid {001}', 'the hexagonal prism {100} with pinacoid {001}'), of: t('des hexagonalen Prismas {100} mit Pinakoid {001}', 'of the hexagonal prism {100} with pinacoid {001}'), closed: true,
    shown: pattern(t('sechs Pole auf dem Grundkreis im Abstand von 60° und der graue Punkt im Kreis des Pinakoids in der Mitte', 'six poles on the primitive circle, 60° apart, and the grey dot in a circle of the pinacoid in the centre'), 1, 6, 0, 0) },
  tetragonalDipyramid: { app: '#m=forms&g=4/mmm&f=1,1,1&ca=1.8', name: t('die tetragonale Dipyramide {111}', 'the tetragonal dipyramid {111}'), of: t('der tetragonalen Dipyramide {111}', 'of the tetragonal dipyramid {111}'),
    shown: pattern(t(`vier Punkte im Kreis auf den Diagonalen, bei ${rho(68.6)} (spitze Dipyramide, ${ca(1.8)})`, `four dots in circles on the diagonals, at ${rho(68.6)} (steep dipyramid, ${ca(1.8)})`), 0, 0, 4, 0) },
  hexagonalDipyramid: { app: '#m=forms&g=6/mmm&f=1,0,1', name: t('die hexagonale Dipyramide {101}', 'the hexagonal dipyramid {101}'), of: t('der hexagonalen Dipyramide {101}', 'of the hexagonal dipyramid {101}'),
    shown: pattern(t(`sechs Punkte im Kreis im Abstand von 60°, bei ${rho(51.8)} (${ca(1.1)})`, `six dots in circles, 60° apart, at ${rho(51.8)} (${ca(1.1)})`), 0, 0, 6, 0) },
  rhombohedron: { app: '#m=forms&g=-3m1&f=1,0,1', name: t('das Rhomboeder {101}', 'the rhombohedron {101}'), of: t('des Rhomboeders {101}', 'of the rhombohedron {101}'),
    shown: pattern(t(`sechs Pole im Abstand von 60°, abwechselnd ● und ○, bei ${rho(51.8)} (${ca(1.1)})`, `six poles, 60° apart, alternately ● and ○, at ${rho(51.8)} (${ca(1.1)})`), 0, 0, 0, 6) },
  trigonalPrism: { app: '#m=forms&g=-6m2&f=1,0,0&open=0', name: t('das trigonale Prisma {100} mit Pinakoid {001}', 'the trigonal prism {100} with pinacoid {001}'), of: t('des trigonalen Prismas {100} mit Pinakoid {001}', 'of the trigonal prism {100} with pinacoid {001}'), closed: true,
    shown: pattern(t('drei Pole auf dem Grundkreis im Abstand von 120° und der graue Punkt im Kreis des Pinakoids in der Mitte', 'three poles on the primitive circle, 120° apart, and the grey dot in a circle of the pinacoid in the centre'), 1, 3, 0, 0) },
  rhombicDipyramid: { app: '#m=forms&g=mmm&f=1,1,1&ba=1.4&ca=0.6', name: t('die rhombische Dipyramide {111}', 'the rhombic dipyramid {111}'), of: t('der rhombischen Dipyramide {111}', 'of the rhombic dipyramid {111}'),
    shown: pattern(t(`vier Punkte im Kreis bei ${rho(36.4)} (flache Dipyramide, ${ca(0.6)}), als Rechteck statt Quadrat angeordnet, weil a ≠ b: Die Pole liegen näher bei der kürzeren Achse a (oben und unten)`, `four dots in circles at ${rho(36.4)} (flat dipyramid, ${ca(0.6)}), arranged as a rectangle instead of a square because a ≠ b: the poles lie closer to the shorter axis a (top and bottom)`), 0, 0, 4, 0) },
} satisfies Record<string, Body>;
type BodyId = keyof typeof BODIES;
const body = (id: BodyId): Body => BODIES[id];

/** Crystal, level and three crystals with a similar stereogram that can still be told apart. */
const BODY_TASKS: readonly { body: BodyId, level: Level, others: [BodyId, BodyId, BodyId] }[] = [
  { body: 'cube', level: 1, others: ['octahedron', 'rhombicDodecahedron', 'hexagonalPrism'] },
  { body: 'octahedron', level: 1, others: ['cube', 'tetrahedron', 'rhombicDodecahedron'] },
  { body: 'rhombicDodecahedron', level: 1, others: ['cube', 'octahedron', 'tetrahedron'] },
  { body: 'tetrahedron', level: 1, others: ['octahedron', 'cube', 'rhombicDodecahedron'] },
  { body: 'tetragonalPrism', level: 1, others: ['hexagonalPrism', 'tetragonalDipyramid', 'hexagonalDipyramid'] },
  { body: 'hexagonalPrism', level: 1, others: ['tetragonalPrism', 'hexagonalDipyramid', 'trigonalPrism'] },
  { body: 'tetragonalDipyramid', level: 1, others: ['hexagonalDipyramid', 'tetragonalPrism', 'rhombicDodecahedron'] },
  { body: 'hexagonalDipyramid', level: 1, others: ['tetragonalDipyramid', 'hexagonalPrism', 'rhombicDodecahedron'] },
  // level 2: the distractors differ in one detail only (● and ○, distance from the centre, azimuth)
  { body: 'rhombohedron', level: 2, others: ['hexagonalDipyramid', 'trigonalPrism', 'tetrahedron'] },
  { body: 'trigonalPrism', level: 2, others: ['hexagonalPrism', 'tetragonalPrism', 'rhombohedron'] },
  { body: 'rhombicDipyramid', level: 2, others: ['tetragonalDipyramid', 'octahedron', 'hexagonalDipyramid'] },
  { body: 'octahedron', level: 2, others: ['tetragonalDipyramid', 'rhombicDipyramid', 'tetrahedron'] },
];

type Direction = '001' | '111' | '110';
const DIRECTIONS: readonly Direction[] = ['001', '111', '110'];
type TurnedId = 'cube' | 'octahedron' | 'rhombicDodecahedron';
/** The stereograms of the cubic bodies with each of the three projection directions. */
export const TURNED: Record<TurnedId, Record<Direction, Pattern>> = {
  cube: {
    '001': BODIES.cube.shown,
    111: pattern(t(`sechs Pole im Abstand von 60°, abwechselnd ● und ○, bei ${rho(54.7)}; in der Mitte liegt eine Ecke, kein Pol`, `six poles, 60° apart, alternately ● and ○, at ${rho(54.7)}; in the centre there is a corner, not a pole`), 0, 0, 0, 6),
    110: pattern(t(`zwei Pole auf dem Grundkreis (oben und unten) und zwei Punkte im Kreis (links und rechts), bei ${rho(45)}`, `two poles on the primitive circle (top and bottom) and two dots in circles (left and right), at ${rho(45)}`), 0, 2, 2, 0),
  },
  octahedron: {
    '001': BODIES.octahedron.shown,
    111: pattern(t(`ein Punkt im Kreis in der Mitte und sechs Pole im Abstand von 60°, abwechselnd ● und ○, bei ${rho(70.5)}`, `a dot in a circle in the centre and six poles, 60° apart, alternately ● and ○, at ${rho(70.5)}`), 1, 0, 0, 6),
    110: pattern(t(`vier Pole auf dem Grundkreis und zwei Punkte im Kreis (oben und unten), bei ${rho(35.3)}`, `four poles on the primitive circle and two dots in circles (top and bottom), at ${rho(35.3)}`), 0, 4, 2, 0),
  },
  rhombicDodecahedron: {
    '001': BODIES.rhombicDodecahedron.shown,
    111: pattern(t(`sechs Pole auf dem Grundkreis und sechs Pole im Abstand von 60°, abwechselnd ● und ○, bei ${rho(35.3)}`, `six poles on the primitive circle and six poles, 60° apart, alternately ● and ○, at ${rho(35.3)}`), 0, 6, 0, 6),
    110: pattern(t(`ein Punkt im Kreis in der Mitte, zwei Pole auf dem Grundkreis (links und rechts) und vier Punkte im Kreis, bei ${rho(60)}`, `a dot in a circle in the centre, two poles on the primitive circle (left and right) and four dots in circles, at ${rho(60)}`), 1, 2, 4, 0),
  },
};

/** The link of a body with a projection direction; the crystal without the symmetry elements. */
export const bodyLink = (id: BodyId, direction: Direction = '001') => `${body(id).app}${direction === '001' ? '' : `&proj=${direction}`}&elements=0`;
/** Seen more from above where the rotation symmetry about the projection direction would not be seen otherwise. */
const steep = (id: BodyId, direction: Direction) => (id === 'rhombicDodecahedron' && direction !== '110' ? '&from=45,30' : '');
const stereogram = (id: BodyId, direction?: Direction): ImageAnswer => ({
  app: `${bodyLink(id, direction)}&indices=0`, alt: `${t('Stereogramm', 'Stereogram')}: ${(direction ? TURNED[id as TurnedId][direction] : body(id).shown).text}`,
});
const drawing = (id: BodyId, direction?: Direction): ImageAnswer => ({
  app: `3d${bodyLink(id, direction)}${steep(id, direction ?? '001')}`,
  alt: `${t('Räumliche Zeichnung', 'Drawing in space')}: ${body(id).name.replace(/^(der|die|das|the) /, '')}${direction ? t(`, [${direction}] senkrecht`, `, [${direction}] upright`) : ''}`,
});

const ARROW = t('Die Projektionsrichtung ist in den Zeichnungen senkrecht (Pfeil).', 'In the drawings the projection direction is upright (arrow).');
const ARROW_IMAGE = t('Die Projektionsrichtung ist im Bild senkrecht (Pfeil).', 'In the picture the projection direction is upright (arrow).');
const RULE = t('Flächen parallel zur Projektionsrichtung haben ihre Pole auf dem Grundkreis, Flächen senkrecht dazu im Mittelpunkt.', 'Faces parallel to the projection direction have their poles on the primitive circle, faces perpendicular to it in the centre.');
const GREY = t('Grau: das Pinakoid, mit dem die App das offene Prisma schliesst.', 'Grey: the pinacoid with which the app closes the open prism.');

/** Parameter: d:… drawing → stereogram, s:… stereogram → drawing; at level 2 with “-2”, as a body may occur at both. */
const bodyParam = ({ body: id, level: l }: (typeof BODY_TASKS)[number]) => (l === 1 ? id : `${id}-2`);

export const BODY: Gen = {
  id: 'gen-body', chapter: 6, levels: [1, 2], status: 'reviewed',
  params: (s: Level) => BODY_TASKS.filter((x) => x.level === s).flatMap((x) => [`d:${bodyParam(x)}`, `s:${bodyParam(x)}`]),
  make(param) {
    const [from, key] = param.split(':');
    const task = BODY_TASKS.find((x) => bodyParam(x) === key)!, { name, shown, closed } = body(task.body);
    const common = {
      type: 'image-image' as const,
      learningGoal: t('das Stereogramm einfacher Kristallformen zeichnen und ein Stereogramm einem Körper zuordnen', 'to draw the stereogram of simple crystal forms and to assign a stereogram to a solid'),
      correct: [0],
      explanation: [t(`Der Kristall ist ${name}. Stereogramm dazu: ${shown.text}.`, `The crystal is ${name}. Its stereogram: ${shown.text}.`), ...(shown.count.centre || shown.count.primitive ? [RULE] : []), ...(closed ? [GREY] : [])].join(' '),
      notes: 'form', app: bodyLink(task.body),
      source: t('Formen nach Borchardt-Ott & Sowa (2018), Abschn. 5.2 (S. 35), 5.4 (Abb. 5.13, S. 43) und Abb. 15.2 (S. 358–360)', 'Forms after Borchardt-Ott & Sowa (2018), Sect. 5.2 (p. 35), 5.4 (Fig. 5.13, p. 43) and Fig. 15.2 (pp. 358–360)'),
    };
    const all = [task.body, ...task.others], [image, answer] = from === 'd' ? [drawing, stereogram] : [stereogram, drawing];
    const shownImage = image(task.body);
    return {
      ...common, image: shownImage.app, imageAlt: shownImage.alt, answers: all.map((id) => answer(id)),
      question: from === 'd' ? `${t('Welches Stereogramm zeigt die Flächenpole dieses Kristalls?', 'Which stereogram shows the face poles of this crystal?')} ${ARROW_IMAGE}`
        : `${t('Zu welchem Kristall gehört dieses Stereogramm?', 'To which crystal does this stereogram belong?')} ${ARROW}`,
      answerNotes: [null, ...task.others.map((id) => (from === 'd' ? t(`Das ist das Stereogramm ${body(id).of}: ${body(id).shown.text}.`, `That is the stereogram ${body(id).of}: ${body(id).shown.text}.`)
        : t(`Das ist ${body(id).name}. Stereogramm dazu: ${body(id).shown.text}.`, `That is ${body(id).name}. Its stereogram: ${body(id).shown.text}.`)))],
    };
  },
};

// ------------------------------------------------------------------ one crystal, three projection directions
const OTHER_BODY: Record<TurnedId, TurnedId> = { cube: 'octahedron', octahedron: 'cube', rhombicDodecahedron: 'cube' };
/** The drawings of the cube with [111] and with [110] upright look nearly the same: they never stand in one question. */
const alike = (id: TurnedId, a: Direction, b: Direction) => id === 'cube' && a !== b && a !== '001' && b !== '001';
const SEEN: Record<Direction, string> = {
  '001': t('die vierzählige Symmetrie', 'the 4-fold symmetry'),
  111: t(`die dreizählige Symmetrie (genauer ${hmHTML('-3')}: ● und ○ wechseln ab)`, `the 3-fold symmetry (more precisely ${hmHTML('-3')}: ● and ○ alternate)`),
  110: t('die zweizählige Symmetrie', 'the 2-fold symmetry'),
};

export const PROJECTION: Gen = {
  id: 'gen-projection', chapter: 6, levels: [2], status: 'reviewed',
  params: () => (Object.keys(TURNED) as TurnedId[]).flatMap((id) => DIRECTIONS.flatMap((d) => [`d:${id}:${d}`, `s:${id}:${d}`])),
  make(param) {
    const [from, id, direction] = param.split(':') as [string, TurnedId, Direction];
    const others = DIRECTIONS.filter((d) => d !== direction), other = OTHER_BODY[id], { name, of } = body(id);
    const common = {
      type: 'image-image' as const,
      learningGoal: t('erklären, was sich bei einer anderen Projektionsrichtung am Stereogramm ändert und was gleich bleibt', 'to explain what changes in the stereogram with a different projection direction and what stays the same'),
      correct: [0],
      explanation: t(`Hier ist [${direction}] die Projektionsrichtung; man sieht ${SEEN[direction]} um diese Richtung. Stereogramm ${of}: ${TURNED[id][direction].text}. Eine andere Projektionsrichtung dreht den Kristall auf der Umkugel: Das Stereogramm sieht anders aus, die Winkel zwischen den Flächennormalen bleiben gleich.`,
        `Here [${direction}] is the projection direction; the picture shows ${SEEN[direction]} about this direction. Stereogram ${of}: ${TURNED[id][direction].text}. A different projection direction turns the crystal in the projection sphere: the stereogram looks different, the angles between the face normals stay the same.`),
      notes: 'lage', app: bodyLink(id, direction),
      source: t('Borchardt-Ott & Sowa (2018), Abschn. 5.6 (Drehung eines Oktaeders, Abb. 5.23, S. 49)', 'Borchardt-Ott & Sowa (2018), Sect. 5.6 (rotation of an octahedron, Fig. 5.23, p. 49)'),
    };
    if (from === 'd') {
      const image = drawing(id, direction);
      return {
        ...common, image: image.app, imageAlt: image.alt,
        question: `${t('Welches Stereogramm zeigt die Flächenpole dieses Kristalls in der gezeichneten Lage?', 'Which stereogram shows the face poles of this crystal in the orientation drawn?')} ${ARROW_IMAGE}`,
        answers: [stereogram(id, direction), ...others.map((d) => stereogram(id, d)), stereogram(other, direction)],
        answerNotes: [null,
          ...others.map((d) => t(`Das ist das Stereogramm ${of} mit [${d}] als Projektionsrichtung: ${TURNED[id][d].text}.`, `That is the stereogram ${of} with [${d}] as the projection direction: ${TURNED[id][d].text}.`)),
          t(`Das ist das Stereogramm ${body(other).of} in derselben Lage: ${TURNED[other][direction].text}.`, `That is the stereogram ${body(other).of} in the same orientation: ${TURNED[other][direction].text}.`)],
      };
    }
    const turned = others.reduce<Direction[]>((kept, d) => ([direction, ...kept].some((k) => alike(id, k, d)) ? kept : [...kept, d]), []);
    const bodies: TurnedId[] = turned.length < others.length ? [other, 'rhombicDodecahedron'] : [other];
    const image = stereogram(id, direction);
    return {
      ...common, image: image.app, imageAlt: image.alt,
      question: `${t('Welche Zeichnung zeigt den Kristall in der Lage, zu der dieses Stereogramm gehört?', 'Which drawing shows the crystal in the orientation to which this stereogram belongs?')} ${ARROW}`,
      answers: [drawing(id, direction), ...turned.map((d) => drawing(id, d)), ...bodies.map((b) => drawing(b, direction))],
      answerNotes: [null,
        ...turned.map((d) => t(`Das ist ${name} mit [${d}] als Projektionsrichtung (in der Zeichnung senkrecht). Stereogramm dazu: ${TURNED[id][d].text}.`, `That is ${name} with [${d}] as the projection direction (upright in the drawing). Its stereogram: ${TURNED[id][d].text}.`)),
        ...bodies.map((b) => t(`Das ist ${body(b).name} in derselben Lage. Stereogramm dazu: ${TURNED[b][direction].text}.`, `That is ${body(b).name} in the same orientation. Its stereogram: ${TURNED[b][direction].text}.`))],
    };
  },
};

// ------------------------------------------------------------------ symmetry diagram in space ↔ stereogram
/** Cubic diagrams with many elements cannot be read as a fixed drawing; they stay with DIAGRAM. */
export const UNREADABLE: readonly GroupId[] = ['m-3m', '432', '-43m', 'm-3'];
/** Crystal systems from which distractors may come besides NEIGHBOURS. */
const RELATED: Partial<Record<System, System[]>> = { tetragonal: ['orthorhombic'], hexagonal: ['trigonal'] };

const sum = (n: Record<string, number>) => Object.values(n).reduce((a, b) => a + b, 0);
/** In how many elements two diagrams differ. */
const apart = (a: PointGroup, b: PointGroup) => { const p = kinds(a), q = kinds(b); return Object.keys({ ...p, ...q }).reduce((n, k) => n + Math.abs((p[k] ?? 0) - (q[k] ?? 0)), 0); };

/**
 * The three most similar diagrams, so that none is wrong at first sight: if possible at most two elements more or fewer
 * than shown. At least one has the same axis along c, and one the same answer to whether a mirror plane lies
 * perpendicular to c, so that the correct one is not the only one with a feature.
 */
function similarGroups(g: PointGroup): PointGroup[] {
  const size = (x: PointGroup) => sum(kinds(x)), own = size(g);
  const systems = [g.system, ...(NEIGHBOURS[g.system] ?? []), ...(RELATED[g.system] ?? [])];
  // an empty diagram beside one with elements stands out as well
  const pool = systems.flatMap((s) => inSystem(s, g)).filter((x) => !UNREADABLE.includes(x.id) && (own === 0 || x.id !== '1'));
  const sorted = (l: PointGroup[]) => [...l].sort((a, b) => apart(g, a) - apart(g, b));
  let near = pool;
  for (let tolerance = 2; tolerance <= 16; tolerance++) {
    near = pool.filter((x) => Math.abs(size(x) - own) <= tolerance);
    if (near.length >= 3) break;
  }
  const candidates = sorted(near), further = sorted(pool).filter((x) => size(x) <= own + 2 && size(x) >= own - 4);
  const chosen: PointGroup[] = [];
  const features = [(x: PointGroup) => x.axes.find((a) => upright(a.dir))?.symbol, (x: PointGroup) => x.mirrors.some((m) => upright(m.normal))];
  for (const feature of features) {
    const same = (x: PointGroup) => feature(x) === feature(g);
    if (chosen.some(same)) continue;
    const next = [...candidates, ...further].find((x) => !chosen.includes(x) && same(x));
    if (next) chosen.push(next);
  }
  return [...new Set([...chosen, ...candidates])].slice(0, 3);
}

/** How the elements of a diagram appear in the stereogram. */
function appearanceText({ axes, mirrors, centrosymmetric }: PointGroup): string {
  const along = axes.some((a) => upright(a.dir)), flat = axes.filter((a) => level(a.dir)).length;
  const planes = mirrors.filter((m) => !upright(m.normal)).length, parts: string[] = [];
  if (along) parts.push(t('die Achse ∥ c als Symbol in der Mitte', 'the axis ∥ c as a symbol in the centre'));
  if (flat) parts.push(flat === 1 ? t('die Achse in der Projektionsebene als Symbole an beiden Enden auf dem Grundkreis', 'the axis in the projection plane as symbols at both ends on the primitive circle') : t('die Achsen in der Projektionsebene als Symbole an beiden Enden auf dem Grundkreis', 'the axes in the projection plane as symbols at both ends on the primitive circle'));
  if (planes) parts.push(planes === 1 ? t('die Spiegelebene ∥ c als Durchmesser', 'the mirror plane ∥ c as a diameter') : t('die Spiegelebenen ∥ c als Durchmesser (Grosskreise)', 'the mirror planes ∥ c as diameters (great circles)'));
  if (mirrors.length > planes) parts.push(t('die Spiegelebene ⊥ c als kräftiger Grundkreis', 'the mirror plane ⊥ c as the bold primitive circle'));
  if (centrosymmetric) parts.push(along ? t('das Inversionszentrum als Punkt im Achsensymbol', 'the inversion centre as a dot in the axis symbol') : t('das Inversionszentrum als kleiner Kreis in der Mitte', 'the inversion centre as a small circle in the centre'));
  if (!parts.length) return t('Ohne Symmetrieelemente bleibt im Stereogramm nur der Grundkreis.', 'Without symmetry elements only the primitive circle remains in the stereogram.');
  const one = parts.length === 1 && flat < 2 && planes < 2;
  return t(`Im Stereogramm ${one ? 'erscheint' : 'erscheinen'} ${list(parts)}.`, `The stereogram shows ${list(parts)}.`);
}

const spaceDiagram = (g: PointGroup): ImageAnswer => ({ app: `3d#m=group&g=${g.id}`, alt: `${t('Räumliche Zeichnung eines Symmetriegerüsts', 'Drawing in space of a symmetry diagram')}: ${placedElementsText(g)}` });
const flatDiagram = (g: PointGroup): ImageAnswer => ({ app: diagramImage(g.id), alt: `${t('Stereogramm eines Symmetriegerüsts', 'Stereogram of a symmetry diagram')}: ${placedElementsText(g)}` });

export const SPACE_DIAGRAM: Gen = {
  id: 'gen-space-diagram', chapter: 4, levels: [1, 2], status: 'reviewed',
  /** d:… drawing → stereogram, s:… stereogram → drawing */
  params: (s: Level) => (DIAGRAM.params(s) as GroupId[]).filter((id) => !UNREADABLE.includes(id) && otherGroups(pointGroup(id)).filter((x) => !UNREADABLE.includes(x.id)).length >= 3).flatMap((id) => [`d:${id}`, `s:${id}`]),
  make(param) {
    const g = pointGroup(param.slice(2) as GroupId), wrong = similarGroups(g), fromDrawing = param.startsWith('d:');
    const [image, answer] = fromDrawing ? [spaceDiagram(g), flatDiagram] : [flatDiagram(g), spaceDiagram];
    return {
      type: 'image-image',
      learningGoal: fromDrawing ? t('die Symmetrieelemente einer Punktgruppe ins Stereogramm einzeichnen', 'to draw the symmetry elements of a point group into the stereogram') : t('ein Stereogramm einer Symmetrie zuordnen', 'to assign a stereogram to a symmetry'),
      question: fromDrawing ? t('Welches Stereogramm zeigt dieses Symmetriegerüst? Die c-Achse liegt in Projektionsrichtung und steht im Bild senkrecht (Pfeil).', 'Which stereogram shows this symmetry diagram? The c axis lies in the projection direction and is upright in the picture (arrow).')
        : t('Welche räumliche Zeichnung zeigt das Symmetriegerüst zu diesem Stereogramm? Die c-Achse liegt in Projektionsrichtung und steht in den Zeichnungen senkrecht (Pfeil).', 'Which drawing in space shows the symmetry diagram of this stereogram? The c axis lies in the projection direction and is upright in the drawings (arrow).'),
      image: image.app, imageAlt: image.alt,
      answers: [g, ...wrong].map(answer),
      correct: [0],
      answerNotes: [null, ...wrong.map((x) => difference(g, x))],
      explanation: `${t(`Das ist das Symmetriegerüst von ${settingSymbol(g)}: ${elementsText(g)}.`, `This is the symmetry diagram of ${settingSymbol(g)}: ${elementsText(g)}.`)} ${appearanceText(g)}`,
      notes: 'elemente', app: diagramLink(g.id),
      source: t('nach Borchardt-Ott & Sowa (2018), Abschn. 5.4 (S. 43) und Abb. 7.8–7.13', 'after Borchardt-Ott & Sowa (2018), Sect. 5.4 (p. 43) and Figs. 7.8–7.13'),
    };
  },
};

export const GENERATORS: Generator[] = [DIAGRAM, FACE_COUNT, FACE_SYMMETRY, BODY, PROJECTION, SPACE_DIAGRAM];
