/**
 * Deterministic PRNG utilities shared by the build-time content generator and
 * the browser-side Exam Forge. Never use Math.random for generated content:
 * a seed must reproduce the same paper byte-for-byte.
 */

export type RNG = {
  next: () => number;
  int: (min: number, max: number) => number;
  pick: <T>(items: readonly T[]) => T;
  shuffle: <T>(items: readonly T[]) => T[];
  sample: <T>(items: readonly T[], count: number) => T[];
  bool: (p?: number) => boolean;
};

export function mulberry32(seed: number): RNG {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) =>
    Math.floor(next() * (max - min + 1)) + min;
  const pick = <T,>(items: readonly T[]): T =>
    items[Math.floor(next() * items.length)] as T;
  const shuffle = <T,>(items: readonly T[]): T[] => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(next() * (i + 1));
      [copy[i], copy[j]] = [copy[j] as T, copy[i] as T];
    }
    return copy;
  };
  const sample = <T,>(items: readonly T[], count: number): T[] =>
    shuffle(items).slice(0, Math.min(count, items.length));
  const bool = (p = 0.5) => next() < p;
  return { next, int, pick, shuffle, sample, bool };
}

/** FNV-1a 32-bit hash; stable across platforms and Node/browser builds. */
export function hashString(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function seededRng(...parts: (string | number)[]): RNG {
  return mulberry32(hashString(parts.join('::')));
}

const SEED_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Human-readable seed such as `AMC8-7Q4K2M`. */
export function makeSeed(prefix: string, random: () => number = Math.random): string {
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += SEED_ALPHABET[Math.floor(random() * SEED_ALPHABET.length)];
  }
  return `${prefix}-${code}`;
}

export function normalizeSeed(seed: string): string {
  const cleaned = seed.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  return cleaned.length > 0 ? cleaned.slice(0, 48) : makeSeed('FORGE');
}
