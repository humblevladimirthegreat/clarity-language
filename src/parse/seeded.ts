// Seeded random walks: the shape rows' draws (shape-draw.ts) and the word grammar's (grammar-walk.ts) draw the same
// strings on every run.

/** A seeded generator in [0, 1) (mulberry32): the same seed, the same walks. */
export function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
  };
}

/** A walk's own seed, from the run's seed and an id (a row's, an alternative's), so a row added or moved changes no other row's strings. */
export function rowSeed(seed: number, id: string): number {
  let hash = seed >>> 0;
  for (const char of id) hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193) >>> 0;
  return hash;
}
