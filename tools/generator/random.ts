/** Seeded randomness, so a generator run can be repeated from its seed. */

/** Returns 0 ≤ x < 1, like `Math.random`. */
export type Random = () => number;

/** mulberry32: small, fast, good enough for shuffling. */
export function createRandom(seed: number): Random {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher–Yates shuffle in place; returns the same array. */
export function shuffle<T>(items: T[], random: Random): T[] {
  for (let k = items.length - 1; k > 0; k--) {
    const j = Math.floor(random() * (k + 1));
    [items[k], items[j]] = [items[j], items[k]];
  }
  return items;
}
