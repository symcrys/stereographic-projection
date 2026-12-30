// The frame around the drawings, as in the plane-groups app: one drawing alone, full screen, and menus that close on a
// tap elsewhere and with Escape.

import { button, elements } from '@symcrys/app-kit/js/page.js';

const menus = () => elements('details.expand', HTMLDetailsElement);

/** Show one panel alone (“a” or “b”), or both. */
function setLarge(panel: string | null) {
  for (const p of ['a', 'b']) document.body.classList.toggle(`large-${p}`, p === panel);
  for (const b of elements('[data-large]')) b.setAttribute('aria-pressed', String(b.dataset.large === panel));
}

function fullscreen(on: boolean) {
  for (const m of menus()) m.open = false;
  document.body.classList.toggle('fullscreen', on);
  button(on ? 'fullscreen-off' : 'fullscreen-on').focus();
}

export function setUpFrame() {
  for (const b of elements('[data-large]')) {
    b.addEventListener('click', () => setLarge(b.getAttribute('aria-pressed') === 'true' ? null : b.dataset.large ?? null));
  }
  button('fullscreen-on').addEventListener('click', () => fullscreen(true));
  button('fullscreen-off').addEventListener('click', () => fullscreen(false));
  // a narrow window has neither full screen nor the buttons of the panels: both drawings, the whole app
  window.matchMedia('(max-width: 719px)').addEventListener('change', (e) => {
    if (!e.matches) return;
    setLarge(null);
    document.body.classList.remove('fullscreen');
  });
  document.addEventListener('pointerdown', (e) => {
    for (const m of menus()) if (m.open && !m.contains(e.target as Node)) m.open = false;
  });
  // Escape: first the open menu (an open export menu closes itself), then full screen
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    const open = menus().filter((m) => m.open);
    if (open.length) {
      for (const m of open) { m.open = false; m.querySelector('summary')?.focus(); }
    } else if (document.body.classList.contains('fullscreen')) fullscreen(false);
  });
}
