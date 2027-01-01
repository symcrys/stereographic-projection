// The two areas of the app, “Explore” (the drawings with their modes) and “Learn”, and the start page of “Learn”: the
// units by chapter with their progress, “Continue”, and the ways to the whole notes and the quiz. Adapted from the
// plane-groups app (src/learn.ts there) until the shared part is in @symcrys/app-kit. The unit view is still to come:
// a unit opens the notes at its first section.

import { t } from '@symcrys/app-kit/js/language.js';
import { $, button } from '@symcrys/app-kit/js/page.js';
import { candidates, progressFrom } from '@symcrys/app-kit/js/quiz-core.js';
import { CHAPTERS, STORAGE } from './quiz-chapters.ts';
import { inDepth, progressOfUnit, questionsPerUnit, UNITS } from './units.ts';

import type { AppState } from './state.ts';

const QUIZ_PROGRESS = `${STORAGE}-v1`;

export type LearnApp = {
  state: () => AppState;
  change: (part: Partial<AppState>) => void;
  /** Keep the unit opened last, at once: the page is left. */
  remember: (unit: number) => void;
};

/** The notes in the language of the page. */
const NOTES = t('notes.de.html', 'notes.html');
const addressOf = (n: number) => `${NOTES}#${UNITS[n - 1].sections[0]}`;

export function setUpLearn(app: LearnApp) {
  const home = $('learn-home');
  let visible = false;
  let questions: ReturnType<typeof questionsPerUnit> | null = null;

  const progress = () => { try { return progressFrom(localStorage.getItem(QUIZ_PROGRESS)); } catch { return progressFrom(null); } };

  /** “Read · 8 questions” and the state of the questions; the questions come once they are loaded. */
  function fill() {
    const snapshot = progress();
    for (const card of home.querySelectorAll<HTMLElement>('.lh-unit')) {
      const all = questions?.get(Number(card.dataset.unit)) ?? [];
      const list = progressOfUnit(all, (key) => Boolean(snapshot.questions[key]?.lastOne));
      const parts = [t('Lesen', 'Read')];
      if (all.length) parts.push(all.length === 1 ? t('1 Frage', '1 question') : t(`${all.length} Fragen`, `${all.length} questions`));
      (card.querySelector('.lh-meta') as HTMLElement).textContent = parts.join(' · ');
      const state = card.querySelector('.lh-state') as HTMLElement;
      const complete = list.total > 0 && list.done === list.total;
      state.classList.toggle('done', complete);
      state.innerHTML = !list.done ? '' : `<span aria-hidden="true">${complete ? '✓' : `${list.done}/${list.total}`}</span><span class="sr">${t(`${list.done} von ${list.total} Fragen richtig beantwortet`, `${list.done} of ${list.total} questions answered correctly`)}</span>`;
    }
  }

  function loadQuestions() {
    if (questions) return;
    import('./quiz-bank.ts').then((bank) => {
      questions = questionsPerUnit(candidates(bank.BANK, []));
      fill();
    }).catch(() => { /* without the questions the page still leads to the units */ });
  }

  /** The tile “Start” or “Continue”: it leads to the unit opened last. */
  function fillGo() {
    const go = home.querySelector<HTMLAnchorElement>('.lh-go');
    if (!go) return;
    const { lastUnit } = app.state();
    const next = lastUnit || 1;
    go.href = addressOf(next);
    go.dataset.unit = String(next);
    go.innerHTML = `<b>${lastUnit ? t('Weiterlernen', 'Continue') : t('Anfangen', 'Start')} ›</b><span>${t('Einheit', 'Unit')} ${next}: ${UNITS[next - 1].title}</span>`;
  }

  function draw() {
    const unitCard = (n: number) => `<a class="lh-unit" href="${addressOf(n)}" data-unit="${n}" data-tip="${t('Den Lesetext der Einheit öffnen.', 'Open the reading text of the unit.')}">
      <span class="lh-no">${n}</span><span class="lh-title">${UNITS[n - 1].title}${inDepth(UNITS[n - 1]) ? `<span class="lh-depth">${t('Vertiefung', 'In depth')}</span>` : ''}</span>
      <span class="lh-state"></span><span class="lh-meta"></span></a>`;
    home.innerHTML = `<h2 class="sr">${t('Lernen', 'Learn')}</h2>
      <div class="lh-top">
        <a class="lh-go" data-tip="${t('Den Lesetext der Einheit öffnen.', 'Open the reading text of the unit.')}"></a>
        <a href="${NOTES}" data-tip="${t('Alle Lesetexte am Stück.', 'All reading texts in one piece.')}"><b>${t('Ganzes Skript', 'Whole notes')}</b><span>${t('Alle Lesetexte am Stück', 'All reading texts in one piece')}</span></a>
        <a href="quiz.html" data-tip="${t('Fragen aus mehreren Kapiteln.', 'Questions across chapters.')}"><b>${t('Quiz über mehrere Kapitel', 'Quiz across chapters')}</b><span>${t('Gemischte Fragen, etwa zur Prüfungsvorbereitung', 'Mixed questions, e.g. to prepare for an exam')}</span></a>
      </div>
      <div class="lh-chapters">${CHAPTERS.map((c) => `<section class="lh-chapter"><h3><span>${c.no}</span> ${c.short}</h3>${UNITS.map((u, i) => (u.chapter === c.no ? unitCard(i + 1) : '')).join('')}</section>`).join('')}</div>
      <p class="lh-note">${t('Der Stand zählt die zuletzt richtig beantworteten Fragen der Stufen 1 und 2, bei Einheiten mit Fragen nur der Stufe 3 diese. Er bleibt auf diesem Gerät.', 'Progress counts the questions of levels 1 and 2 last answered correctly; in units with questions of level 3 only, those. It stays on this device.')}</p>`;
    fillGo();
    fill();
    loadQuestions();
  }

  function show(learn: boolean) {
    if (app.state().learn !== learn) app.change({ learn });
    if (learn) window.scrollTo({ top: 0 });
  }
  button('area-explore').addEventListener('click', () => show(false));
  button('area-learn').addEventListener('click', () => show(true));
  const opened = (e: Event) => {
    const link = (e.target as Element).closest<HTMLElement>('a[data-unit]');
    if (!link) return;
    app.remember(Number(link.dataset.unit));
    // opened in a new tab, this page stays; after the click has done its work
    setTimeout(fillGo);
  };
  home.addEventListener('click', opened);
  // the middle button opens a link too; the right one only its menu
  home.addEventListener('auxclick', (e) => { if (e.button === 1) opened(e); });
  // progress from another tab (quiz), or back from the notes or the quiz
  window.addEventListener('storage', () => { if (visible) fill(); });
  // in place: the links stay, and with them the focus
  window.addEventListener('pageshow', (e) => { if (e.persisted && visible) { fillGo(); fill(); } });

  return {
    /** Align the page with the state (at every drawing). */
    reconcile() {
      const on = app.state().learn;
      document.body.classList.toggle('learn-home', on);
      button('area-explore').setAttribute('aria-pressed', String(!on));
      button('area-learn').setAttribute('aria-pressed', String(on));
      home.hidden = !on;
      // “?” from “Learn” leads to what the help says about it
      $('help-open').setAttribute('href', on ? 'help.html#learn-start' : 'help.html');
      if (on && !visible) draw();
      visible = on;
    },
  };
}
