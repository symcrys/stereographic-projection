// Notation of the key data as HTML. Without DOM (tests in Node).

/**
 * Hermann-Mauguin symbol as in ITA: the minus of a rotoinversion as overbar, m in italics, the positions of the full
 * symbol separated by a thin space.
 */
export const hmHTML = (s: string) => s
  .replace(/ /g, '&#8239;') // first: the markup added below has spaces of its own
  .replace(/-(\d)/g, '<span class="ov">$1</span>')
  .replace(/m/g, '<i>m</i>');

/** Schoenflies symbol with subscript: “C2v” → C<sub>2v</sub>. */
export const schoenfliesHTML = (s: string) => s.replace(/^([A-Z])(.*)$/, '$1<sub>$2</sub>');

/** Indices with bars over the negative ones, without brackets. */
export const hklHTML = (hkl: readonly number[]) => hkl.map((x) => hmHTML(String(x))).join('');
