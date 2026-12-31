// The frame around the drawings, taken over from the plane-groups app (src/frame.ts there): menus, the “Menu” of the
// header, the mode menu on a narrow screen, one drawing alone, full screen, the height of the legend while a pointer is
// down, and “Reset” that asks before it acts.

import { $, button, element, elements } from '@symcrys/app-kit/js/page.js';

const menus = () => elements('details.expand', HTMLDetailsElement);

/** Close all menus except those that contain `keep`. */
function close_(keep: Node | null = null) {
  for (const m of menus()) if (m.open && !(keep && m.contains(keep))) m.open = false;
}

/**
 * The summaries of the sections in menus are headings only: not in the tab order, and nothing folds. Not for a phone,
 * whose menu “View” opens the sections one by one (phone-view.ts).
 */
export function plainSectionHeads() {
  for (const s of document.querySelectorAll<HTMLElement>('.menu .sect > summary')) {
    s.tabIndex = -1;
    s.addEventListener('click', (e) => e.preventDefault());
  }
}

/** Panel shown alone (“a” or “b”), or both. */
function setLarge(panel: string | null) {
  for (const p of ['a', 'b']) document.body.classList.toggle(`large-${p}`, p === panel);
  for (const b of elements('[data-large]')) b.setAttribute('aria-pressed', String(b.dataset.large === panel));
}

/** The drawing shown where there is room for one only (narrow window, phone). */
function showPanel(fig: string) {
  document.body.dataset.fig = fig;
  for (const b of elements('.figswitch button')) b.setAttribute('aria-pressed', String(b.dataset.fig === fig));
}

export function setUpFrame() {
  // Tapped outside: menus closed. pointerdown, so that dragging on the drawing closes them too.
  document.addEventListener('pointerdown', (e) => close_(e.target as Node));
  for (const m of menus()) m.addEventListener('toggle', () => { if (m.open) close_(m); });
  for (const b of elements('[data-close]')) {
    b.addEventListener('click', () => {
      const m = element(`#${b.dataset.close}`, HTMLDetailsElement);
      m.open = false;
      m.querySelector('summary')?.focus();
    });
  }

  // “Menu” shows the tools of the header; if one of its menus is opened or something is chosen, it folds up
  const header = element('.header', HTMLElement);
  const mainMenu = (on: boolean) => {
    header.classList.toggle('opened', on);
    button('menu-button').setAttribute('aria-expanded', String(on));
  };
  button('menu-button').addEventListener('click', () => {
    const on = !header.classList.contains('opened');
    if (on) close_();
    mainMenu(on);
  });
  document.addEventListener('pointerdown', (e) => { if (!header.contains(e.target as Node)) mainMenu(false); });
  for (const m of header.querySelectorAll('details.expand')) {
    m.addEventListener('toggle', () => { if ((m as HTMLDetailsElement).open) mainMenu(false); });
  }

  // Phone: for the sheets that act on the drawing, the drawing moves up and stays visible next to the sheet
  for (const m of elements('#m-elements, #m-object, #m-poles, #m-display, #m-view')) {
    m.addEventListener('toggle', () => {
      if (!(m as HTMLDetailsElement).open || !matchMedia('(max-width: 719px), (max-height: 500px)').matches) return;
      elements('.figs > .panel').find((e) => e.getClientRects().length)?.scrollIntoView({ block: 'start' });
    });
  }

  setUpPhonePlacement();
  holdLegend();

  for (const b of elements('.figswitch button')) b.addEventListener('click', () => showPanel(b.dataset.fig ?? 'a'));
  for (const b of elements('[data-large]')) {
    b.addEventListener('click', () => setLarge(b.getAttribute('aria-pressed') === 'true' ? null : b.dataset.large ?? null));
  }
  // a narrow window has no buttons for one drawing alone: the switch of the drawings chooses
  matchMedia('(max-width: 719px)').addEventListener('change', (e) => { if (e.matches) setLarge(null); });

  const fullscreen = (on: boolean) => {
    close_();
    document.body.classList.toggle('fullscreen', on);
    button(on ? 'fullscreen-off' : 'fullscreen-on').focus();
  };
  button('fullscreen-on').addEventListener('click', () => fullscreen(true));
  button('fullscreen-off').addEventListener('click', () => fullscreen(false));

  // Escape: first the open menu (an open export menu closes itself), then full screen
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    if (header.classList.contains('opened')) { mainMenu(false); button('menu-button').focus(); return; }
    const opened = menus().filter((m) => m.open);
    if (opened.length) {
      for (const m of opened) { m.open = false; m.querySelector('summary')?.focus(); }
    } else if (document.body.classList.contains('fullscreen')) fullscreen(false);
  });
}

/**
 * On a narrow screen and on a phone the modes are a menu. “Reset” lies in the “Menu” of the header wherever there is
 * one (the widths of css/header.css of @symcrys/app-kit): in the toolbar it does not fit beside the choice of a setting.
 */
function setUpPhonePlacement() {
  // a narrow window, and a phone however it is held
  const narrow = matchMedia('(max-width: 719px)');
  const folded = matchMedia('(max-width: 999px), (max-height: 500px)');
  const compact = () => narrow.matches || document.documentElement.hasAttribute('data-phone');
  const slot = $('mode-slot');
  const menu = element('#m-mode', HTMLDetailsElement);
  const tabs = element('#mode-slot .tabs', HTMLElement);
  const reset = button('reset-all');
  const headtools = element('.headtools', HTMLElement);
  const summary = element('#m-mode > summary', HTMLElement);
  const show = () => { summary.textContent = tabs.querySelector('[aria-selected="true"]')?.textContent ?? ''; };
  new MutationObserver(show).observe(tabs, { subtree: true, childList: true, attributeFilter: ['aria-selected'] });
  tabs.addEventListener('click', (e) => {
    if (!e.isTrusted || !menu.open) return;
    const inside = menu.contains(document.activeElement);
    menu.open = false;
    if (inside) summary.focus();
  });
  const place = () => {
    if (compact()) element('#m-mode > .menu', HTMLElement).append(tabs);
    else slot.append(tabs);
    menu.hidden = !compact();
    menu.open = false;
    const target = compact() || folded.matches ? headtools : $('reset-slot');
    if (reset.parentElement !== target) target.append(reset);
    show();
  };
  narrow.addEventListener('change', place);
  folded.addEventListener('change', place);
  place();
}

/**
 * A drag (slider, pole) can change the number of lines of the legend. The legend keeps its height as long as a pointer
 * is down, so that drawing and controls do not move under the finger.
 */
function holdLegend() {
  const legend = element('#legend', HTMLElement);
  // only the first finger counts: a second one lifting does not release the hold of a running drag
  const release = (e: PointerEvent) => { if (e.isPrimary) legend.style.height = ''; };
  window.addEventListener('pointerdown', (e) => { if (e.isPrimary) legend.style.height = `${legend.getBoundingClientRect().height}px`; }, true);
  window.addEventListener('pointerup', release, true);
  window.addEventListener('pointercancel', release, true);
}

/** A button that acts only on the second tap: the first turns its label into the question. */
export function confirmTwice(control: HTMLButtonElement, question: () => string, act: () => void) {
  let label = '', timer = 0;
  const disarm = () => {
    if (!timer) return;
    clearTimeout(timer); timer = 0;
    control.classList.remove('armed'); control.textContent = label;
  };
  let armedAt = 0;
  control.setAttribute('aria-live', 'polite');
  control.addEventListener('click', (e) => {
    if (timer) {
      // the second click of a double click is no answer
      if (e.detail > 1 || e.timeStamp - armedAt < 500) return;
      disarm(); act(); return;
    }
    label = control.textContent ?? '';
    armedAt = e.timeStamp;
    control.classList.add('armed'); control.textContent = question();
    timer = window.setTimeout(disarm, 4000);
  });
  control.addEventListener('keydown', (e) => {
    if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); // a held key is one press
    if (e.key === 'Escape' && timer) { e.stopPropagation(); disarm(); }
  });
  document.addEventListener('pointerdown', (e) => { if (!control.contains(e.target as Node)) disarm(); });
  control.addEventListener('blur', disarm);
}
