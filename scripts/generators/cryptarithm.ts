import type { Family, GenQuestion } from './types';
import { wrongNumeric } from './types';

/**
 * Alphametic (cryptarithm) addition puzzles.
 *
 * MOEMS regularly includes one of these in its five-problem contests; the
 * January 2018 Division E sample, for example, ends with a four-word
 * cryptarithm. The puzzles below are classic, independently checked
 * alphametics with a unique decimal solution. Each mapping was re-verified
 * against the corresponding column addition when the data is generated.
 *
 * References:
 * - Official MOEMS sample contests: https://www.moems.org/sample
 * - MOEMS sample Division E contest, problem 3E:
 *   https://www.einsteinsworkshop.com/wp-content/uploads/2023/09/MOEMS-SampleE.pdf
 * - MOEMS contest-problem topic index (lists Cryptarithms):
 *   https://apsmo.edu.au/wp-content/uploads/2021/11/MOCPVol2_Sample.pdf
 */

interface CryptarithmPuzzle {
  addends: string[];
  result: string;
  solution: Record<string, number>;
}

const PUZZLES: CryptarithmPuzzle[] = [
  { addends: ['HES', 'THE'], result: 'BEST', solution: { S: 6, E: 2, T: 8, H: 4, B: 1 } },
  { addends: ['HERE', 'SHE'], result: 'COMES', solution: { E: 4, S: 8, R: 5, H: 9, M: 3, O: 0, C: 1 } },
  { addends: ['OOOH', 'FOOD'], result: 'FIGHT', solution: { H: 6, D: 3, T: 9, O: 8, G: 7, F: 1, I: 0 } },
  { addends: ['BASE', 'BALL'], result: 'GAMES', solution: { E: 3, L: 5, S: 8, A: 4, M: 9, B: 7, G: 1 } },
  { addends: ['COCA', 'COLA'], result: 'OASIS', solution: { A: 6, S: 2, C: 8, L: 0, I: 9, O: 1 } },
  { addends: ['EAT', 'THAT'], result: 'APPLE', solution: { T: 9, E: 8, A: 1, L: 3, H: 2, P: 0 } },
  { addends: ['SQUARE', 'DANCE'], result: 'DANCER', solution: { E: 3, R: 6, C: 7, A: 1, N: 5, U: 4, Q: 2, D: 9, S: 8 } },
  { addends: ['ADAM', 'AND', 'EVE'], result: 'MOVED', solution: { M: 1, D: 5, E: 9, A: 8, N: 7, V: 3, O: 0 } },
  { addends: ['MOON', 'MEN', 'CAN'], result: 'REACH', solution: { N: 2, H: 6, O: 5, E: 0, A: 8, C: 3, M: 9, R: 1 } },
  { addends: ['FORTY', 'TEN', 'TEN'], result: 'SIXTY', solution: { Y: 6, N: 0, T: 8, E: 5, R: 7, X: 4, O: 9, I: 1, F: 2, S: 3 } },
  { addends: ['DONALD', 'GERALD'], result: 'ROBERT', solution: { D: 5, T: 0, L: 8, R: 7, A: 4, E: 9, N: 6, B: 3, O: 2, G: 1 } },
  { addends: ['CROSS', 'ROADS'], result: 'DANGER', solution: { S: 3, R: 6, D: 1, E: 4, O: 2, A: 5, G: 7, N: 8, C: 9 } },
  { addends: ['EARTH', 'AIR', 'FIRE', 'WATER'], result: 'NATURE', solution: { H: 2, R: 4, E: 6, T: 3, I: 0, A: 7, U: 5, F: 8, W: 9, N: 1 } },
  { addends: ['CIRCLE', 'CIRCLE', 'CIRCLE'], result: 'SPHERE', solution: { E: 5, L: 9, R: 8, C: 1, H: 4, I: 0, P: 2, S: 3 } },
  {
    addends: ['SATURN', 'URANUS', 'NEPTUNE', 'PLUTO'],
    result: 'PLANETS',
    solution: { N: 3, S: 1, E: 9, O: 8, R: 0, U: 5, T: 7, A: 2, L: 6, P: 4 },
  },
  { addends: ['FIFTY', 'STATES'], result: 'AMERICA', solution: { Y: 2, S: 9, A: 1, T: 8, E: 4, C: 3, F: 6, I: 5, R: 7, M: 0 } },
  { addends: ['GREEN', 'ORANGE'], result: 'COLORS', solution: { N: 6, E: 4, S: 0, G: 8, R: 3, O: 1, A: 5, L: 9, C: 2 } },
  { addends: ['APPLE', 'GRAPE', 'PLUM'], result: 'BANANA', solution: { E: 3, M: 0, A: 6, L: 2, P: 7, U: 5, N: 4, R: 9, G: 8, B: 1 } },
  {
    addends: ['MONEY', 'POP', 'SOME', 'MONEY'],
    result: 'PLEASE',
    solution: { Y: 4, P: 2, E: 1, O: 6, M: 9, S: 8, N: 3, A: 5, L: 0 },
  },
  { addends: ['HEAR', 'THOSE', 'THREE'], result: 'CHEERS', solution: { R: 5, E: 7, S: 9, A: 8, O: 3, H: 2, T: 6, C: 1 } },
];

function lettersOf(puzzle: CryptarithmPuzzle): string[] {
  return [...new Set([...puzzle.addends, puzzle.result].join(''))].sort();
}

function wordValue(word: string, solution: Record<string, number>): number {
  return [...word].reduce((value, letter) => value * 10 + (solution[letter] ?? 0), 0);
}

function solveCryptarithm(puzzle: CryptarithmPuzzle): Record<string, number>[] {
  const words = [...puzzle.addends, puzzle.result];
  const letters = lettersOf(puzzle);
  const leading = new Set(words.map((word) => word[0] as string));
  const maxLength = Math.max(...words.map((word) => word.length));
  const mapping = new Map<string, number>();
  const used = new Set<number>();
  const solutions: Record<string, number>[] = [];

  const searchColumn = (column: number, carry: number): void => {
    if (solutions.length >= 2) return;
    if (column === maxLength) {
      if (carry === 0 && mapping.size === letters.length) {
        solutions.push(Object.fromEntries(mapping));
      }
      return;
    }
    const columnLetters = words.map((word) =>
      column < word.length ? (word[word.length - 1 - column] as string) : null,
    );
    const unresolved = [
      ...new Set(columnLetters.filter((letter): letter is string => letter !== null && !mapping.has(letter))),
    ];

    const tryAssign = (index: number): void => {
      if (solutions.length >= 2) return;
      if (index === unresolved.length) {
        const resultLetter = columnLetters[columnLetters.length - 1];
        if (!resultLetter) return;
        const total =
          carry +
          columnLetters
            .slice(0, -1)
            .reduce((sum, letter) => sum + (letter ? (mapping.get(letter) ?? 0) : 0), 0);
        const digit = total % 10;
        const nextCarry = Math.floor(total / 10);
        if (mapping.has(resultLetter)) {
          if (mapping.get(resultLetter) !== digit) return;
          searchColumn(column + 1, nextCarry);
          return;
        }
        if (used.has(digit) || (leading.has(resultLetter) && digit === 0)) return;
        mapping.set(resultLetter, digit);
        used.add(digit);
        searchColumn(column + 1, nextCarry);
        used.delete(digit);
        mapping.delete(resultLetter);
        return;
      }
      const letter = unresolved[index] as string;
      for (let digit = 0; digit <= 9; digit += 1) {
        if (used.has(digit) || (leading.has(letter) && digit === 0)) continue;
        mapping.set(letter, digit);
        used.add(digit);
        tryAssign(index + 1);
        used.delete(digit);
        mapping.delete(letter);
        if (solutions.length >= 2) return;
      }
    };

    tryAssign(0);
  };

  searchColumn(0, 0);
  return solutions;
}

function isVerified(puzzle: CryptarithmPuzzle): boolean {
  const letters = lettersOf(puzzle);
  if (letters.length > 10) return false;
  const solved = solveCryptarithm(puzzle);
  if (solved.length !== 1) return false;
  const solution = solved[0] as Record<string, number>;
  return letters.every((letter) => solution[letter] === puzzle.solution[letter]);
}

const VERIFIED_PUZZLES = PUZZLES.filter(isVerified);
if (VERIFIED_PUZZLES.length !== PUZZLES.length) {
  const rejected = PUZZLES.filter((puzzle) => !isVerified(puzzle)).map(
    (puzzle) => `${puzzle.addends.join('+')}=${puzzle.result}`,
  );
  throw new Error(`Cryptarithm catalog contains invalid or non-unique entries: ${rejected.join(', ')}`);
}

function cryptTextToken(text: string, from = 0): { value: string; end: number } | null {
  const start = text.indexOf('\\text{', from);
  if (start < 0) return null;
  const end = text.indexOf('}', start + 6);
  if (end < 0) return null;
  return { value: text.slice(start + 6, end), end };
}

/** Validate a rendered cryptarithm question without trusting its stored answer. */
export function validateCryptarithmText(stemLatex: string, solutionLatex: string, answer: string): string[] {
  if (!stemLatex.startsWith('Each different letter')) return [];
  const equationStart = stemLatex.indexOf('$$');
  if (equationStart < 0) return [];
  const equationEnd = stemLatex.indexOf('$$', equationStart + 2);
  if (equationEnd < 0) return [];
  const equation = stemLatex.slice(equationStart + 2, equationEnd);
  const prompt = stemLatex.slice(equationEnd + 2);

  const words: string[] = [];
  let token = cryptTextToken(equation);
  while (token) {
    words.push(token.value);
    token = cryptTextToken(equation, token.end + 1);
  }
  if (words.length < 3) return ['cryptarithm has too few words'];

  const mapping = new Map<string, number>();
  let mapToken = cryptTextToken(solutionLatex);
  while (mapToken) {
    const equals = solutionLatex.indexOf('=', mapToken.end + 1);
    const digit = equals < 0 ? null : /^\d+/.exec(solutionLatex.slice(equals + 1))?.[0];
    if (digit) mapping.set(mapToken.value, Number(digit));
    mapToken = cryptTextToken(solutionLatex, mapToken.end + 1);
  }

  const promptToken = cryptTextToken(prompt);
  const askedLetter = prompt.includes('digit does') ? promptToken?.value : undefined;
  const askedWord = prompt.includes('is the value of') ? promptToken?.value : undefined;
  const letters = new Set(words.join(''));
  const digits = [...mapping.values()];
  const errors: string[] = [];
  if (mapping.size !== letters.size || new Set(digits).size !== digits.length) {
    errors.push('mapping is incomplete or reuses a digit');
  }
  if (words.some((word) => mapping.get(word[0] as string) === 0)) {
    errors.push('leading letter is zero');
  }
  const addends = words.slice(0, -1);
  const result = words[words.length - 1] as string;
  const valueOf = (word: string) => [...word].reduce((sum, letter) => sum * 10 + (mapping.get(letter) ?? 0), 0);
  if (addends.reduce((sum, word) => sum + valueOf(word), 0) !== valueOf(result)) {
    errors.push('addition does not balance');
  }
  const expected = askedLetter ? String(mapping.get(askedLetter)) : askedWord ? String(valueOf(askedWord)) : null;
  if (expected === null || answer !== expected) {
    errors.push(`answer ${answer} does not match ${expected ?? 'the requested value'}`);
  }
  return errors;
}
/** 1 = two short addends; 2 = longer words; 3 = many letters/column carries. */
function puzzleLevel(puzzle: CryptarithmPuzzle): 1 | 2 | 3 {
  const count = lettersOf(puzzle).length;
  if (count <= 6) return 1;
  if (count <= 8) return 2;
  return 3;
}

function puzzlePool(band: 'g3-4' | 'g5-6' | 'g7-8'): CryptarithmPuzzle[] {
  const maxLevel = band === 'g3-4' ? 2 : 3;
  return VERIFIED_PUZZLES.filter((puzzle) => puzzleLevel(puzzle) <= maxLevel);
}

function equationLatex(puzzle: CryptarithmPuzzle): string {
  const rows = puzzle.addends
    .map((word, index) => `${index === 0 ? '' : '+'} \\text{${word}}`)
    .join(' \\\\ ');
  return `$$\\begin{array}{r}${rows} \\\\ \\hline \\text{${puzzle.result}}\\end{array}$$`;
}

function mappingLatex(solution: Record<string, number>): string {
  return Object.entries(solution)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([letter, digit]) => `\\text{${letter}}=${digit}`)
    .join(',\\ ');
}

type Ask = 'result' | 'first' | 'last';

function makeQuestion(
  puzzle: CryptarithmPuzzle,
  ask: Ask,
): GenQuestion {
  const first = puzzle.addends[0] as string;
  const last = puzzle.addends[puzzle.addends.length - 1] as string;
  const targetWord = ask === 'result' ? puzzle.result : ask === 'first' ? first : last;
  const answer = wordValue(targetWord, puzzle.solution);
  const level = puzzleLevel(puzzle);
  const prompt = `What is the value of $\\text{${targetWord}}$?`;
  const mapping = mappingLatex(puzzle.solution);
  const check = puzzle.addends
    .map((word) => wordValue(word, puzzle.solution))
    .join(' + ');

  return {
    stemLatex: `Each different letter stands for a different digit, and the same letter stands for the same digit. Leading letters are not zero. ${equationLatex(puzzle)} ${prompt}`,
    answerType: 'integer',
    answer: String(answer),
    solutionLatex: `The consistent assignment is $${mapping}$. The addition is $${check}=${wordValue(puzzle.result, puzzle.solution)}$, so the value of ${targetWord} is $${answer}$.`,
    trick: 'Work from the units column to the left, carrying exactly as in ordinary addition.',
    difficulty: level === 1 ? 2 : level === 2 ? 3 : 4,
    subtopic: 'Cryptarithms',
    wrongs: wrongNumeric(answer, [answer + 10, answer * 2, answer + 100]),
  };
}

export const cryptarithmFamilies: Family[] = [
  {
    id: 'logic-cryptarithm',
    topic: 'logic',
    bands: ['g3-4', 'g5-6', 'g7-8'],
    difficulty: [2, 4],
    olympiads: ['moems'],
    requiredIn: ['moems'],
    practice: false,
    generate(rng, band, targetDifficulty = 3) {
      const pool = puzzlePool(band as 'g3-4' | 'g5-6' | 'g7-8');
      if (pool.length === 0) return null;
      const wantedLevel = targetDifficulty >= 3.5 ? 3 : targetDifficulty >= 2.5 ? 2 : 1;
      const closest = [...new Set(pool.map((puzzle) => puzzleLevel(puzzle)))].sort(
        (a, b) => Math.abs(a - wantedLevel) - Math.abs(b - wantedLevel),
      )[0];
      const candidates = pool.filter((puzzle) => puzzleLevel(puzzle) === closest);
      const puzzle = rng.pick(candidates.length > 0 ? candidates : pool);
      const asks: Ask[] = ['result', 'first', 'last'];
      return makeQuestion(puzzle, rng.pick(asks));
    },
  },
];
