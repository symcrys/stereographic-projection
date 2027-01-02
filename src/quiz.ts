// Quiz on the notes: questions, chapters and images. Procedure, feedback and progress come from @symcrys/app-kit
// js/quiz-page (shared with the other apps of the family).

import { initLanguage, t } from '@symcrys/app-kit/js/language.js';
import { insertVersion, offline } from '@symcrys/app-kit/js/page.js';
import { initPhone } from '@symcrys/app-kit/js/phone.js';
import { initPortalLink } from '@symcrys/app-kit/js/portal.js';
import { initQuiz } from '@symcrys/app-kit/js/quiz-page.js';
import { initTheme } from '@symcrys/app-kit/js/theme.js';
import { colors3dOf } from './content3d.ts';
import { BANK } from './quiz-bank.ts';
import { CHAPTERS, STORAGE } from './quiz-chapters.ts';
import { GENERATORS } from './quiz-gen.ts';
import { imageContent } from './quiz-image.ts';
import { VERSION } from './version.ts';

const image = (spec: string, alt: string | undefined, opt: { small?: boolean }) =>
  `<svg viewBox="0 0 520 520" role="img" aria-label="${(alt ?? t('Stereogramm', 'Stereogram')).replaceAll('"', '&quot;')}">${imageContent(spec, colors3dOf(document.body), opt) ?? ''}</svg>`;

initLanguage();
initPortalLink();
initTheme();
const phone = initPhone();
insertVersion(VERSION);
initQuiz({ bank: BANK, generatorList: GENERATORS, chapter: CHAPTERS, storage: STORAGE, image });
// without the card of progress the button has to say what it does
if (phone) document.getElementById('reset')!.textContent = t('Gespeicherten Stand löschen', 'Delete saved progress');
offline();
