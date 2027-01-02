// The line of controls on a phone, taken over from the plane-groups app (src/phone-view.ts there): the switches, their
// options and the sliders of the starting pole are one menu “View”, and the menu of the modes stands in the same line.
// The nodes are moved once at load, as a device does not change; they keep their listeners.

import { $, button, element, elements, section } from '@symcrys/app-kit/js/page.js';

import type { AppState } from './state.ts';

export function setUpPhoneView() {
  const list = $('view-list');
  const chips = element('.modes .right .chips', HTMLElement);
  // dragging is left among the point groups only
  const snap = button('tool-snap');
  snap.classList.add('only-group');
  chips.append(button('tool-unit'), snap);
  list.append(chips);
  // as in the plane-groups app: no controls below the drawings, the sliders stand with the options of the object
  const controls = element('.controls', HTMLElement);
  element('#sec-object .stack', HTMLElement).append(...elements('.controls > .range'));
  controls.remove();
  // the options, closed; those of a single mode say so themselves (their menus did before)
  for (const [id, only] of [['sec-elements', ''], ['sec-object', 'only-group'], ['sec-poles', 'only-forms'], ['sec-display', '']]) {
    const s = section(id as string);
    if (only) s.classList.add(only);
    s.open = false;
    list.append(s);
  }
  // the options of the zones, which have a box under the drawings elsewhere
  const show = document.createElement('details');
  show.className = 'sect only-zones';
  show.open = true;
  show.innerHTML = '<summary></summary><div class="stack"></div>';
  show.firstElementChild!.append($('show-title'));
  show.lastElementChild!.append(...elements('.showbox > :not(.boxhead)'));
  element('.showbox', HTMLElement).remove();
  chips.after(show);
  section('m-view').hidden = false;
  // the first line says what is shown and how: mode, drawing and “View”; the drawing has no title line of its own
  const third = element('.figswitch [data-fig="b"]', HTMLElement);
  third.setAttribute('aria-label', third.textContent);
  third.textContent = '3D';
  element('.bars > .line.modes', HTMLElement).prepend($('mode-slot'), element('.figswitch', HTMLElement));
  element('.p-a', HTMLElement).append($('projection'));
}

/** The switch between the settings: beside the group; beside a form there is no room, so it opens the menu of the forms. */
export function placeSetting(mode: AppState['mode']) {
  const choice = $('setting-choice');
  const inMenu = mode !== 'group';
  if (inMenu === (choice.closest('#m-form') !== null)) return;
  if (inMenu) $('form-picker').before(choice); else $('ctl-group').after(choice);
}
