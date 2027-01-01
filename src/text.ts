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

/** The indices of a face as they are written: with hexagonal axes on request (hkil), i = −(h + k). */
export const writtenIndices = (hkl: readonly number[], four: boolean): readonly number[] => (four ? [hkl[0], hkl[1], 0 - hkl[0] - hkl[1], hkl[2]] : hkl);

/**
 * Indices with bars over the negative ones, without brackets. A bar covers the whole number, and where an index has two
 * digits (a zone axis such as [7 −11 1]) the indices are set apart.
 */
export const hklHTML = (hkl: readonly number[]) => hkl.map((x) => (x < 0 ? `<span class="ov">${-x}</span>` : String(x)))
  .join(hkl.some((x) => Math.abs(x) > 9) ? '&#8239;' : '');
