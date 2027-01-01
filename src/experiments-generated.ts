// Experiments with changing tasks: many tasks of one kind from the data of the app, as the generators of the quiz. Their
// statements come from the same modules as the drawings; tests/experiments.test.ts checks them for every parameter. The
// fixed experiments are in experiments.ts.

import { t } from '@symcrys/app-kit/js/language.js';
import { crystalForms, faceNormalOf, GROUP_IDS, pointGroup, settingsOf } from './core.ts';
import { formName } from './form-names.ts';
import { anglesOf } from './scene.ts';
import { rhoOf } from './state.ts';
import { hklHTML, hmHTML } from './text.ts';
import { dot, normalize } from './vectors.ts';

import type { CrystalFormKind, GroupId } from './core.ts';
import type { AppExperiment } from './experiments.ts';

/** Number with four decimals, as in the link address of the app. */
const exact = (x: number) => String(Number(x.toFixed(4)));

/** The groups with at least four operations, each in its first setting. */
const groups = () => GROUP_IDS.filter((id) => pointGroup(id).order >= 4 && settingsOf(pointGroup(id).symbol)[0] === id);

/** What passes through a pole, from its oriented site symmetry symbol (as “..m” or “4m.m”): an n-fold axis and mirror planes. */
export function placeOf(symbol: string): { n: number, mirrors: number, order: number, plain: string } {
  const s = symbol.replace(/\./g, '');
  const n = Math.max(1, ...[...s].filter((c) => /\d/.test(c)).map(Number));
  const mirrors = s.includes('m') ? n : 0;
  const plain = !mirrors ? String(n) : n === 1 ? 'm' : n === 2 ? 'mm2' : n === 3 ? '3m' : `${n}mm`;
  return { n, mirrors, order: mirrors ? 2 * n : n, plain };
}

const FOLD: Record<number, [string, string]> = { 2: ['2-zähligen', 'twofold'], 3: ['3-zähligen', 'threefold'], 4: ['4-zähligen', 'fourfold'], 6: ['6-zähligen', 'sixfold'] };

/** The place of the pole in words; a rotoinversion axis is called so, as in the app, although only its rotations keep the pole. */
function placeText(symbol: string, axis: string | undefined): string {
  const { n, mirrors } = placeOf(symbol);
  const planes = mirrors > 1 ? t(`, in der sich ${mirrors} Spiegelebenen schneiden`, ` in which ${mirrors} mirror planes intersect`) : '';
  if (axis?.startsWith('-')) return t(`auf einer ${hmHTML(axis)}-Achse${planes}`, `on a ${hmHTML(axis)} axis${planes}`);
  if (n > 1) return t(`auf einer ${FOLD[n][0]} Drehachse${planes}`, `on a ${FOLD[n][1]} rotation axis${planes}`);
  return mirrors ? t('auf einer Spiegelebene', 'on a mirror plane') : t('in allgemeiner Lage, also auf keinem Symmetrieelement', 'in a general position, that is, on no symmetry element');
}

/** The rotations of a rotoinversion axis, the only part of it that keeps a pole on the axis. */
const rotationsOf = (axis: string | undefined) => (!axis?.startsWith('-') ? '' : axis === '-4'
  ? t(`Von der ${hmHTML(axis)}-Achse hält nur die Drehung um 180° den Pol fest. `, `Of the ${hmHTML(axis)} axis only the rotation by 180° keeps the pole. `)
  : t(`Von der ${hmHTML(axis)}-Achse halten nur die Drehungen um 120° und 240° den Pol fest. `, `Of the ${hmHTML(axis)} axis only the rotations by 120° and 240° keep the pole. `));

/** Up to two wrong answers from typical errors, none larger than the order of the group, with the right one in order. */
function answers(right: number, order: number, typical: number[]) {
  const wrong = [...new Set(typical)].filter((x) => x !== right && Number.isInteger(x) && x >= 1 && x <= order).slice(0, 2);
  const all = [right, ...wrong].sort((a, b) => a - b);
  return { guess: all.map(String), correct: all.indexOf(right) };
}

/** A pole task: group and Wyckoff letter; the pole is that of the first form in this position. */
export function poleTask(param: string) {
  const [id, letter] = param.split(':') as [GroupId, string];
  const form = crystalForms(id).find((f) => f.letter === letter) as CrystalFormKind;
  const group = pointGroup(id);
  const normal = normalize(faceNormalOf(id, form.hkl));
  const { theta, az } = anglesOf(normal);
  const rho = exact(rhoOf(theta));
  return {
    group, count: form.faces, symbol: form.faceSymmetry,
    axis: group.axes.find((a) => Math.abs(dot(a.dir, normal)) > 1 - 1e-6)?.symbol as string | undefined,
    hash: `#m=group&g=${id}&rho=${rho}${rho === '0' ? '' : `&az=${exact(az)}`}`,
  };
}

const poleQuestion = (param: string) => {
  const { group, symbol, axis } = poleTask(param);
  return t(`${hmHTML(group.symbol)} hat ${group.order} Operationen. Der Ausgangspol liegt ${placeText(symbol, axis)}. Wie viele Pole entstehen?`,
    `${hmHTML(group.symbol)} has ${group.order} operations. The starting pole lies ${placeText(symbol, axis)}. How many poles arise?`);
};

let poleParams: string[] | undefined;
/** Number of poles, from the group and the place of the pole. Positions whose question reads the same occur once. */
export const POLE_COUNT: AppExperiment = {
  id: 'pole-count', mode: 'group', chapter: 10, title: t('Wie viele Pole?', 'How many poles?'),
  params() {
    if (!poleParams) {
      const all = groups().flatMap((id) => [...new Set(crystalForms(id).map((f) => f.letter))].map((l) => `${id}:${l}`));
      poleParams = [...new Map(all.reverse().map((p) => [poleQuestion(p), p])).values()].reverse();
    }
    return poleParams;
  },
  make(param: string) {
    const { group, count, symbol, axis, hash } = poleTask(param);
    const { order, plain } = placeOf(symbol);
    return [{
      question: poleQuestion(param),
      // typical errors: the place forgotten, the order of the site symmetry, twice or half as many
      ...answers(count, group.order, [group.order, count * 2, count / 2, order, 1]),
      action: { text: t(`${hmHTML(group.symbol)} mit diesem Pol zeigen`, `Show ${hmHTML(group.symbol)} with this pole`), hash },
      observation: count === 1 ? t('Ein einziger Pol.', 'A single pole.') : t(`${count} Pole.`, `${count} poles.`),
      explanation: order === 1
        ? t(`Jede der ${group.order} Operationen bringt den Pol an eine andere Stelle. Mehr Pole als Operationen kann es nie geben.`, `Each of the ${group.order} operations takes the pole to a different place. There can never be more poles than operations.`)
        : t(`${rotationsOf(axis)}Die Lagesymmetrie ${hmHTML(plain)} hat ${order} Operationen; sie halten den Pol fest. Je mehr das sind, desto weniger Bilder hat er: Polzahl mal Ordnung der Lagesymmetrie ergibt die Ordnung der Gruppe, ${count} · ${order} = ${group.order}.`,
          `${rotationsOf(axis)}The site symmetry ${hmHTML(plain)} has ${order} operations, and they keep the pole in place. The more they are, the fewer images it has: number of poles times order of the site symmetry gives the order of the group, ${count} · ${order} = ${group.order}.`),
      notes: 'multiplizitaet',
    }];
  },
};

/** The setting, where the symbol in the question does not name it: the same indices may give another form there. */
function settingText(id: GroupId): string {
  const { symbol, system } = pointGroup(id);
  if (settingsOf(symbol).length < 2 || symbol === id) return '';
  return system === 'monoclinic' ? t(`eindeutige Achse <i>${id.slice(-1)}</i>, `, `unique axis <i>${id.slice(-1)}</i>, `) : t(`Aufstellung ${hmHTML(id)}, `, `setting ${hmHTML(id)}, `);
}

/** A form task: group and indices of the face. */
export function formTask(param: string) {
  const [id, face] = param.split(':') as [GroupId, string];
  return { group: pointGroup(id), setting: settingText(id), form: crystalForms(id).find((f) => f.face === face) as CrystalFormKind, hash: `#m=forms&g=${id}&f=${face}&open=1` };
}

let formParams: string[] | undefined;
/** Number of faces of a form with at least three faces. */
export const FACE_COUNT: AppExperiment = {
  id: 'face-count-form', mode: 'forms', chapter: 10, title: t('Flächenzahl einer Form', 'Number of faces of a form'),
  params() {
    formParams ??= groups().flatMap((id) => crystalForms(id).filter((f) => f.faces >= 3).map((f) => `${id}:${f.face}`));
    return formParams;
  },
  make(param: string) {
    const { group, setting, form, hash } = formTask(param);
    const { order, plain } = placeOf(form.faceSymmetry);
    const name = `{${hklHTML(form.hkl)}}`, n = group.order, symbol = hmHTML(group.symbol);
    return [{
      question: t(`Wie viele Flächen hat die Form ${name} in ${symbol} (${setting}${n} Operationen)?`, `How many faces does the form ${name} have in ${symbol} (${setting}${n} operations)?`),
      ...answers(form.faces, n, [n, form.faces * 2, form.faces / 2, n / 2, order, n / 4]),
      action: { text: t(`${name} in ${symbol} zeigen`, `Show ${name} in ${symbol}`), hash },
      observation: t(`${form.faces} Flächen: ${formName(form)}.`, `${form.faces} faces: ${formName(form)}.`),
      explanation: order === 1
        ? t(`Das ist die allgemeine Form: Jede der ${n} Operationen bringt die Fläche an eine andere Stelle. Mehr Flächen kann keine Form dieser Gruppe haben.`, `This is the general form: each of the ${n} operations takes the face to a different place. No form of this group can have more faces.`)
        : t(`Die Flächensymmetrie ${hmHTML(plain)} hat ${order} Operationen, die die Fläche an ihrem Platz lassen. Flächenzahl = Ordnung der Gruppe / Ordnung der Flächensymmetrie = ${n}/${order} = ${form.faces}.`,
          `The face symmetry ${hmHTML(plain)} has ${order} operations that leave the face in its place. Number of faces = order of the group / order of the face symmetry = ${n}/${order} = ${form.faces}.`),
      notes: 'multiplizitaet',
    }];
  },
};
