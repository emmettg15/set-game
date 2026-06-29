import type { Attr, Attrs, Card } from './cards';

/**
 * Three cards form a valid SET iff, for every attribute, the three values
 * are all-same or all-different. Encoded mod-3, that is exactly: the three
 * values sum to a multiple of 3 (all-same -> 0/3/6, all-different -> 0+1+2=3,
 * exactly-two-same -> never a multiple of 3).
 */
export function isSet(a: Card, b: Card, c: Card): boolean {
  return [0, 1, 2, 3].every(
    (i) => (a.attrs[i] + b.attrs[i] + c.attrs[i]) % 3 === 0,
  );
}

/**
 * For any two cards there is exactly one card that completes a SET.
 * Per attribute: if the two values are equal the third equals them;
 * if different the third is 3 - a - b.
 */
export function thirdCardAttrs(a: Attrs, b: Attrs): Attrs {
  return [0, 1, 2, 3].map((i) =>
    a[i] === b[i] ? a[i] : ((3 - a[i] - b[i]) as Attr),
  ) as Attrs;
}
