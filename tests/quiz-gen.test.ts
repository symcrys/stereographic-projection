// The generated questions: the correct answers and the descriptions, calculated again from the operations of the groups
// and from the stereograms. What holds for every question is checked in quiz-checks.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crystalForms, faceNormalOf, pointGroup } from '../src/core.ts';
import { drawingContent, isDrawing, linkOf } from '../src/quiz-drawing.ts';
import { BODIES, bodyLink, DIAGRAM, DIAGRAMS, FACE_COUNT, FACE_SYMMETRY, GENERATORS, SPACE_DIAGRAM, TURNED, UNREADABLE } from '../src/quiz-gen.ts';
import { imageContent, imageScene } from '../src/quiz-image.ts';
import { stateOfHash } from '../src/state.ts';
import { hmHTML } from '../src/text.ts';
import { length, mulVec, normalize, sub } from '../src/vectors.ts';
import { COL, generated } from './quiz-checks.ts';

import type { ImageAnswer, Question } from '@symcrys/app-kit/js/quiz-core.js';
import type { GroupId } from '../src/core.ts';
import type { PoleCount } from '../src/quiz-gen.ts';
import type { Vec3 } from '../src/vectors.ts';

const plain = (html: string) => html.replace(/<[^>]*>/g, '');
const of = (id: string): Question[] => generated().filter((q) => q.id.startsWith(`${id}:`));
const imagesOf = (q: Question) => q.answers as ImageAnswer[];

test('generators: every parameter once, also across the levels', () => {
  const keys = generated().map((q) => q.id);
  assert.equal(new Set(keys).size, keys.length);
  assert.deepEqual(GENERATORS.map((g) => of(g.id).length), [32, 59, 27, 24, 18, 54]);
});

test('number of faces and face symmetry: from the operations that keep the pole', () => {
  for (const g of [FACE_COUNT, FACE_SYMMETRY]) {
    for (const param of g.params(3)) {
      const q = g.make(param), [id, face] = param.split(':') as [GroupId, string], where = `${g.id}:${param}`;
      const { operations } = pointGroup(id), forms = crystalForms(id);
      const pole = normalize(faceNormalOf(id, face.split(',').map(Number) as Vec3));
      const own = new Set(operations.flatMap((m, i) => (length(sub(mulVec(m, pole), pole)) < 1e-6 ? [i] : [])));
      const poles = new Set(operations.map((m) => mulVec(m, pole).map((x) => (x + 0).toFixed(6).replace(/^-(0\.0+)$/, '$1')).join()));
      assert.equal(poles.size, operations.length / own.size, where);
      assert.ok(own.size > 1, where);
      const form = forms.find((f) => f.face === face)!;
      if (g === FACE_COUNT) {
        assert.equal(q.answers[0], String(poles.size), where);
        assert.ok(q.answers.slice(1).every((a) => Number(a) > 0 && Number(a) !== poles.size), where);
        continue;
      }
      assert.equal(q.answers[0], hmHTML(form.faceSymmetry), where);
      // only the poles of the form itself: no grey ones of faces that close it
      assert.equal(imageScene(q.image!, COL)!.poles.length, poles.size, where);
      // what the note says of the elements through both poles, for the pole of the other form that has most in common
      q.answers.slice(1).forEach((a, i) => {
        const other = forms.find((f) => hmHTML(f.faceSymmetry) === a)!;
        assert.ok(other, `${where}: ${a as string}`);
        const shared = operations.map((m) => {
          const p = normalize(mulVec(m, faceNormalOf(id, other.hkl)));
          const its = operations.flatMap((n, j) => (length(sub(mulVec(n, p), p)) < 1e-6 ? [j] : []));
          return { all: its.every((j) => own.has(j)), allOwn: [...own].every((j) => its.includes(j)), some: its.filter((j) => own.has(j)).length > 1 };
        });
        const said = shared.some((s) => s.all) ? 'auch auf diesen Elementen, aber zusätzlich' : shared.some((s) => s.allOwn) ? 'nur auf einem Teil dieser Elemente.'
          : shared.some((s) => s.some) ? 'nur auf einem Teil dieser Elemente, dazu auf anderen.' : 'liegen auf anderen Symmetrieelementen.';
        assert.ok(q.answerNotes![i + 1]!.includes(said), `${where}: note to ${a as string}`);
      });
      // “every pole” lies on the primitive circle where the text says so
      const onCircle = operations.every((m) => Math.abs(mulVec(m, pole)[2]) < 1e-6) && pointGroup(id).mirrors.some((m) => Math.abs(m.normal[2]) > 1 - 1e-6);
      assert.equal(q.explanation!.includes('kräftige'), onCircle, where);
    }
  }
});

test('symmetry diagram: all 32 point groups, the distractors have another symbol and another diagram', () => {
  assert.equal(DIAGRAMS.length, 32);
  assert.equal(new Set(DIAGRAMS.map((id) => pointGroup(id).symbol)).size, 32);
  for (const id of DIAGRAMS) {
    const q = DIAGRAM.make(id), image = imageContent(q.image!, COL);
    assert.equal(q.answers[0], hmHTML(pointGroup(id).symbol), id);
    for (const a of q.answers.slice(1)) {
      const other = DIAGRAMS.find((x) => hmHTML(pointGroup(x).symbol) === a)!;
      assert.notEqual(imageContent(`#m=group&g=${other}&object=0&colors=0`, COL), image, `${id}: ${other} has the same diagram`);
    }
  }
});

test('notes on symmetry diagrams: no element is both additional and missing', () => {
  for (const q of [...of(DIAGRAM.id), ...of(SPACE_DIAGRAM.id)]) {
    for (const note of q.answerNotes!.slice(1).map((n) => plain(n!))) {
      const [more, less = ''] = note.split('dafür');
      const names = (x: string) => new Set([...x.matchAll(/\d-zählige Dreh(?:inversions)?achse|schräge Spiegelebene|Spiegelebenen? [⊥∥] c|Inversionszentrum/g)].map((m) => m[0].replace('Spiegelebenen', 'Spiegelebene')));
      const has = names(more.replace(/an (?:derselben Stelle|denselben Stellen) [^;]*/g, '')), lacks = names(less);
      for (const n of has) assert.ok(!lacks.has(n), `${q.id}: ${note}`);
    }
  }
  const q = DIAGRAM.make('-3');
  assert.match(q.answerNotes![q.answers.indexOf(hmHTML('3'))]!, /an derselben Stelle eine 3-zählige Drehachse statt der 3-zähligen Drehinversionsachse/);
});

/** The places of a stereogram counted, and their ρ. */
function counted(link: string): { count: PoleCount, rho: number[] } {
  const places: { q: [number, number], z: number, n: number }[] = [];
  for (const { p: [x, y, z] } of imageScene(link, COL)!.poles) {
    const d = 1 + Math.abs(z), q: [number, number] = [x / d, y / d];
    const place = places.find((u) => Math.hypot(u.q[0] - q[0], u.q[1] - q[1]) < 1e-6);
    if (place) place.n += 1;
    else places.push({ q, z: Math.abs(z), n: 1 });
  }
  const centre = places.filter((u) => u.z > 1 - 1e-9), primitive = places.filter((u) => u.z < 1e-6), rest = places.filter((u) => !centre.includes(u) && !primitive.includes(u));
  return {
    count: { centre: centre.length, primitive: primitive.length, double: rest.filter((u) => u.n === 2).length, single: rest.filter((u) => u.n === 1).length },
    rho: [...new Set(rest.map((u) => Math.round((Math.acos(u.z) * 1800) / Math.PI) / 10))],
  };
}

test('crystals and stereograms: the descriptions have the number of poles and the ρ of the stereograms', () => {
  const check = (link: string, { text, count }: { text: string, count: PoleCount }) => {
    const seen = counted(link);
    assert.deepEqual(seen.count, count, link);
    for (const [, rho] of text.matchAll(/ρ = (\d+(?:,\d)?)°/g)) assert.deepEqual(seen.rho, [Number(rho.replace(',', '.'))], link);
  };
  for (const body of Object.values(BODIES)) check(body.app, body.shown);
  for (const [id, turned] of Object.entries(TURNED)) {
    for (const [direction, shown] of Object.entries(turned)) check(bodyLink(id as keyof typeof BODIES, direction as '001'), shown);
  }
});

test('image answers: the correct one shows the same as the image, in the other kind of picture', () => {
  const bare = (spec: string) => linkOf(spec).replace('&indices=0', '').replace('&object=0&colors=0', '');
  for (const q of generated().filter((x) => x.type === 'image-image')) {
    const [right, ...wrong] = imagesOf(q);
    assert.ok(imagesOf(q).every((a) => isDrawing(a.app) !== isDrawing(q.image!)), q.id);
    assert.equal(bare(right.app), bare(q.image!), q.id);
    for (const a of wrong) assert.notEqual(bare(a.app), bare(q.image!), q.id);
  }
  for (const q of of(SPACE_DIAGRAM.id)) {
    for (const a of imagesOf(q)) assert.ok(!UNREADABLE.includes(stateOfHash(linkOf(a.app))!.group), q.id);
  }
  // the cube with [111] and with [110] upright looks nearly the same when drawn in space
  for (const q of of('gen-projection').filter((x) => isDrawing(imagesOf(x)[0].app))) {
    const turned = imagesOf(q).filter((a) => /g=m-3m&f=1,0,0&proj=/.test(a.app));
    assert.ok(turned.length < 2, q.id);
  }
});

test('drawings in space: specs, visible faces, elements of a symmetry diagram', () => {
  assert.ok(isDrawing('3d#m=group&g=mmm') && !isDrawing('#m=group&g=mmm'));
  assert.equal(linkOf('3d#m=group&g=mmm&from=45,30'), '#m=group&g=mmm');
  const outlined = (svg: string) => svg.match(/<path d="M [^"]* Z" fill="#000"/g)?.length;
  assert.equal(outlined(drawingContent('3d#m=forms&g=m-3m&f=1,0,0', COL)), 3);
  // not a single face only, as from the oblique view of the 3D construction
  assert.equal(outlined(drawingContent('3d#m=forms&g=-43m&f=1,1,1', COL)), 2);
  const diagram = drawingContent('3d#m=group&g=4/mmm', COL);
  assert.equal(diagram.match(/fill-opacity="0.13"/g)?.length, 5);
  assert.equal(diagram.match(/<g transform/g)?.length, 2 * pointGroup('4/mmm').axes.length);
});
