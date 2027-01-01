// Help page: content from help-data.ts, structure from @symcrys/app-kit js/help-page, table of contents and overbars as
// on the notes pages (js/notes-core).

import { helpPage } from '@symcrys/app-kit/js/help-page.js';
import { initLanguage } from '@symcrys/app-kit/js/language.js';
import { toc } from '@symcrys/app-kit/js/notes-core.js';
import { $, insertVersion } from '@symcrys/app-kit/js/page.js';
import { initPortalLink } from '@symcrys/app-kit/js/portal.js';
import { initTheme } from '@symcrys/app-kit/js/theme.js';
import { HELP } from './help-data.ts';
import { VERSION } from './version.ts';

initLanguage();
initPortalLink();
initTheme();
insertVersion(VERSION);
helpPage($('help'), HELP, $('help-content'));
toc();
