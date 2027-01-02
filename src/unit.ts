// View of a unit (area “Learn”; its start page is in learn.ts): on the left the drawings of the app as in “Explore”,
// below them the key data and tools as tabs; on the right the reading text (the notes, restricted to the sections of
// the unit), its experiments and its questions, with the same learning progress as in the quiz. Adapted from the
// plane-groups app (src/unit.ts there) until the shared part is in @symcrys/app-kit.

import { t } from '@symcrys/app-kit/js/language.js';
import { $, button, element, modeTabs } from '@symcrys/app-kit/js/page.js';
import { candidates, check, LEVELS, pose, priority, progressFrom, record, shuffle } from '@symcrys/app-kit/js/quiz-core.js';
import { onThemeChange } from '@symcrys/app-kit/js/theme.js';
import { chapterTitle, walkthroughCard } from '@symcrys/app-kit/js/walkthrough.js';
import { colors3dOf } from './content3d.ts';
import { CHAPTERS, STORAGE } from './quiz-chapters.ts';
import { levelsOfUnit, questionsPerUnit, roundOf, startLevel, UNITS, unitOfExperiment, unitOfSection } from './units.ts';

import type { Candidate, ImageOptions, Level } from '@symcrys/app-kit/js/quiz-core.js';
import type { AppState } from './state.ts';

const QUIZ_PROGRESS = `${STORAGE}-v1`;
/** Progress of the experiments; “Reset” spares it, as that of the quiz. */
const EXPERIMENT_PROGRESS = 'stereographic-projection-experiments';
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

/** Style of the embedded notes: only the text, without header, table of contents and footer. */
const EMBEDDING = `
  body > :not(.page), .toc, article > :not(section) { display: none !important; }
  [hidden] { display: none !important; }
  body { background: transparent; margin: 0; padding: 0; }
  .page { display: block; max-width: none; margin: 0; padding: 0; }
  main, article { max-width: none; margin: 0; padding: 0; background: transparent; border: 0; box-shadow: none; }
  article { padding: 2px 14px 14px; }
  article section { margin: 0 !important; padding-inline: 0 !important; padding-block: 0 !important; border-top: 0 !important; }
  article > section[data-level="advanced"] { padding-left: 16px !important; }
  section > section[data-level="advanced"] { margin-block: 16px !important; padding: 4px 16px 12px !important; }
  article h2, article h3 { margin-top: 10px !important; }
  .fig-row3, .fig-grid5 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
`;

export type UnitApp = {
  state: () => AppState;
  change: (part: Partial<AppState>) => void;
  /** Draw the page at once: what follows needs it. */
  draw: () => void;
  /** Keep the unit opened last. */
  remember: (unit: number) => void;
  /** Show the state of the link of a figure or question; the unit stays. */
  applyTo: (hash: string) => void;
  /** The link address of what is shown now. */
  address: () => string;
  /** A new entry in the history: “Back” of the browser returns to what is shown now. */
  newEntry: () => void;
};

type DataTab = 'keyData' | 'operations' | 'positions' | 'shape';

export function setUpUnit(app: UnitApp) {
  let step: 'read' | 'try' | 'check' = 'read';
  /** Tab of the data box per mode: a link to a form and “back” leave the list as it was. */
  let tabOf: Partial<Record<AppState['mode'], DataTab>> = {};
  let shown = 0; // unit that is built up
  let part = 0; // section shown in the reading text
  let startImage = false; // the first figure of the unit is to be shown
  /** Text and questions over the whole width. Kept from unit to unit; neither in the link nor in storage. */
  let enlarged = false;

  const body = document.body;
  const content = $('e-content');
  const notesField = $('e-notes');
  const dataContent = $('e-data-content');
  let frame: HTMLIFrameElement | null = null;
  let notesReady = false;

  // ------------------------------------------------------------------ open a unit
  /** Open a unit; its first figure is shown as soon as the notes are loaded. */
  function open(n: number, figure = true) {
    startImage = figure;
    app.change({ unit: n, learn: false });
    app.draw();
  }
  button('e-overview').addEventListener('click', () => {
    const n = app.state().unit;
    app.newEntry();
    app.change({ unit: 0, learn: true });
    app.draw();
    // the button has disappeared: on to the card of the unit left
    document.querySelector<HTMLElement>(`.lh-unit[data-unit="${n}"]`)?.focus();
  });
  /** ‹ › of the units. At the first and last unit the button switches off; the focus goes to the other one. */
  function stepUnit(by: 1 | -1, here: 'e-back' | 'e-forward', other: 'e-back' | 'e-forward') {
    open(Math.min(UNITS.length, Math.max(1, app.state().unit + by)));
    if (button(here).disabled) button(other).focus();
  }
  button('e-back').addEventListener('click', () => stepUnit(-1, 'e-back', 'e-forward'));
  button('e-forward').addEventListener('click', () => stepUnit(1, 'e-forward', 'e-back'));

  // ------------------------------------------------------------------ choice of the unit: a menu like that of the group
  const unitMenu = $('m-unit') as HTMLDetailsElement;
  const unitList = $('e-units');
  unitList.innerHTML = CHAPTERS.map((c) => `<p class="e-ch">${chapterTitle(c)}</p>${UNITS.map((u, i) => (u.chapter === c.no ? `<button type="button" data-unit="${i + 1}" aria-pressed="false" data-tip="${t('Einheit öffnen.', 'Open the unit.')}"><span>${i + 1}</span>${u.title}</button>` : '')).join('')}`).join('');
  unitList.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button[data-unit]');
    if (!b) return;
    const inside = unitMenu.contains(document.activeElement);
    unitMenu.open = false;
    if (Number(b.dataset.unit) !== app.state().unit) open(Number(b.dataset.unit));
    if (inside) unitMenu.querySelector('summary')?.focus();
  });
  unitMenu.addEventListener('toggle', () => { if (unitMenu.open) unitList.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' }); });

  // ------------------------------------------------------------------ ⤢: text and questions over the whole width
  function enlarge(on: boolean) {
    if (enlarged === on) return;
    enlarged = on;
    app.draw();
  }
  button('e-large').addEventListener('click', () => enlarge(!enlarged));

  // ------------------------------------------------------------------ key data and tools as tabs
  // The cards of “Explore” move into the field of the unit and back on leaving: the same elements, the same operation.
  const MOVE = ['.shapeboxes', '.zoneboxes', '#info', '.controls'];
  const moved: { el: Element, place: Comment }[] = [];
  function moveIn() {
    for (const selector of MOVE) {
      const el = document.querySelector(selector);
      if (!el) continue;
      const place = document.createComment(selector);
      el.before(place);
      dataContent.append(el);
      moved.push({ el, place });
    }
  }
  function moveBack() {
    for (const { el, place } of moved.splice(0).reverse()) place.replaceWith(el);
  }
  $('e-data-tabs').addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button[data-data]');
    if (!b) return;
    tabOf[app.state().mode] = b.dataset.data as DataTab;
    dataContent.scrollTop = 0;
    showData();
  });
  const dataTabs = modeTabs($('e-data-tabs'), dataContent);
  function showData() {
    const mode = app.state().mode;
    // the zones have their tools and what they measure together, without tabs
    const tabs: DataTab[] = mode === 'group' ? ['keyData', 'operations', 'positions'] : mode === 'forms' ? ['keyData', 'shape'] : [];
    const wanted = tabOf[mode];
    const dataTab = wanted && tabs.includes(wanted) ? wanted : 'keyData';
    $('e-data-tabs').hidden = !tabs.length;
    for (const b of $('e-data-tabs').querySelectorAll('button')) {
      b.hidden = !tabs.includes(b.dataset.data as DataTab);
      b.disabled = b.hidden; // not reached by the arrow keys
    }
    dataTabs.markIt(`e-tab-${dataTab}`);
    dataContent.setAttribute('role', tabs.length ? 'tabpanel' : 'group');
    if (!tabs.length) dataContent.removeAttribute('aria-labelledby');
    dataContent.dataset.shows = tabs.length ? dataTab : 'zones';
  }

  // ------------------------------------------------------------------ Read: the notes
  function loadNotes() {
    if (frame) return;
    frame = document.createElement('iframe');
    frame.title = t('Skript', 'Notes');
    frame.src = t('notes.de.html', 'notes.html');
    // until the style below is in, the frame holds the whole page with header and contents
    frame.style.visibility = 'hidden';
    frame.addEventListener('load', () => {
      const d = frame?.contentDocument;
      if (!d || !frame) return;
      const style = d.createElement('style');
      style.textContent = EMBEDDING;
      d.head.append(style);
      frame.style.visibility = '';
      d.addEventListener('click', notesClick);
      notesReady = true;
      showSection();
      firstFigure();
    });
    notesField.append(frame);
  }

  /** The state of a link of the notes. A 3D figure has no stereogram of its own; in the unit both drawings stand side
   *  by side, so the face poles stay on where the stereogram would otherwise be empty. */
  function applyFigure(hash: string) {
    app.applyTo(hash);
    const s = app.state();
    if (!s.elements && !s.poles) app.change({ poles: true });
  }

  /** “Show in the drawing”: the state of the link, and the drawing comes into view. */
  function showInDrawing(hash: string) {
    enlarge(false);
    applyFigure(hash);
    // below each other: the drawing stands above the text
    if (window.matchMedia('(max-width: 999px)').matches) element('.figs').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  /** The section or the other unit an anchor of the notes names; false if no unit has it. */
  function readAt(anchor: string): boolean {
    const n = unitOfSection(anchor);
    if (!n) return false;
    if (n !== app.state().unit) open(n, false); // the drawing stays as it is
    step = 'read';
    part = Math.max(0, parts().findIndex((p) => p.id === anchor));
    right();
    element('#e-tabs [data-step="read"]').focus();
    return true;
  }

  /** A quiz link of the notes: the questions of the unit, at the level it names; a level the unit has no question of
   *  is in the quiz of the chapter, so the link leads there. */
  async function quizLink(href: string) {
    const n = app.state().unit;
    const level = Number(new URLSearchParams(href.slice(href.indexOf('?'))).get('level'));
    if (level === 1 || level === 2 || level === 3) {
      const { questions } = await loadQuiz();
      if (app.state().unit !== n) return;
      if (!(questions.get(n) ?? []).some((k) => k.level === level)) { location.href = href; return; }
      levelOf.set(n, level);
    }
    step = 'check';
    right();
  }

  /** Links in the embedded notes stay in the unit. */
  function notesClick(e: MouseEvent) {
    const a = (e.target as Element).closest?.('a[href]');
    if (!a) return;
    const href = a.getAttribute('href') ?? '';
    // a new tab or window is left to the browser
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (href.startsWith('index.html#')) { // a figure: show in the drawing
      e.preventDefault();
      showInDrawing(href.slice('index.html'.length));
    } else if (href.startsWith('quiz.html')) {
      e.preventDefault();
      void quizLink(href);
    } else if (href.startsWith('#')) {
      const anchor = href.slice(1);
      const target = frame?.contentDocument?.getElementById(anchor);
      if (target?.offsetParent) return; // visible: the browser jumps
      e.preventDefault();
      if (!readAt(anchor)) window.open(`${t('notes.de.html', 'notes.html')}#${anchor}`, '_blank', 'noopener');
    }
  }

  /** Parts of the unit in the notes: where applicable the introduction of the chapter, the sections, summary and further reading. */
  function parts() {
    const unit = UNITS[app.state().unit - 1];
    const ofChapter = UNITS.filter((u) => u.chapter === unit.chapter);
    const d = frame?.contentDocument;
    const list = unit.sections.map((id) => ({ id, name: d?.querySelector(`#${id} > h3`)?.textContent?.replace(/^\s*[\d.]+\s*/, '').trim() || id }));
    if (ofChapter[0] === unit) list.unshift({ id: 'intro', name: t('Einstieg', 'Introduction') });
    const chapter = d?.getElementById(CHAPTERS[unit.chapter - 1].anchor);
    const last = [...(chapter?.querySelectorAll(':scope > section') ?? [])].at(-1);
    if (ofChapter.at(-1) === unit && last?.nextElementSibling) list.push({ id: 'recap', name: t('Zusammenfassung und Literatur', 'Summary and further reading') });
    return list;
  }

  function showSection() {
    const d = frame?.contentDocument;
    const n = app.state().unit;
    if (!d || !notesReady || !n) return;
    const list = parts();
    part = Math.min(Math.max(0, part), list.length - 1);
    const now = list[part].id;
    const anchor = CHAPTERS[UNITS[n - 1].chapter - 1].anchor;
    for (const chapter of d.querySelectorAll<HTMLElement>('article > section')) {
      chapter.hidden = chapter.id !== anchor;
      if (chapter.id !== anchor) continue;
      let seen = false;
      for (const child of [...chapter.children] as HTMLElement[]) {
        const section = child.tagName === 'SECTION' && !!child.id;
        if (section) seen = true;
        child.hidden = section ? child.id !== now : now !== (seen ? 'recap' : 'intro');
      }
    }
    d.documentElement.scrollTop = 0;
    // the names come from the headings of the notes: set as text, never parsed as HTML
    $('e-sections').replaceChildren(...list.map((entry, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.part = String(i);
      b.setAttribute('aria-pressed', String(i === part));
      b.textContent = entry.name;
      return b;
    }));
    $('e-next').textContent = part < list.length - 1 ? t(`Weiter: ${list[part + 1].name}`, `Next: ${list[part + 1].name}`) : t('Weiter: Ausprobieren', 'Next: Try');
  }

  /** When a unit is opened, fetch the first figure of its sections into the drawing. */
  function firstFigure() {
    const d = frame?.contentDocument;
    const n = app.state().unit;
    if (!startImage || !d || !notesReady || !n) return;
    startImage = false;
    for (const id of UNITS[n - 1].sections) {
      const hash = d.querySelector(`#${id} figure[data-app]`)?.getAttribute('data-app');
      if (hash) { applyFigure(hash); return; }
    }
  }

  $('e-sections').addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button[data-part]');
    if (!b) return;
    part = Number(b.dataset.part);
    showSection();
    // the buttons are built anew
    element(`#e-sections [data-part="${part}"]`).focus();
  });
  button('e-next').addEventListener('click', () => {
    if (part < parts().length - 1) { part += 1; showSection(); return; }
    step = 'try';
    right();
    element('#e-tabs [data-step="try"]').focus(); // “Next” has disappeared with the reading text
  });

  // ------------------------------------------------------------------ Try: experiments
  /** The card of a unit, kept with the experiment that runs in it until the unit is left. */
  type Card = { el: HTMLElement, startIt: (id: string, opt?: { focusEl?: boolean }) => void, resume: () => void,
    /** The single experiment of the unit, until it has started once. */
    only?: string };
  const cards = new Map<number, Card>();

  async function cardOf(n: number): Promise<Card> {
    const { EXPERIMENTS } = await import('./experiments.ts');
    const there = cards.get(n);
    if (there) return there;
    const el = document.createElement('div');
    el.className = 'e-try';
    // without their mode: all experiments of the unit are there, whatever the drawing shows; the steps set the mode
    const own = EXPERIMENTS.filter((x) => unitOfExperiment(x.id) === n).map((x) => ({ ...x, mode: undefined }));
    const card = walkthroughCard(el, own, {
      // an experiment sets the drawing: the first figure of the unit, still to come with the notes, must not replace it
      applyTo: (hash) => { startImage = false; enlarge(false); app.applyTo(hash); },
      urlState: app.address,
      notesUrl: (anchor) => `${t('notes.de.html', 'notes.html')}#${anchor}`,
      storage: EXPERIMENT_PROGRESS,
      chapter: CHAPTERS,
    });
    card.mode('');
    el.addEventListener('click', (e) => {
      const target = e.target as Element;
      const link = target.closest('a[href]');
      if (link && !(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) {
        const anchor = (link.getAttribute('href') ?? '').split('#')[1];
        if (anchor && readAt(anchor)) e.preventDefault();
        return;
      }
      // the text that is new, with the focus on it, may lie outside the view
      const now = document.activeElement;
      if (now && now !== el && el.contains(now)) now.scrollIntoView({ block: 'nearest' });
    });
    cards.set(n, { el, startIt: card.startIt, resume: card.resume, only: own.length === 1 ? own[0].id : undefined });
    return cards.get(n)!;
  }

  /** The experiments of the unit; with an id that one starts. */
  async function tryOut(id?: string) {
    const n = app.state().unit;
    if (!cards.has(n)) content.innerHTML = `<p class="e-empty">${t('Experimente werden geladen …', 'Loading experiments …')}</p>`;
    let card: Card;
    try {
      card = await cardOf(n);
    } catch {
      if (app.state().unit === n && step === 'try') content.innerHTML = `<p class="e-empty">${t('Die Experimente konnten nicht geladen werden.', 'The experiments could not be loaded.')}</p>`;
      return;
    }
    if (app.state().unit !== n || step !== 'try') return;
    content.replaceChildren(card.el);
    content.scrollTop = 0;
    if (id) card.startIt(id);
    // a single experiment starts at once, the list comes after it; only here, where the card is in view, since an
    // experiment sets the drawing
    else if (card.only) card.startIt(card.only, { focusEl: false });
    // back on a card left earlier: its step takes its picture again, the drawing may show something else by now
    else card.resume();
    card.only = undefined;
  }

  // ------------------------------------------------------------------ Test: questions
  let quiz: Promise<{ questions: ReturnType<typeof questionsPerUnit>, image: (spec: string, alt: string | undefined, opt: ImageOptions) => string }> | null = null;
  function loadQuiz() {
    quiz ??= Promise.all([import('./quiz-bank.ts'), import('./quiz-gen.ts'), import('./quiz-image.ts')]).then(([bank, gen, image]) => ({
      questions: questionsPerUnit(candidates(bank.BANK, gen.GENERATORS)),
      image: (spec: string, alt: string | undefined, opt: ImageOptions) => `<svg viewBox="0 0 520 520" role="img" aria-label="${(alt ?? t('Stereogramm', 'Stereogram')).replaceAll('"', '&quot;')}">${image.imageContent(spec, colors3dOf(document.body), opt) ?? ''}</svg>`,
    }));
    return quiz;
  }
  const progress = () => { try { return progressFrom(localStorage.getItem(QUIZ_PROGRESS)); } catch { return progressFrom(null); } };
  /** Order per unit and level: never answered, last wrong, then the rest. The question shown is kept as it was left,
   *  with answers and feedback, until “Next question”. */
  const rounds = new Map<string, { i: number, sequence: Candidate[], box?: HTMLElement, redraw?: () => void }>();
  /** Level shown per unit; chosen anew (startLevel) when the unit is opened. */
  const levelOf = new Map<number, Level>();

  /** Tooltip of a switch: here level 3 asks the in-depth questions alone, without the “also” of a quiz. */
  const levelText = (level: Level) => (level === 3 ? t('Die Vertiefungen des Skripts.', 'The in-depth parts of the notes.') : LEVELS[level].text);

  /** “3/5” on each switch of a level, ✓ when it is complete. */
  function countLevels(group: HTMLElement, levels: ReturnType<typeof levelsOfUnit>) {
    for (const l of levels) {
      (group.querySelector(`[data-l="${l.level}"] span`) as HTMLElement).innerHTML = `<span aria-hidden="true">${l.done === l.total ? '✓' : `${l.done}/${l.total}`}</span><span class="sr">${t(`${l.done} von ${l.total} richtig`, `${l.done} of ${l.total} right`)}</span>`;
    }
  }

  /** The switches of the levels with their progress, above the question. */
  function levelSwitches(n: number, levels: ReturnType<typeof levelsOfUnit>) {
    const group = document.createElement('div');
    group.className = 'e-lv';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', t('Stufe', 'Level'));
    group.innerHTML = levels.map((l) => `<button type="button" data-l="${l.level}" aria-pressed="${levelOf.get(n) === l.level}" data-tip="${levelText(l.level)}">${LEVELS[l.level].name} <span></span></button>`).join('');
    countLevels(group, levels);
    group.addEventListener('click', async (e) => {
      const b = (e.target as Element).closest<HTMLElement>('button[data-l]');
      if (!b || Number(b.dataset.l) === levelOf.get(n)) return;
      levelOf.set(n, Number(b.dataset.l) as Level);
      await question();
      content.querySelector<HTMLElement>(`.e-lv button[data-l="${b.dataset.l}"]`)?.focus(); // the switches are built anew
    });
    return group;
  }

  /** Draws the pictures of the shown question again (light or dark changed); answers and marks stay. */
  let redraw = () => {};
  onThemeChange(() => redraw());

  async function question() {
    const n = app.state().unit;
    content.innerHTML = `<p class="e-empty">${t('Fragen werden geladen …', 'Loading questions …')}</p>`;
    let loaded;
    try {
      loaded = await loadQuiz();
    } catch {
      quiz = null; // a new attempt next time
      content.innerHTML = `<p class="e-empty">${t('Die Fragen konnten nicht geladen werden.', 'The questions could not be loaded.')}</p>`;
      return;
    }
    if (app.state().unit !== n || step !== 'check') return;
    const { questions, image } = loaded;
    const all = questions.get(n) ?? [];
    if (!all.length) { content.innerHTML = `<p class="e-empty">${t('Zu dieser Einheit gibt es keine Frage.', 'There is no question for this unit.')}</p>`; return; }
    const snapshot = progress();
    const levels = levelsOfUnit(all, (key) => Boolean(snapshot.questions[key]?.lastOne));
    if (!levels.some((l) => l.level === levelOf.get(n))) levelOf.set(n, startLevel(levels));
    const level = levelOf.get(n)!;
    let round = rounds.get(`${n}:${level}`);
    if (!round) {
      const list = levels.find((l) => l.level === level)!.list;
      round = { i: 0, sequence: roundOf(list, (key) => priority(snapshot, key), (l) => shuffle(l, Math.random)) };
      rounds.set(`${n}:${level}`, round);
    }
    const r = round;
    if (r.box) {
      redraw = r.redraw ?? (() => {});
      content.replaceChildren(levelSwitches(n, levels), r.box);
      content.scrollTop = 0;
      redraw(); // light or dark may have changed
      return;
    }
    const candidate = r.sequence[r.i];
    const q = pose(candidate);
    const several = q.type === 'multiple' || q.correct.length > 1;
    const images = q.type === 'text-image' || q.type === 'image-image';
    const box = document.createElement('div');
    box.className = 'e-question';
    box.innerHTML = `<p class="e-counter">${t(`Frage ${r.i + 1} von ${r.sequence.length}`, `Question ${r.i + 1} of ${r.sequence.length}`)}${several ? t(' · mehrere Antworten möglich', ' · several answers possible') : ''}</p>
      <div class="e-text">${q.question}</div>
      ${q.image ? `<div class="e-image">${image(q.image, q.imageAlt, q.imageOpt ?? {})}</div>` : ''}
      <div class="e-answers${images ? ' images' : ''}">${q.answers.map((a, i) => `<button type="button" data-i="${i}" aria-pressed="false"><b>${LETTERS[i]}</b> ${typeof a === 'string' ? `<span>${a}</span>` : image(a.app, a.alt, { ...q.imageOpt, small: true })}</button>`).join('')}</div>
      <div class="e-buttons"><button type="button" class="button" data-do="check"${several ? ' disabled' : ' hidden'}>${t('Prüfen', 'Check')}</button></div>
      <div class="e-after"><div class="e-feedback" role="status" hidden></div>
      <div class="e-buttons"><button type="button" class="button" data-do="next">${r.i + 1 < r.sequence.length ? t('Nächste Frage', 'Next question') : t('Von vorn', 'Start over')}</button></div></div>`;
    r.box = box;
    const choice = new Set<number>();
    let done = false;
    const buttons = [...box.querySelectorAll<HTMLButtonElement>('.e-answers button')];
    redraw = () => {
      const picture = box.querySelector('.e-image');
      if (q.image && picture) picture.innerHTML = image(q.image, q.imageAlt, q.imageOpt ?? {});
      buttons.forEach((b, i) => {
        const a = q.answers[i];
        const svg = b.querySelector(':scope > svg');
        if (typeof a !== 'string' && svg) svg.outerHTML = image(a.app, a.alt, { ...q.imageOpt, small: true });
      });
    };
    r.redraw = redraw;
    const evaluate = () => {
      done = true;
      const ok = check(q, [...choice]);
      const after = record(progress(), candidate.key, ok);
      try { localStorage.setItem(QUIZ_PROGRESS, JSON.stringify(after)); } catch { /* go on without storage */ }
      const switches = content.querySelector<HTMLElement>('.e-lv');
      if (switches) countLevels(switches, levelsOfUnit(all, (key) => Boolean(after.questions[key]?.lastOne)));
      buttons.forEach((b, i) => {
        b.disabled = true;
        if (q.correct.includes(i)) b.classList.add('correct');
        else if (choice.has(i)) b.classList.add('wrong');
      });
      const why = [...choice].sort().filter((i) => !q.correct.includes(i) && q.answerNotes?.[i]).map((i) => `<p><b>${LETTERS[i]}:</b> ${q.answerNotes?.[i]}</p>`).join('');
      const partly = !ok && q.correct.some((i) => choice.has(i));
      const missed = q.correct.filter((i) => !choice.has(i));
      const also = q.correct.length > missed.length;
      const letters = missed.map((i) => LETTERS[i]);
      const correct = ok || !missed.length ? '' : `<p>${t(`Richtig ${missed.length === 1 ? 'ist' : 'sind'} ${letters.join(' und ')}${also ? ' ebenfalls' : ''}.`, `${letters.join(' and ')} ${missed.length === 1 ? 'is' : 'are'}${also ? ' also' : ''} correct.`)}</p>`;
      const feedback = box.querySelector('.e-feedback') as HTMLElement;
      feedback.innerHTML = `<p><b>${ok ? t('Richtig.', 'Right.') : partly ? t('Teilweise richtig.', 'Partly right.') : t('Nicht richtig.', 'Not right.')}</b></p>${why}${correct}<p>${q.explanation}</p>
        <p class="e-links">${q.notes && unitOfSection(q.notes) ? `<button type="button" data-read="${q.notes}">${t('Im Skript nachlesen', 'Read it up in the notes')}</button>` : ''}${q.app ? `<button type="button" data-app="${q.app.replaceAll('&', '&amp;')}">${t('In der Zeichnung zeigen', 'Show in the drawing')}</button>` : ''}</p>
        ${q.source ? `<p class="e-source">${t('Zum Nachlesen', 'Read more')}: ${q.source}</p>` : ''}`;
      feedback.hidden = false;
      (box.querySelector('[data-do="check"]') as HTMLElement).hidden = true;
      // as on the quiz page: on to “Next question”, which follows the feedback, and the feedback in view
      (box.querySelector('[data-do="next"]') as HTMLElement).focus({ preventScroll: true });
      (box.querySelector('.e-after') as HTMLElement).scrollIntoView({ block: 'nearest' }); // too tall: from its top
    };
    box.addEventListener('click', (e) => {
      const b = (e.target as Element).closest('button');
      if (!b) return;
      if (b.dataset.i !== undefined && !done) {
        const i = Number(b.dataset.i);
        if (!several) { choice.add(i); b.setAttribute('aria-pressed', 'true'); evaluate(); return; }
        if (choice.has(i)) choice.delete(i); else choice.add(i);
        b.setAttribute('aria-pressed', String(choice.has(i)));
        (box.querySelector('[data-do="check"]') as HTMLButtonElement).disabled = !choice.size;
      } else if (b.dataset.do === 'check') evaluate();
      else if (b.dataset.do === 'next') {
        r.i += 1;
        r.box = undefined;
        // “Start over”: a new round, those not answered yet first
        if (r.i === r.sequence.length) rounds.delete(`${n}:${level}`);
        // the button goes with its question: on to the first answer of the next one
        void question().then(() => content.querySelector<HTMLElement>('.e-answers button')?.focus({ preventScroll: true }));
      }
      else if (b.dataset.app) showInDrawing(b.dataset.app);
      else if (b.dataset.read) readAt(b.dataset.read);
    });
    content.replaceChildren(levelSwitches(n, levels), box);
    content.scrollTop = 0;
  }

  // ------------------------------------------------------------------ right side: the three steps
  const stepTabs = modeTabs($('e-tabs'), $('e-body'));
  $('e-tabs').addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button[data-step]');
    if (!b) return;
    step = b.dataset.step as typeof step;
    right();
  });
  function right(experiment?: string) {
    stepTabs.markIt(`e-tab-${step}`);
    notesField.hidden = step !== 'read';
    content.hidden = step === 'read';
    if (step === 'try') void tryOut(experiment);
    else if (step === 'check') void question();
    else showSection();
  }

  return {
    open,
    /** “Try it in the app” of the help page: the experiment in its unit; it sets the drawing itself. */
    openExperiment(id: string) {
      const n = unitOfExperiment(id);
      if (!n) return;
      open(n, false);
      step = 'try';
      right(id);
    },
    /** An address was read. If it names a unit and no state, the first figure of the unit is to be shown. */
    fresh(unitOnly: boolean) { startImage = unitOnly && app.state().unit > 0; },
    /** Align the page with the state (at every drawing). */
    reconcile() {
      const n = app.state().unit;
      body.classList.toggle('in-unit', n > 0);
      body.classList.toggle('unit-large', n > 0 && enlarged);
      button('e-large').setAttribute('aria-pressed', String(enlarged));
      // in full screen the cards go home: the pole sliders stand under the drawings there, as in “Explore”
      const inField = n > 0 && !body.classList.contains('fullscreen');
      if (inField && !moved.length) moveIn();
      else if (!inField && moved.length) moveBack();
      if (!n) {
        shown = 0;
        return;
      }
      showData();
      if (shown !== n) {
        shown = n;
        step = 'read';
        tabOf = {};
        part = 0;
        levelOf.delete(n);
        cards.clear(); // the drawing and the progress may have changed since: a card left earlier would no longer fit them
        showData();
        app.remember(n);
        const unit = UNITS[n - 1];
        $('e-title').textContent = unit.title;
        $('e-meta').textContent = t(`Einheit ${n} von ${UNITS.length} · Kapitel ${unit.chapter}`, `Unit ${n} of ${UNITS.length} · chapter ${unit.chapter}`);
        button('e-back').disabled = n === 1;
        button('e-forward').disabled = n === UNITS.length;
        for (const b of unitList.querySelectorAll('button')) b.setAttribute('aria-pressed', String(Number(b.dataset.unit) === n));
        dataContent.scrollTop = 0;
        loadNotes();
        right();
      }
      firstFigure();
    },
  };
}
