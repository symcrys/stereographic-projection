// What this app adds to the shared frame (@symcrys/app-kit: js/menus.js, js/frame.js): which menus act on the drawing, and
// both drawings again when the window gets narrow.

import { setLarge, setUpPanels } from '@symcrys/app-kit/js/frame.js';
import { keepDrawingInSight, setUpMenus, setUpPlacement } from '@symcrys/app-kit/js/menus.js';

/** `redraw`: after a change of the size of the drawings. */
export function setUpFrame(redraw: () => void) {
  const menus = setUpMenus();
  // Phone: for the sheets that act on the drawing, the drawing moves up and stays visible next to the sheet
  keepDrawingInSight('#m-elements, #m-object, #m-poles, #m-display, #m-view', '.figs > .panel');
  setUpPlacement();
  const panels = setUpPanels({ redraw });
  // a narrow window has no buttons for one drawing alone: the switch of the drawings chooses
  matchMedia('(max-width: 719px)').addEventListener('change', (e) => { if (e.matches) setLarge(null); });

  // Escape: first the open menu (an open export menu closes itself), then full screen
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    if (!menus.escape()) panels.escape();
  });
}
