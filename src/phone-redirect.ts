// A phone has no units of “Learn” and no experiments (DESIGN.md, “Phone”): their links lead to the reading text in the notes. Apart from
// phone-scope.ts, so that the app does not load the texts of the help page. Tested in tests/phone.test.ts.

import { t } from '@symcrys/app-kit/js/language.js';
import { experimentOf, UNITS, unitOfExperiment } from './units.ts';

/**
 * Page of the notes that stands in for the unit or the experiment of a link (`hash` and `search` of the app) or for
 * “Learn” as a whole, or null if the link names none of them.
 */
export function phoneRedirect(hash: string, search = ''): string | null {
  const link = new URLSearchParams(hash.replace(/^#/, ''));
  const notes = t('notes.de.html', 'notes.html');
  // “#learn=1”, the way into “Learn” from outside: the whole notes
  if (!link.has('m') && !link.has('unit') && link.get('learn') === '1') return notes;
  const unit = UNITS[(unitOfExperiment(experimentOf(search)) || Number(link.get('unit'))) - 1];
  return unit ? `${notes}#${unit.sections[0]}` : null;
}
