// The line of controls on a phone, taken over from the plane-groups app (src/phone-view.ts there): the switches, their
// options and the sliders of the starting pole are one menu “View”, and the menu of the modes stands in the same line.
// The nodes are moved once at load, as a device does not change; they keep their listeners.

import { $, button, element, elements, section } from '@symcrys/app-kit/js/page.js';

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
  section('m-view').hidden = false;
  element('.bars > .line.modes', HTMLElement).prepend($('mode-slot'));
}
