// The frame around the drawings: one drawing alone, full screen and the height of the legend while a pointer is down.
// Menus, the “Menu” of the header, the mode menu and the place of “Reset” are those of @symcrys/app-kit (js/menus.js).

import { closeMenus, keepDrawingInSight, setUpMenus, setUpPlacement } from '@symcrys/app-kit/js/menus.js';
import { button, element, elements } from '@symcrys/app-kit/js/page.js';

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

/** `onFullscreen`: after full screen was entered or left. */
export function setUpFrame(onFullscreen: () => void = () => {}) {
  const menus = setUpMenus();
  // Phone: for the sheets that act on the drawing, the drawing moves up and stays visible next to the sheet
  keepDrawingInSight('#m-elements, #m-object, #m-poles, #m-display, #m-view', '.figs > .panel');
  setUpPlacement();
  holdLegend();

  for (const b of elements('.figswitch button')) b.addEventListener('click', () => showPanel(b.dataset.fig ?? 'a'));
  for (const b of elements('[data-large]')) {
    b.addEventListener('click', () => setLarge(b.getAttribute('aria-pressed') === 'true' ? null : b.dataset.large ?? null));
  }
  // a narrow window has no buttons for one drawing alone: the switch of the drawings chooses
  matchMedia('(max-width: 719px)').addEventListener('change', (e) => { if (e.matches) setLarge(null); });

  const fullscreen = (on: boolean) => {
    closeMenus();
    document.body.classList.toggle('fullscreen', on);
    onFullscreen();
    button(on ? 'fullscreen-off' : 'fullscreen-on').focus();
  };
  button('fullscreen-on').addEventListener('click', () => fullscreen(true));
  button('fullscreen-off').addEventListener('click', () => fullscreen(false));

  // Escape: first the open menu (an open export menu closes itself), then full screen
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    if (!menus.escape() && document.body.classList.contains('fullscreen')) fullscreen(false);
  });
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
