// Deterministic "random" numbers seeded from a string (e.g. employee id
// or name), so demo widgets show stable numbers per employee across
// re-renders instead of visibly re-randomizing on every render.

export function seededRandom(seed) {
  let hash = 0;
  const str = String(seed);
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const x = Math.sin(hash) * 10000;
  return x - Math.floor(x); // 0..1
}

export function seededInt(seed, min, max) {
  return Math.floor(seededRandom(seed) * (max - min + 1)) + min;
}

export function seededPick(seed, options) {
  return options[Math.floor(seededRandom(seed) * options.length) % options.length];
}
