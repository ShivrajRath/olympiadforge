import type { Family, GenQuestion } from './types';
import { choose, factorial, frac, lcm, pickName, wrongNumeric } from './types';

const combOutfits: Family = {
  id: 'comb-outfits',
  topic: 'combinatorics',
  bands: ['g1-2', 'g3-4'],
  difficulty: [1, 2],
  generate(rng): GenQuestion | null {
    const name = pickName(rng);
    const shirts = rng.int(2, 6);
    const pants = rng.int(2, 5);
    const answer = shirts * pants;
    return {
      stemLatex: `${name} has $${shirts}$ shirts and $${pants}$ pairs of trousers. How many different shirt-and-trouser outfits can ${name} make?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `For each of the $${shirts}$ shirts there are $${pants}$ choices of trousers: $${shirts}\\times ${pants} = ${answer}$ outfits.`,
      difficulty: 1,
      subtopic: 'Fundamental counting principle',
      trick: 'Multiply the number of choices at each independent stage.',
      wrongs: wrongNumeric(answer, [shirts + pants, shirts * pants + shirts, pants * 2]),
    };
  },
};

const combMenu: Family = {
  id: 'comb-menu',
  topic: 'combinatorics',
  bands: ['g1-2', 'g3-4'],
  difficulty: [1, 2],
  generate(rng): GenQuestion | null {
    const sandwiches = rng.int(2, 6);
    const drinks = rng.int(2, 5);
    const sides = rng.int(1, 3);
    const answer = sandwiches * drinks * sides;
    return {
      stemLatex: `A café offers $${sandwiches}$ sandwiches, $${drinks}$ drinks, and $${sides}$ side dishes. A lunch order has one sandwich, one drink, and one side. How many different orders are possible?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Multiply the choices for each part of the order: $${sandwiches}\\times ${drinks}\\times ${sides} = ${answer}$.`,
      difficulty: 2,
      subtopic: 'Counting with several stages',
      wrongs: wrongNumeric(answer, [sandwiches + drinks + sides, sandwiches * drinks, answer + sides]),
    };
  },
};

const combSampleSpace: Family = {
  id: 'comb-sample-space',
  topic: 'combinatorics',
  bands: ['g3-4'],
  difficulty: [1, 2],
  generate(rng): GenQuestion | null {
    const coinFlips = rng.int(1, 3);
    const dieRolls = rng.int(1, 2);
    const outcomes = 2 ** coinFlips * 6 ** dieRolls;
    const coinText = coinFlips === 1 ? 'one coin' : `${coinFlips} coins`;
    const dieText = dieRolls === 1 ? 'one six-sided die' : `${dieRolls} six-sided dice`;
    return {
      stemLatex: `A student flips ${coinText} and rolls ${dieText}. How many equally likely outcomes are there?`,
      answerType: 'integer',
      answer: String(outcomes),
      solutionLatex: `The coins contribute $2^{${coinFlips}} = ${2 ** coinFlips}$ outcomes, and the dice contribute $6^{${dieRolls}} = ${6 ** dieRolls}$ outcomes. Multiply: $${2 ** coinFlips}\\times ${6 ** dieRolls} = ${outcomes}$.`,
      difficulty: 2,
      subtopic: 'Sample spaces',
      wrongs: wrongNumeric(outcomes, [coinFlips + dieRolls, 2 * coinFlips + 6 * dieRolls, outcomes / 2]),
    };
  },
};

const combHandshakes: Family = {
  id: 'comb-handshakes',
  topic: 'combinatorics',
  bands: ['g3-4', 'g5-6', 'g7-8'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const people = rng.int(5, 14);
    const answer = (people * (people - 1)) / 2;
    return {
      stemLatex: `At a meeting, each of $${people}$ people shakes hands exactly once with every other person. How many handshakes occur in total?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Each of the $${people}$ people shakes $${people - 1}$ hands, but every handshake is counted twice. The total is $\\frac{${people}\\cdot ${people - 1}}{2} = ${answer}$.`,
      difficulty: 2,
      subtopic: 'Handshakes',
      trick: 'Count ordered pairs, then divide by 2 for double-counting.',
      wrongs: wrongNumeric(answer, [people * (people - 1), people * people, answer + people]),
    };
  },
};

const combTournament: Family = {
  id: 'comb-tournament',
  topic: 'combinatorics',
  bands: ['g5-6', 'g7-8'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const teams = rng.int(4, 12);
    const answer = (teams * (teams - 1)) / 2;
    return {
      stemLatex: `A round-robin tournament has $${teams}$ teams. Every pair of teams plays exactly one game. How many games are played?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Each game corresponds to a pair of teams. The number of pairs is $\\binom{${teams}}{2} = ${answer}$.`,
      difficulty: 2,
      subtopic: 'Round-robin tournaments',
      wrongs: wrongNumeric(answer, [teams * (teams - 1), teams * teams, teams + 1]),
    };
  },
};

const combSubsets: Family = {
  id: 'comb-subsets',
  topic: 'combinatorics',
  bands: ['g3-4', 'g5-6', 'g7-8'],
  difficulty: [2, 2],
  generate(rng): GenQuestion | null {
    const toppings = rng.int(3, 8);
    const answer = 2 ** toppings;
    return {
      stemLatex: `A pizza shop offers $${toppings}$ different toppings. How many different subsets of toppings can a customer choose? (The empty subset is allowed.)`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `For each topping there are two choices: include it or leave it out. With $${toppings}$ independent choices, there are $2^{${toppings}} = ${answer}$ subsets.`,
      difficulty: 2,
      subtopic: 'Subsets',
      trick: 'A set with $n$ elements has $2^n$ subsets, including the empty set.',
      wrongs: wrongNumeric(answer, [toppings * 2, 2 * toppings, answer - 1]),
    };
  },
};

const combDiceSum: Family = {
  id: 'comb-dice-sum',
  topic: 'combinatorics',
  bands: ['g3-4', 'g5-6'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const target = rng.int(4, 10);
    let count = 0;
    for (let a = 1; a <= 6; a += 1) {
      for (let b = 1; b <= 6; b += 1) if (a + b === target) count += 1;
    }
    return {
      stemLatex: `A red die and a blue die are rolled. In how many ways can the sum of the two numbers be $${target}$?`,
      answerType: 'integer',
      answer: String(count),
      solutionLatex: `List ordered pairs $(r,b)$ with $r+b=${target}$: $${Array.from({ length: 6 }, (_, i) => i + 1)
        .filter((r) => target - r >= 1 && target - r <= 6)
        .map((r) => `(${r},${target - r})`)
        .join(', ')}$. There are $${count}$ ways.`,
      difficulty: 2,
      subtopic: 'Dice outcomes',
      trick: 'The dice are distinguishable, so $(3,5)$ and $(5,3)$ count as different outcomes.',
      wrongs: wrongNumeric(count, [count + 1, count - 1, target - 1]),
    };
  },
};

const combCoinFlips: Family = {
  id: 'comb-coin-flips',
  topic: 'combinatorics',
  bands: ['g3-4', 'g5-6', 'g7-8'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const flips = rng.int(4, 6);
    const heads = rng.int(1, flips - 1);
    const answer = choose(flips, heads);
    return {
      stemLatex: `A fair coin is flipped $${flips}$ times. In how many sequences does exactly $${heads}$ head${heads === 1 ? '' : 's'} appear?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Choose which $${heads}$ of the $${flips}$ positions show heads: $\\binom{${flips}}{${heads}} = ${answer}$.`,
      difficulty: 2,
      subtopic: 'Binomial counting',
      wrongs: wrongNumeric(answer, [2 ** flips, flips * heads, choose(flips, heads - 1)]),
    };
  },
};

const combPermutations: Family = {
  id: 'comb-permutations',
  topic: 'combinatorics',
  bands: ['g5-6', 'g7-8', 'g9-12'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const count = rng.int(4, 7);
    const answer = factorial(count);
    return {
      stemLatex: `In how many different orders can $${count}$ distinct books be arranged on a shelf?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `There are $${count}$ choices for the first position, $${count - 1}$ for the second, and so on: $${count}! = ${answer}$.`,
      difficulty: 2,
      subtopic: 'Permutations',
      trick: 'For distinct objects in a row, the answer is $n!$.',
      wrongs: wrongNumeric(answer, [count ** 2, factorial(count - 1), answer / count]),
    };
  },
};

const combPermutationPartial: Family = {
  id: 'comb-permutation-partial',
  topic: 'combinatorics',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 3],
  generate(rng): GenQuestion | null {
    const people = rng.int(6, 12);
    const answer = people * (people - 1) * (people - 2);
    return {
      stemLatex: `A club has $${people}$ members. In how many ways can a president, a vice-president, and a treasurer be chosen, with no person holding more than one office?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Choose the offices in order: $${people}$ choices for president, $${people - 1}$ for vice-president, and $${people - 2}$ for treasurer. The total is $${people}\\cdot ${people - 1}\\cdot ${people - 2} = ${answer}$.`,
      difficulty: 3,
      subtopic: 'Ordered selections',
      trick: 'When the roles are distinct, order matters: use a falling product, not a combination.',
      wrongs: wrongNumeric(answer, [choose(people, 3), people ** 3, answer / 6]),
    };
  },
};

const combCombinations: Family = {
  id: 'comb-combinations',
  topic: 'combinatorics',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 3],
  generate(rng): GenQuestion | null {
    const total = rng.int(6, 12);
    const chosen = rng.int(3, Math.min(5, total - 1));
    const answer = choose(total, chosen);
    return {
      stemLatex: `A coach must choose $${chosen}$ players from a squad of $${total}$ to form a committee. How many different committees are possible?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `The order of selection does not matter, so use a combination: $\\binom{${total}}{${chosen}} = ${answer}$.`,
      difficulty: 3,
      subtopic: 'Combinations',
      trick: 'If swapping the chosen people does not make a new committee, divide by the factorial of the group size.',
      wrongs: wrongNumeric(answer, [total * chosen, choose(total, chosen - 1), answer * chosen]),
    };
  },
};

const combGridPaths: Family = {
  id: 'comb-grid-paths',
  topic: 'combinatorics',
  bands: ['g5-6', 'g7-8', 'g9-12'],
  difficulty: [3, 4],
  generate(rng): GenQuestion | null {
    const right = rng.int(2, 5);
    const up = rng.int(2, 5);
    const answer = choose(right + up, right);
    return {
      stemLatex: `A robot moves on a grid from the bottom-left corner to the top-right corner of a $${right}\\times ${up}$ rectangle. Each move is one unit right or one unit up. How many shortest paths are possible?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Every shortest path has exactly $${right}$ right moves and $${up}$ up moves, for $${right + up}$ moves total. Choose the positions of the right moves: $\\binom{${right + up}}{${right}} = ${answer}$.`,
      difficulty: 3,
      subtopic: 'Lattice paths',
      trick: 'A shortest path is just an arrangement of identical R and U moves.',
      wrongs: wrongNumeric(answer, [right * up, choose(right + up, up + 1), answer * 2]),
    };
  },
};

const combProbabilityMarbles: Family = {
  id: 'comb-probability-marbles',
  topic: 'combinatorics',
  bands: ['g5-6', 'g7-8', 'g9-12'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const red = rng.int(2, 9);
    const blue = rng.int(2, 9);
    const total = red + blue;
    return {
      stemLatex: `A bag contains $${red}$ red marbles and $${blue}$ blue marbles. One marble is drawn at random. What is the probability that it is red? Give your answer as a fraction in lowest terms.`,
      answerType: 'fraction',
      answer: frac(red, total),
      solutionLatex: `There are $${red}$ favorable outcomes out of $${total}$ equally likely marbles, so the probability is $\\frac{${red}}{${total}} = ${frac(red, total)}$.`,
      difficulty: 2,
      subtopic: 'Probability',
      wrongs: [frac(blue, total), frac(red, blue), frac(1, 2)],
    };
  },
};

const combProbabilityDice: Family = {
  id: 'comb-probability-dice',
  topic: 'combinatorics',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 3],
  generate(rng): GenQuestion | null {
    const threshold = rng.int(7, 10);
    let favorable = 0;
    for (let a = 1; a <= 6; a += 1) {
      for (let b = 1; b <= 6; b += 1) if (a + b >= threshold) favorable += 1;
    }
    return {
      stemLatex: `Two fair six-sided dice are rolled. What is the probability that the sum is at least $${threshold}$? Give your answer as a fraction in lowest terms.`,
      answerType: 'fraction',
      answer: frac(favorable, 36),
      solutionLatex: `There are $36$ equally likely ordered pairs. Counting sums of $${threshold}$ or more gives $${favorable}$ favorable pairs, so the probability is $\\frac{${favorable}}{36} = ${frac(favorable, 36)}$.`,
      difficulty: 3,
      subtopic: 'Dice probability',
      wrongs: [frac(favorable - 1, 36), frac(1, 6), frac(1, 2)],
    };
  },
};

const combComplement: Family = {
  id: 'comb-complement',
  topic: 'combinatorics',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 4],
  generate(rng): GenQuestion | null {
    const flips = rng.int(3, 6);
    const total = 2 ** flips;
    const favorable = total - 1;
    return {
      stemLatex: `A fair coin is flipped $${flips}$ times. What is the probability of getting at least one head? Give your answer as a fraction in lowest terms.`,
      answerType: 'fraction',
      answer: frac(favorable, total),
      solutionLatex: `The complement is getting no heads at all, which has probability $\\frac{1}{${total}}$. Therefore the desired probability is $1-\\frac{1}{${total}} = \\frac{${favorable}}{${total}}$.`,
      difficulty: 3,
      subtopic: 'Complementary probability',
      trick: '“At least one” is usually easiest as $1-$ the probability of none.',
      wrongs: [frac(1, total), frac(flips, total), frac(1, 2)],
    };
  },
};

const combStarsBars: Family = {
  id: 'comb-stars-bars',
  topic: 'combinatorics',
  bands: ['g7-8', 'g9-12'],
  difficulty: [4, 5],
  generate(rng): GenQuestion | null {
    const variables = rng.int(2, 4);
    const total = rng.int(3, 8);
    const answer = choose(total + variables - 1, variables - 1);
    return {
      stemLatex: `How many ordered $${variables}$-tuples of nonnegative integers $(x_1, \\ldots, x_{${variables}})$ satisfy $x_1+\\cdots+x_{${variables}} = ${total}$?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Use stars and bars: distribute $${total}$ identical stars into $${variables}$ boxes separated by $${variables - 1}$ bars. The number of arrangements is $\\binom{${total}+${variables - 1}}{${variables - 1}} = ${answer}$.`,
      difficulty: 4,
      subtopic: 'Stars and bars',
      trick: 'Nonnegative solutions to a sum of $n$ over $k$ variables: $\\binom{n+k-1}{k-1}$.',
      wrongs: wrongNumeric(answer, [choose(total, variables - 1), choose(total + variables, variables), answer * variables]),
    };
  },
};

const combInclusionExclusion: Family = {
  id: 'comb-inclusion-exclusion',
  topic: 'combinatorics',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 4],
  generate(rng): GenQuestion | null {
    const limit = rng.pick([30, 40, 50, 60, 80, 100]);
    const a = rng.pick([2, 3, 4, 5]);
    const b = rng.pick([3, 5, 7]);
    if (a === b) return null;
    const answer =
      Math.floor(limit / a) + Math.floor(limit / b) - Math.floor(limit / lcm(a, b));
    return {
      stemLatex: `How many integers from $1$ to $${limit}$, inclusive, are divisible by $${a}$ or $${b}$?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `By inclusion–exclusion: $\\left\\lfloor\\frac{${limit}}{${a}}\\right\\rfloor + \\left\\lfloor\\frac{${limit}}{${b}}\\right\\rfloor - \\left\\lfloor\\frac{${limit}}{${lcm(a, b)}}\\right\\rfloor = ${Math.floor(limit / a)} + ${Math.floor(limit / b)} - ${Math.floor(limit / lcm(a, b))} = ${answer}$.`,
      difficulty: 4,
      subtopic: 'Inclusion–exclusion',
      trick: 'Subtract the multiples of the least common multiple; they were counted twice.',
      wrongs: wrongNumeric(answer, [Math.floor(limit / a) + Math.floor(limit / b), Math.floor(limit / a) + Math.floor(limit / b) + 1, limit - answer]),
    };
  },
};

const combVenn2: Family = {
  id: 'comb-venn2',
  topic: 'combinatorics',
  bands: ['g3-4', 'g5-6', 'g7-8'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const leftOnly = rng.int(3, 12);
    const rightOnly = rng.int(3, 12);
    const both = rng.int(2, 8);
    const askUnion = rng.bool();
    const answer = askUnion ? leftOnly + rightOnly + both : leftOnly + both;
    return {
      stemLatex: askUnion
        ? `The Venn diagram shows two clubs, $A$ and $B$. How many students belong to at least one of the two clubs?`
        : `The Venn diagram shows two clubs, $A$ and $B$. How many students belong to club $A$?`,
      answerType: 'integer',
      answer: String(answer),
      diagram: {
        type: 'venn_2',
        params: {
          leftLabel: 'A',
          rightLabel: 'B',
          leftOnly,
          rightOnly,
          both,
        },
        caption: 'Numbers show students in each region.',
      },
      solutionLatex: askUnion
        ? `Add the three regions: $${leftOnly} + ${rightOnly} + ${both} = ${answer}$. The overlap is counted once when the regions are added.`
        : `Club $A$ consists of the left-only region and the overlap: $${leftOnly} + ${both} = ${answer}$.`,
      difficulty: 2,
      subtopic: 'Two-set Venn diagrams',
      trick: 'At least one means the union; a named club includes its overlap.',
      wrongs: wrongNumeric(answer, [leftOnly + rightOnly, askUnion ? both : rightOnly + both, answer + both]),
    };
  },
};

const combVenn3: Family = {
  id: 'comb-venn3',
  topic: 'combinatorics',
  bands: ['g7-8', 'g9-12'],
  difficulty: [4, 4],
  generate(rng): GenQuestion | null {
    const r = {
      aOnly: rng.int(1, 6),
      bOnly: rng.int(1, 6),
      cOnly: rng.int(1, 6),
      abOnly: rng.int(1, 4),
      acOnly: rng.int(1, 4),
      bcOnly: rng.int(1, 4),
      abc: rng.int(1, 3),
    };
    const union = Object.values(r).reduce((sum, value) => sum + value, 0);
    const exactlyOne = r.aOnly + r.bOnly + r.cOnly;
    const askUnion = rng.bool();
    return {
      stemLatex: askUnion
        ? `The Venn diagram shows three sets $A$, $B$, and $C$. How many elements are in $A\\cup B\\cup C$?`
        : `The Venn diagram shows three sets $A$, $B$, and $C$. How many elements belong to exactly one of the sets?`,
      answerType: 'integer',
      answer: String(askUnion ? union : exactlyOne),
      diagram: {
        type: 'venn_3',
        params: { labels: ['A', 'B', 'C'], regions: r },
        caption: 'Numbers show elements in each of the seven regions.',
      },
      solutionLatex: askUnion
        ? `Add all seven regions exactly once: $${Object.values(r).join(' + ')} = ${union}$.`
        : `Add the three single-set regions: $${r.aOnly}+${r.bOnly}+${r.cOnly} = ${exactlyOne}$. The numbered overlaps do not belong to exactly one set.`,
      difficulty: 4,
      subtopic: 'Three-set Venn diagrams',
      trick: 'Exactly one means only the three outer regions; union means all seven.',
      wrongs: wrongNumeric(askUnion ? union : exactlyOne, [askUnion ? exactlyOne : union, r.abc, union - r.abc]),
    };
  },
};

const combCircular: Family = {
  id: 'comb-circular',
  topic: 'combinatorics',
  bands: ['g9-12'],
  difficulty: [4, 4],
  generate(rng): GenQuestion | null {
    const people = rng.int(5, 8);
    const answer = factorial(people - 1);
    return {
      stemLatex: `In how many distinguishable ways can $${people}$ people be seated around a circular table? Rotations of the same seating are considered identical.`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Fix one person to break the rotational symmetry. The remaining $${people - 1}$ people can be arranged in $(${people - 1})! = ${answer}$ ways.`,
      difficulty: 4,
      subtopic: 'Circular arrangements',
      trick: 'Circular arrangements of $n$ distinct people: $(n-1)!$.',
      wrongs: wrongNumeric(answer, [factorial(people), answer * 2, choose(people, 2)]),
    };
  },
};

const combCommitteeConstraint: Family = {
  id: 'comb-committee-constraint',
  topic: 'combinatorics',
  bands: ['g7-8', 'g9-12'],
  difficulty: [4, 4],
  generate(rng): GenQuestion | null {
    const total = rng.int(7, 12);
    const chosen = rng.int(3, 5);
    const answer = choose(total - 1, chosen - 1);
    return {
      stemLatex: `A committee of $${chosen}$ people is chosen from $${total}$ people. One particular person must be on the committee. How many committees are possible?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Reserve one seat for the required person. Then choose the remaining $${chosen - 1}$ members from the other $${total - 1}$ people: $\\binom{${total - 1}}{${chosen - 1}} = ${answer}$.`,
      difficulty: 4,
      subtopic: 'Constrained combinations',
      trick: 'Seat the required person first, then count choices for the rest.',
      wrongs: wrongNumeric(answer, [choose(total, chosen), choose(total - 1, chosen), answer * chosen]),
    };
  },
};

const combDigitCodes: Family = {
  id: 'comb-digit-codes',
  topic: 'combinatorics',
  bands: ['g5-6', 'g7-8', 'g9-12'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const digits = rng.int(4, 6);
    const length = rng.int(3, 4);
    const answer = digits ** length;
    return {
      stemLatex: `A lock code consists of $${length}$ digits, each chosen from $1$ to $${digits}$. Digits may repeat. How many different codes are possible?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Each of the $${length}$ positions has $${digits}$ independent choices, so the number of codes is $${digits}^{${length}} = ${answer}$.`,
      difficulty: 2,
      subtopic: 'Counting with repetition',
      trick: 'With repetition allowed, multiply the number of choices once per position.',
      wrongs: wrongNumeric(answer, [digits * length, factorial(digits), choose(digits, length)]),
    };
  },
};

const combSeatingAdjacent: Family = {
  id: 'comb-seating-adjacent',
  topic: 'combinatorics',
  bands: ['g9-12'],
  difficulty: [4, 5],
  generate(rng): GenQuestion | null {
    const people = rng.int(5, 8);
    const answer = 2 * factorial(people - 1);
    return {
      stemLatex: `In how many ways can $${people}$ people be arranged in a row if two particular people must sit next to each other?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Treat the two required people as one block. The block and the other $${people - 2}$ people give $${people - 1}$ objects, arranged in $(${people - 1})!$ ways. The two people can swap inside the block in $2$ ways, so the total is $2\\cdot ${people - 1}! = ${answer}$.`,
      difficulty: 4,
      subtopic: 'Adjacent arrangements',
      trick: 'Glue the adjacent pair into one block, then multiply by the internal arrangements.',
      wrongs: wrongNumeric(answer, [factorial(people), factorial(people - 1), answer * 2]),
    };
  },
};

const combAtLeastOneDie: Family = {
  id: 'comb-at-least-one-six',
  topic: 'combinatorics',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 4],
  generate(): GenQuestion | null {
    const favorable = 36 - (6 - 1) ** 2;
    return {
      stemLatex: `Two fair six-sided dice are rolled. What is the probability that at least one die shows a $6$? Give your answer as a fraction in lowest terms.`,
      answerType: 'fraction',
      answer: frac(favorable, 36),
      solutionLatex: `By complementary counting, $36-25=11$ ordered pairs contain at least one $6$: $36$ total pairs minus the $5\\cdot 5$ pairs with no $6$. The probability is $\\frac{11}{36}$.`,
      difficulty: 3,
      subtopic: 'Complementary probability',
      wrongs: [frac(1, 6), frac(1, 3), frac(1, 2)],
    };
  },
};

const combExpectedSum: Family = {
  id: 'comb-expected-sum',
  topic: 'combinatorics',
  bands: ['g9-12'],
  difficulty: [4, 5],
  generate(rng): GenQuestion | null {
    const dice = rng.int(2, 3);
    const answer = 3.5 * dice;
    return {
      stemLatex: `What is the expected value of the sum when $${dice}$ fair six-sided dice are rolled?`,
      answerType: 'decimal',
      answer: String(answer),
      solutionLatex: `Each die has expected value $\\frac{1+2+3+4+5+6}{6} = 3.5$. Expectation is additive, so $${dice}$ dice have expected sum $${dice}\\cdot 3.5 = ${answer}$.`,
      difficulty: 4,
      subtopic: 'Expected value',
      trick: 'Expectation is linear even when the dice are not independent.',
      wrongs: wrongNumeric(answer, [3.5 + dice, 3.5, answer * 2]),
    };
  },
};

const combStickerPairs: Family = {
  id: 'comb-sticker-pairs',
  topic: 'combinatorics',
  bands: ['g1-2', 'g3-4'],
  difficulty: [1, 2],
  generate(rng): GenQuestion | null {
    const colors = rng.int(2, 6);
    const shapes = rng.int(2, 5);
    const answer = colors * shapes;
    return {
      stemLatex: `A sticker machine offers $${colors}$ colors and $${shapes}$ shapes. Each sticker uses one color and one shape. How many different stickers can the machine make?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `For each of the $${colors}$ colors there are $${shapes}$ shapes: $${colors}\\times ${shapes} = ${answer}$ stickers.`,
      difficulty: 1,
      subtopic: 'Counting pairs',
      trick: 'Pair each choice from the first group with every choice from the second.',
      wrongs: wrongNumeric(answer, [colors + shapes, colors * shapes + colors, shapes * 2]),
    };
  },
};

export const combinatoricsFamilies: Family[] = [
  combOutfits,
  combMenu,
  combSampleSpace,
  combHandshakes,
  combTournament,
  combSubsets,
  combDiceSum,
  combCoinFlips,
  combPermutations,
  combPermutationPartial,
  combCombinations,
  combGridPaths,
  combProbabilityMarbles,
  combProbabilityDice,
  combComplement,
  combStarsBars,
  combInclusionExclusion,
  combVenn2,
  combVenn3,
  combCircular,
  combCommitteeConstraint,
  combDigitCodes,
  combSeatingAdjacent,
  combAtLeastOneDie,
  combExpectedSum,
  combStickerPairs,
];
