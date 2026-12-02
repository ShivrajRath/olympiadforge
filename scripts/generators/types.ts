import type { RNG } from '../../src/lib/rng';
import type {
  AnswerType,
  DiagramSpec,
  Difficulty,
  GradeBand,
  TopicId,
} from '../../src/types/exam';

export interface GenQuestion {
  stemLatex: string;
  answerType: AnswerType;
  answer: string;
  aliases?: string[];
  unitLabel?: string;
  solutionLatex: string;
  trick?: string;
  diagram?: DiagramSpec;
  difficulty: Difficulty;
  subtopic: string;
  /** Plausible wrong values, used to build five-choice options. */
  wrongs?: string[];
}

export interface Family {
  id: string;
  topic: TopicId;
  bands: GradeBand[];
  difficulty: [Difficulty, Difficulty];
  /** Contest IDs that may use this family. Omit to allow every contest. */
  olympiads?: string[];
  /** Contest IDs where exactly one question from this family is required in each paper. */
  requiredIn?: string[];
  /** Whether this family is eligible for the theory practice banks. Defaults to true. */
  practice?: boolean;
  generate: (rng: RNG, band: GradeBand, targetDifficulty?: number) => GenQuestion | null;
}

export const ALL_BANDS: GradeBand[] = ['g1-2', 'g3-4', 'g5-6', 'g7-8', 'g9-12'];

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x || 1;
}

export function lcm(a: number, b: number): number {
  return Math.abs(Math.round((a * b) / gcd(a, b)));
}

export function reduce(n: number, d: number): [number, number] {
  if (d === 0) return [0, 1];
  const sign = d < 0 ? -1 : 1;
  const g = gcd(n, d);
  return [(sign * n) / g, (sign * d) / g];
}

export function frac(n: number, d: number): string {
  const [a, b] = reduce(n, d);
  return b === 1 ? String(a) : `${a}/${b}`;
}

export function fracLatex(n: number, d: number): string {
  const [a, b] = reduce(n, d);
  return b === 1 ? String(a) : `\\frac{${a}}{${b}}`;
}

export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n % 2 === 0) return n === 2;
  for (let i = 3; i * i <= n; i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}

export function primesUpTo(n: number): number[] {
  const result: number[] = [];
  for (let i = 2; i <= n; i += 1) if (isPrime(i)) result.push(i);
  return result;
}

export function factorize(n: number): Map<number, number> {
  const factors = new Map<number, number>();
  let value = Math.abs(Math.round(n));
  for (let p = 2; p * p <= value; p += 1) {
    while (value % p === 0) {
      factors.set(p, (factors.get(p) ?? 0) + 1);
      value /= p;
    }
  }
  if (value > 1) factors.set(value, (factors.get(value) ?? 0) + 1);
  return factors;
}

export function divisors(n: number): number[] {
  const result: number[] = [];
  for (let d = 1; d * d <= n; d += 1) {
    if (n % d === 0) {
      result.push(d);
      if (d * d !== n) result.push(n / d);
    }
  }
  return result.sort((a, b) => a - b);
}

export function digitSum(n: number): number {
  return String(Math.abs(n))
    .split('')
    .reduce((sum, digit) => sum + Number(digit), 0);
}

export function modPow(base: number, exp: number, mod: number): number {
  let result = 1;
  let b = ((base % mod) + mod) % mod;
  let e = exp;
  while (e > 0) {
    if (e % 2 === 1) result = (result * b) % mod;
    b = (b * b) % mod;
    e = Math.floor(e / 2);
  }
  return result;
}

export function unitsDigit(base: number, exp: number): number {
  return modPow(base, exp, 10);
}

export function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  const kk = Math.min(k, n - k);
  let result = 1;
  for (let i = 1; i <= kk; i += 1) {
    result = (result * (n - kk + i)) / i;
  }
  return Math.round(result);
}

export function factorial(n: number): number {
  let result = 1;
  for (let i = 2; i <= n; i += 1) result *= i;
  return result;
}

export function isPerfectSquare(n: number): boolean {
  if (n < 0) return false;
  const root = Math.round(Math.sqrt(n));
  return root * root === n;
}

export function formatNum(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0$/, '').replace(/\.0$/, '');
}

export function ordinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  if (n % 10 === 1) return `${n}st`;
  if (n % 10 === 2) return `${n}nd`;
  if (n % 10 === 3) return `${n}rd`;
  return `${n}th`;
}

export const NAMES = [
  'Mia',
  'Leo',
  'Ava',
  'Noah',
  'Zara',
  'Ivan',
  'Priya',
  'Mateo',
  'Lina',
  'Omar',
  'Sofia',
  'Kenji',
  'Amara',
  'Felix',
  'Nina',
  'Ravi',
  'Tessa',
  'Jonas',
  'Elif',
  'Hugo',
];

export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export interface StoryContext {
  name: string;
  item: string;
  plural: string;
}

export function storyContext(rng: RNG): StoryContext {
  const name = rng.pick(NAMES);
  const item = rng.pick(['sticker', 'marble', 'pencil', 'card', 'shell', 'button', 'eraser', 'coin']);
  return { name, item, plural: `${item}s` };
}

export function pickName(rng: RNG, exclude: string[] = []): string {
  const options = NAMES.filter((name) => !exclude.includes(name));
  return rng.pick(options);
}

export function wrongNumeric(answer: number, extras: number[] = []): string[] {
  const base = [answer + 1, answer - 1, answer + 2, answer - 2, answer * 2];
  const values = [...extras, ...base]
    .filter((value) => Number.isFinite(value) && value !== answer)
    .map((value) => formatNum(value));
  return [...new Set(values)];
}

export function gcdOfList(values: number[]): number {
  return values.reduce((acc, value) => gcd(acc, value), 0);
}

export function roundTo(value: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}
