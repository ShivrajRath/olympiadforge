import type { RNG } from '../../src/lib/rng';
import type { Family, GenQuestion } from './types';
import { DAYS, NAMES, wrongNumeric } from './types';

function weekdayFrom(index: number): string {
  return DAYS[((index % 7) + 7) % 7] as string;
}

function differentDays(answer: string, rng: RNG, count = 3): string[] {
  return rng
    .shuffle(DAYS.filter((day) => day !== answer))
    .slice(0, count);
}

const logicShapePattern: Family = {
  id: 'logic-shape-pattern',
  topic: 'logic',
  bands: ['g1-2'],
  difficulty: [1, 1],
  generate(rng): GenQuestion | null {
    const shapes = ['circle', 'square', 'triangle', 'star'];
    const a = rng.pick(shapes);
    const b = rng.pick(shapes.filter((shape) => shape !== a));
    const answer = a;
    const shown = [a, b, a, b, a, b];
    return {
      stemLatex: `A pattern repeats ${shown.map((shape) => `\\text{${shape}}`).join(', ')}, $\\ldots$ What shape comes next?`,
      answerType: 'text',
      answer,
      solutionLatex: `The repeating unit is “${a}, ${b}”. The shown sequence ends after ${shown.join(', ')}, so the next shape is ${answer}.`,
      difficulty: 1,
      subtopic: 'Repeating patterns',
      wrongs: shapes.filter((shape) => shape !== answer),
    };
  },
};

const logicOddOneOut: Family = {
  id: 'logic-odd-one-out',
  topic: 'logic',
  bands: ['g1-2', 'g3-4'],
  difficulty: [1, 2],
  generate(rng): GenQuestion | null {
    const rule = rng.pick(['even', 'multiple3', 'multiple5'] as const);
    const test = (value: number) => {
      if (rule === 'even') return value % 2 === 0;
      if (rule === 'multiple3') return value % 3 === 0;
      return value % 5 === 0;
    };
    const matching: number[] = [];
    const other: number[] = [];
    for (let value = 4; value <= 60; value += 1) {
      if (test(value)) matching.push(value);
      else other.push(value);
    }
    if (matching.length < 3 || other.length < 1) return null;
    const trio = rng.sample(matching, 3);
    const odd = rng.pick(other);
    const list = rng.shuffle([...trio, odd]);
    const ruleText = rule === 'even' ? 'even' : rule === 'multiple3' ? 'multiples of 3' : 'multiples of 5';
    return {
      stemLatex: `Three of these numbers are ${ruleText}; one is not. Which number is the odd one out? $${list.join(',\\ ')}$`,
      answerType: 'integer',
      answer: String(odd),
      solutionLatex: `The numbers $${trio.join(', ')}$ are all ${ruleText}. The number $${odd}$ is not, so it is the odd one out.`,
      difficulty: 1,
      subtopic: 'Classifying numbers',
      wrongs: trio.map(String),
    };
  },
};

const logicTallest: Family = {
  id: 'logic-tallest',
  topic: 'logic',
  bands: ['g1-2', 'g3-4'],
  difficulty: [1, 2],
  generate(rng): GenQuestion | null {
    const names = rng.sample(NAMES, 3);
    const order = rng.shuffle(names);
    const [tallest, middle, shortest] = order;
    return {
      stemLatex: `${tallest} is taller than ${middle}. ${middle} is taller than ${shortest}. Who is the tallest?`,
      answerType: 'text',
      answer: tallest,
      solutionLatex: `Order the heights: ${tallest} > ${middle} > ${shortest}. Therefore ${tallest} is the tallest.`,
      difficulty: 1,
      subtopic: 'Ordering clues',
      wrongs: [shortest, middle, 'Cannot be determined'],
    };
  },
};

const logicOrdering: Family = {
  id: 'logic-ordering',
  topic: 'logic',
  bands: ['g3-4', 'g5-6'],
  difficulty: [2, 2],
  generate(rng): GenQuestion | null {
    const names = rng.sample(NAMES, 4);
    const order = rng.shuffle(names);
    const [first, second, third, fourth] = order;
    return {
      stemLatex: `Four runners finished a race. ${first} finished before ${second}; ${third} finished before ${first}; ${fourth} finished before ${third}. Who finished first?`,
      answerType: 'text',
      answer: fourth,
      solutionLatex: `Chain the clues: ${fourth} finished before ${third}, who finished before ${first}, who finished before ${second}. The order is ${fourth}, ${third}, ${first}, ${second}. ${fourth} finished first.`,
      difficulty: 2,
      subtopic: 'Ordering clues',
      wrongs: [first, second, third],
    };
  },
};

const logicBalanceMultiply: Family = {
  id: 'logic-balance-multiply',
  topic: 'logic',
  bands: ['g1-2', 'g3-4'],
  difficulty: [1, 2],
  generate(rng): GenQuestion | null {
    const apples = rng.int(2, 5);
    const perApple = rng.int(2, 5);
    const totalStars = apples * perApple;
    return {
      stemLatex: `On a balance scale, $${apples}$ identical apples balance $${totalStars}$ identical stars. How many stars balance one apple?`,
      answerType: 'integer',
      answer: String(perApple),
      diagram: {
        type: 'balance_scale',
        params: { left: [String(apples)], right: [String(totalStars)] },
        caption: 'The scale is balanced.',
      },
      solutionLatex: `If $${apples}$ apples balance $${totalStars}$ stars, one apple balances $${totalStars}\\div ${apples} = ${perApple}$ stars.`,
      difficulty: 2,
      subtopic: 'Balance reasoning',
      wrongs: wrongNumeric(perApple, [totalStars, apples, totalStars + apples]),
    };
  },
};

const logicWeighing: Family = {
  id: 'logic-balance-bags',
  topic: 'logic',
  bands: ['g5-6', 'g7-8'],
  difficulty: [2, 2],
  generate(rng): GenQuestion | null {
    const bags = rng.int(2, 5);
    const perBag = rng.int(3, 9);
    const total = bags * perBag;
    return {
      stemLatex: `A balance scale holds $${bags}$ identical bags on the left and $${total}$ identical weights on the right. The scale is level. How many weights balance one bag?`,
      answerType: 'integer',
      answer: String(perBag),
      diagram: {
        type: 'balance_scale',
        params: { left: [String(bags)], right: [String(total)] },
        caption: 'Equal masses on both sides.',
      },
      solutionLatex: `Divide both sides by $${bags}$: one bag balances $${total}\\div ${bags} = ${perBag}$ weights.`,
      difficulty: 2,
      subtopic: 'Balance reasoning',
      wrongs: wrongNumeric(perBag, [total, bags, total - bags]),
    };
  },
};

const logicWorkBackwards: Family = {
  id: 'logic-work-backwards',
  topic: 'logic',
  bands: ['g3-4', 'g5-6', 'g7-8'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const start = rng.int(3, 15);
    const add = rng.int(2, 9);
    const multiply = rng.int(2, 4);
    const result = (start + add) * multiply;
    return {
      stemLatex: `I think of a number, add $${add}$, then multiply by $${multiply}$. The result is $${result}$. What was my number?`,
      answerType: 'integer',
      answer: String(start),
      solutionLatex: `Undo the operations in reverse. First divide by $${multiply}$: $${result}\\div ${multiply} = ${start + add}$. Then subtract $${add}$: $${start + add} - ${add} = ${start}$.`,
      difficulty: 2,
      subtopic: 'Working backwards',
      trick: 'Reverse the operations in the opposite order.',
      wrongs: wrongNumeric(start, [result / multiply, result - add, result / multiply - add]),
    };
  },
};

const logicChickensRabbits: Family = {
  id: 'logic-chickens-rabbits',
  topic: 'logic',
  bands: ['g5-6', 'g7-8'],
  difficulty: [3, 3],
  generate(rng): GenQuestion | null {
    const rabbits = rng.int(3, 12);
    const chickens = rng.int(3, 12);
    const heads = rabbits + chickens;
    const legs = 4 * rabbits + 2 * chickens;
    const askRabbits = rng.bool();
    return {
      stemLatex: `A farm has chickens and rabbits. Altogether there are $${heads}$ heads and $${legs}$ legs. How many ${askRabbits ? 'rabbits' : 'chickens'} are there?`,
      answerType: 'integer',
      answer: String(askRabbits ? rabbits : chickens),
      solutionLatex: `If all $${heads}$ animals were chickens, there would be $2\\cdot ${heads} = ${2 * heads}$ legs. The extra $${legs - 2 * heads}$ legs come in pairs from rabbits, so there are $${rabbits}$ rabbits and $${chickens}$ chickens.`,
      difficulty: 3,
      subtopic: 'Legs and heads',
      trick: 'Start with all chickens, then exchange two legs for each rabbit.',
      wrongs: wrongNumeric(askRabbits ? rabbits : chickens, [askRabbits ? chickens : rabbits, heads, legs / 2]),
    };
  },
};

const logicTruthTeller: Family = {
  id: 'logic-truth-teller',
  topic: 'logic',
  bands: ['g5-6', 'g7-8', 'g9-12'],
  difficulty: [3, 4],
  generate(rng): GenQuestion | null {
    const [a, b] = rng.sample(NAMES, 2) as [string, string];
    return {
      stemLatex: `${a} says: “Both ${b} and I are liars.” Each person is either a truth-teller (always tells the truth) or a liar (always lies). Who is a truth-teller?`,
      answerType: 'text',
      answer: b,
      solutionLatex: `If ${a} were truthful, then ${a} would be a liar, a contradiction. So ${a} is a liar. The statement “both ${b} and I are liars” is therefore false. Since ${a} is a liar, ${b} must not be a liar, so ${b} is the truth-teller.`,
      difficulty: 3,
      subtopic: 'Truth-tellers and liars',
      trick: 'Test the statement that would make the speaker both truthful and a liar.',
      wrongs: [a, 'Both are truth-tellers', 'Neither is a truth-teller', 'Both are liars'],
    };
  },
};

const logicGridPets: Family = {
  id: 'logic-grid-pets',
  topic: 'logic',
  bands: ['g5-6', 'g7-8'],
  difficulty: [3, 3],
  generate(rng): GenQuestion | null {
    const [a, b, c] = rng.sample(NAMES, 3) as [string, string, string];
    return {
      stemLatex: `${a}, ${b}, and ${c} each have a different pet: a dog, a cat, or a rabbit. ${a} has the dog. ${b} does not have the cat. ${c} does not have the dog. What pet does ${c} have?`,
      answerType: 'text',
      answer: 'cat',
      solutionLatex: `${a} has the dog. The cat and rabbit remain for ${b} and ${c}. Since ${b} does not have the cat, ${b} has the rabbit and ${c} has the cat.`,
      difficulty: 3,
      subtopic: 'Deduction grids',
      wrongs: ['dog', 'rabbit', 'Cannot be determined'],
    };
  },
};

const logicCalendar: Family = {
  id: 'logic-calendar',
  topic: 'logic',
  bands: ['g3-4', 'g5-6', 'g7-8'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const today = rng.int(0, 6);
    const offset = rng.int(10, 60);
    const answer = weekdayFrom(today + offset);
    return {
      stemLatex: `Today is ${weekdayFrom(today)}. What day of the week will it be $${offset}$ days from today?`,
      answerType: 'text',
      answer,
      solutionLatex: `Reduce the offset modulo $7$: $${offset}\\equiv ${offset % 7} \\pmod 7$. Moving $${offset % 7}$ days forward from ${weekdayFrom(today)} lands on ${answer}.`,
      difficulty: 2,
      subtopic: 'Calendar arithmetic',
      trick: 'Only the remainder mod 7 matters for days of the week.',
      wrongs: differentDays(answer, rng),
    };
  },
};

const logicClockDuration: Family = {
  id: 'logic-clock-duration',
  topic: 'logic',
  bands: ['g3-4', 'g5-6'],
  difficulty: [2, 2],
  generate(rng): GenQuestion | null {
    const startHour = rng.int(6, 11);
    const startMinute = rng.pick([0, 10, 15, 20, 30, 40, 45]);
    const duration = rng.int(3, 20) * 5;
    const startTotal = startHour * 60 + startMinute;
    const endTotal = startTotal + duration;
    const endHour = Math.floor(endTotal / 60) % 12 || 12;
    const endMinute = endTotal % 60;
    return {
      stemLatex: `A train leaves at $${startHour}:${String(startMinute).padStart(2, '0')}$ and arrives at $${endHour}:${String(endMinute).padStart(2, '0')}$. How many minutes does the journey take?`,
      answerType: 'integer',
      answer: String(duration),
      unitLabel: 'minutes',
      solutionLatex: `From $${startHour}:${String(startMinute).padStart(2, '0')}$ to $${endHour}:${String(endMinute).padStart(2, '0')}$ is $${duration}$ minutes.`,
      difficulty: 2,
      subtopic: 'Elapsed time',
      wrongs: wrongNumeric(duration, [duration + 10, Math.abs(duration - 15), endHour * 60 + endMinute]),
    };
  },
};

const logicMagicSquare: Family = {
  id: 'logic-magic-square',
  topic: 'logic',
  bands: ['g5-6', 'g7-8'],
  difficulty: [3, 4],
  generate(rng): GenQuestion | null {
    const base = [
      [8, 1, 6],
      [3, 5, 7],
      [4, 9, 2],
    ];
    const rotations = rng.int(0, 3);
    const reflect = rng.bool();
    let grid = base;
    for (let i = 0; i < rotations; i += 1) {
      grid = grid[0].map((_, col) => grid.map((row) => row[col] as number).reverse()) as number[][];
    }
    if (reflect) grid = grid.map((row) => [...row].reverse());
    const row = rng.int(0, 2);
    const col = rng.int(0, 2);
    const answer = grid[row]?.[col] as number;
    const shown = grid.map((r, ri) =>
      r.map((value, ci) => (ri === row && ci === col ? '?' : String(value))).join(' & '),
    );
    return {
      stemLatex: `The $3\\times 3$ grid is a magic square: every row, column, and main diagonal has the same sum. What number belongs in the empty cell? $$\\begin{array}{ccc}${shown.join(' \\\\ ')}\\end{array}$$`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Each line has sum $15$. The missing entry is forced by the row or column containing it; it is $${answer}$.`,
      difficulty: 3,
      subtopic: 'Magic squares',
      trick: 'In the classical $3\\times3$ magic square, every line sums to $15$.',
      wrongs: wrongNumeric(answer, [5, 15 - answer, answer + 2]),
    };
  },
};

const logicPigeonholeSocks: Family = {
  id: 'logic-pigeonhole-socks',
  topic: 'logic',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 4],
  generate(rng): GenQuestion | null {
    const colors = rng.int(3, 6);
    const answer = colors + 1;
    return {
      stemLatex: `A drawer contains socks in $${colors}$ different colours. In complete darkness, what is the smallest number of socks you must take to guarantee a matching pair?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `It is possible to draw one sock of each of the $${colors}$ colours without a pair. The next sock must match one of them, so $${colors}+1 = ${answer}$ socks guarantee a pair.`,
      difficulty: 3,
      subtopic: 'Pigeonhole principle',
      trick: 'Worst case: one of each colour, then one more.',
      wrongs: wrongNumeric(answer, [colors, colors + 2, 2 * colors]),
    };
  },
};

const logicCounterfeit: Family = {
  id: 'logic-counterfeit',
  topic: 'logic',
  bands: ['g7-8', 'g9-12'],
  difficulty: [4, 5],
  generate(rng): GenQuestion | null {
    const coins = rng.pick([8, 9, 10, 12, 15, 18, 20, 24, 27]);
    const answer = Math.ceil(Math.log(coins) / Math.log(3));
    return {
      stemLatex: `Among $${coins}$ identical-looking coins, exactly one is lighter. Using a balance scale, what is the minimum number of weighings guaranteed to identify the lighter coin?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Each weighing has three outcomes: left lighter, right lighter, or balanced. With $w$ weighings there are at most $3^w$ outcomes, so we need $3^w\\ge ${coins}$. The smallest such $w$ is $${answer}$.`,
      difficulty: 4,
      subtopic: 'Balance-scale search',
      trick: 'A balance weighing has three outcomes, so each weighing can distinguish three groups.',
      wrongs: wrongNumeric(answer, [answer + 1, answer - 1, Math.ceil(coins / 3)]),
    };
  },
};

const logicParity: Family = {
  id: 'logic-parity',
  topic: 'logic',
  bands: ['g3-4', 'g5-6', 'g7-8'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const odds = rng.int(3, 11);
    const evenAdd = rng.int(1, 20) * 2;
    const answer = odds % 2 === 1 ? 'odd' : 'even';
    return {
      stemLatex: `The sum of $${odds}$ odd numbers is added to the even number $${evenAdd}$. Is the final result even or odd?`,
      answerType: 'text',
      answer,
      solutionLatex: `The sum of ${odds % 2 === 1 ? 'an odd' : 'an even'} number of odd integers is ${answer}. Adding an even number does not change parity, so the result is ${answer}.`,
      difficulty: 2,
      subtopic: 'Parity',
      trick: 'An odd count of odd numbers is odd; an even count is even. Adding evens never changes parity.',
      wrongs: [answer === 'odd' ? 'even' : 'odd', 'Both', 'Neither'],
    };
  },
};

const logicKnight: Family = {
  id: 'logic-knight-colour',
  topic: 'logic',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 3],
  generate(rng): GenQuestion | null {
    const moves = rng.int(2, 6);
    const answer = moves % 2 === 0 ? 'white' : 'black';
    return {
      stemLatex: `A chess knight starts on a white square. Every legal knight move changes the colour of the square. After $${moves}$ legal moves, what colour square is the knight on?`,
      answerType: 'text',
      answer,
      solutionLatex: `The knight alternates colours on every move. After an ${moves % 2 === 0 ? 'even' : 'odd'} number of moves it is on a ${answer} square.`,
      difficulty: 3,
      subtopic: 'Parity invariants',
      trick: 'Knight moves always switch square colour; track only the parity of the number of moves.',
      wrongs: [answer === 'white' ? 'black' : 'white', 'It depends on the route', 'Neither colour'],
    };
  },
};

const logicSeating: Family = {
  id: 'logic-seating',
  topic: 'logic',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 3],
  generate(rng): GenQuestion | null {
    const [a, b, c] = rng.sample(NAMES, 3) as [string, string, string];
    return {
      stemLatex: `Three students — ${a}, ${b}, and ${c} — sit in a row of three seats. ${a} sits at an end. ${b} does not sit next to ${a}. Who sits in the middle seat?`,
      answerType: 'text',
      answer: c,
      solutionLatex: `${a} occupies one end. ${b} cannot be next to ${a}, so ${b} must occupy the other end. The middle seat therefore belongs to ${c}.`,
      difficulty: 3,
      subtopic: 'Seating deduction',
      wrongs: [a, b, 'Cannot be determined'],
    };
  },
};

const logicAgePuzzle: Family = {
  id: 'logic-age-puzzle',
  topic: 'logic',
  bands: ['g5-6', 'g7-8'],
  difficulty: [3, 4],
  generate(rng): GenQuestion | null {
    const son = rng.int(5, 12);
    const years = rng.int(5, 20);
    const father = 2 * son + years;
    return {
      stemLatex: `A father is $${father}$ years old and his son is $${son}$ years old. In how many years will the father be exactly twice as old as his son?`,
      answerType: 'integer',
      answer: String(years),
      solutionLatex: `Let $x$ be the number of years. Then $${father}+x = 2(${son}+x)$. Solving gives $x = ${father} - 2\\cdot ${son} = ${years}$. Check: $${father + years}$ and $${son + years}$, and $${son + years}\\cdot 2 = ${2 * (son + years)}$.`,
      difficulty: 3,
      subtopic: 'Age puzzles',
      trick: 'Both ages increase by the same amount; write the future ages in terms of one variable.',
      wrongs: wrongNumeric(years, [father - son, years + 2, father - 2 * son + 1]),
    };
  },
};

const logicCoinCount: Family = {
  id: 'logic-coin-count',
  topic: 'logic',
  bands: ['g3-4', 'g5-6'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const tens = rng.int(2, 10);
    const fives = rng.int(2, 10);
    const count = tens + fives;
    const value = 10 * tens + 5 * fives;
    return {
      stemLatex: `A jar contains $${count}$ coins, all either $5$-cent or $10$-cent coins. The coins are worth $${value}$ cents in total. How many $10$-cent coins are in the jar?`,
      answerType: 'integer',
      answer: String(tens),
      solutionLatex: `If all $${count}$ coins were $5$-cent coins, the value would be $${5 * count}$ cents. The extra $${value - 5 * count}$ cents comes from the $10$-cent coins, each contributing $5$ extra cents. Thus there are $${tens}$ $10$-cent coins.`,
      difficulty: 3,
      subtopic: 'Coin puzzles',
      trick: 'Start with the smallest coin value, then count the extra value.',
      wrongs: wrongNumeric(tens, [fives, count, value / 10]),
    };
  },
};

const logicNumberPuzzle: Family = {
  id: 'logic-number-puzzle',
  topic: 'logic',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 4],
  generate(rng): GenQuestion | null {
    const tens = rng.int(2, 8);
    const ones = rng.int(1, tens - 1);
    const sum = tens + ones;
    const increase = 9 * (tens - ones);
    const value = 10 * tens + ones;
    return {
      stemLatex: `A two-digit number has digit sum $${sum}$. Reversing its digits decreases the number by $${increase}$. What is the number?`,
      answerType: 'integer',
      answer: String(value),
      solutionLatex: `Let the digits be $a$ and $b$, with $a$ the tens digit. Then $a+b=${sum}$ and $9(a-b)=${increase}$, so $a-b=${tens - ones}$. Solving gives $a=${tens}$, $b=${ones}$, and the number is $${value}$.`,
      difficulty: 3,
      subtopic: 'Digit puzzles',
      trick: 'Reversing two digits changes the number by $9$ times the digit difference.',
      wrongs: wrongNumeric(value, [10 * ones + tens, value + 9, value - 9]),
    };
  },
};

const logicMaxRegions: Family = {
  id: 'logic-max-regions',
  topic: 'logic',
  bands: ['g9-12'],
  difficulty: [4, 5],
  generate(rng): GenQuestion | null {
    const lines = rng.int(3, 8);
    const answer = (lines * (lines + 1)) / 2 + 1;
    return {
      stemLatex: `What is the maximum number of regions into which $${lines}$ lines can divide a plane, if no two lines are parallel and no three meet at a point?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `The $n$th line meets the previous $n-1$ lines in $n-1$ points, so it is cut into $n$ pieces and adds $n$ new regions. Starting with $1$ region, the total is $1 + (1+2+\\cdots+${lines}) = ${answer}$.`,
      difficulty: 4,
      subtopic: 'Extremal reasoning',
      trick: 'Count the new regions added by each line, not the regions directly.',
      wrongs: wrongNumeric(answer, [lines * lines, answer - lines, 2 ** lines]),
    };
  },
};

const logicDeductionSimple: Family = {
  id: 'logic-simple-deduction',
  topic: 'logic',
  bands: ['g1-2'],
  difficulty: [1, 1],
  generate(rng): GenQuestion | null {
    const [a, b, c] = rng.sample(NAMES, 3) as [string, string, string];
    return {
      stemLatex: `${a} has a dog. ${b} does not have a cat. ${a}, ${b}, and ${c} have one pet each: a dog, a cat, and a bird. What pet does ${c} have?`,
      answerType: 'text',
      answer: 'cat',
      solutionLatex: `${a} has the dog. The remaining pets are the cat and the bird. ${b} does not have the cat, so ${b} has the bird and ${c} has the cat.`,
      difficulty: 1,
      subtopic: 'Simple deduction',
      wrongs: ['dog', 'bird', 'Cannot be determined'],
    };
  },
};

const logicGridSums: Family = {
  id: 'logic-grid-sums',
  topic: 'logic',
  bands: ['g1-2', 'g3-4'],
  difficulty: [1, 2],
  generate(rng): GenQuestion | null {
    const size = 4;
    const rows = Array.from({ length: size }, () =>
      Array.from({ length: size }, () => rng.int(1, 9)),
    );
    const row = rng.int(0, size - 1);
    const answer = rows[row]?.reduce((sum, value) => sum + value, 0) ?? 0;
    const shown = rows.map((values) => values.join(' & ')).join(' \\\\ ');
    return {
      stemLatex: `What is the sum of the numbers in row $${row + 1}$? $$\\begin{array}{cccc}${shown}\\end{array}$$`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Add the entries of row $${row + 1}$: $${rows[row]?.join(' + ')} = ${answer}$.`,
      difficulty: 1,
      subtopic: 'Reading tables',
      wrongs: wrongNumeric(answer, [answer + 1, answer - 1, rows[(row + 1) % size]?.reduce((sum, value) => sum + value, 0) ?? 0]),
    };
  },
};

export const logicFamilies: Family[] = [
  logicShapePattern,
  logicOddOneOut,
  logicTallest,
  logicOrdering,
  logicBalanceMultiply,
  logicWeighing,
  logicWorkBackwards,
  logicChickensRabbits,
  logicTruthTeller,
  logicGridPets,
  logicCalendar,
  logicClockDuration,
  logicMagicSquare,
  logicPigeonholeSocks,
  logicCounterfeit,
  logicParity,
  logicKnight,
  logicSeating,
  logicAgePuzzle,
  logicCoinCount,
  logicNumberPuzzle,
  logicMaxRegions,
  logicDeductionSimple,
  logicGridSums,
];
