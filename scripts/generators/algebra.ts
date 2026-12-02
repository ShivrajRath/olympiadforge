import type { Family, GenQuestion } from './types';
import {
  frac,
  ordinal,
  reduce,
  roundTo,
  storyContext,
  wrongNumeric,
} from './types';

const algMissingAdd: Family = {
  id: 'alg-missing-add',
  topic: 'algebra',
  bands: ['g1-2', 'g3-4'],
  difficulty: [1, 2],
  generate(rng): GenQuestion | null {
    const context = storyContext(rng);
    const start = rng.int(4, 25);
    const added = rng.int(3, 15);
    const total = start + added;
    return {
      stemLatex: `${context.name} has some ${context.plural}. After adding $${added}$ more, ${context.name} has $${total}$. How many did ${context.name} start with?`,
      answerType: 'integer',
      answer: String(start),
      solutionLatex: `Work backwards: $${total} - ${added} = ${start}$. ${context.name} started with $${start}$ ${context.plural}.`,
      difficulty: 2,
      subtopic: 'Missing addends',
      wrongs: wrongNumeric(start, [total, added, total + added]),
    };
  },
};

const algPatternNext: Family = {
  id: 'alg-pattern-next',
  topic: 'algebra',
  bands: ['g1-2', 'g3-4'],
  difficulty: [1, 2],
  generate(rng): GenQuestion | null {
    const start = rng.int(2, 9);
    const step = rng.int(2, 7);
    const terms = Array.from({ length: 5 }, (_, i) => start + i * step);
    const answer = start + 5 * step;
    return {
      stemLatex: `What number comes next in the pattern $${terms.join(',\\ ')}, \\ldots$?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `The pattern grows by $${step}$ each time. The next term is $${terms[4]} + ${step} = ${answer}$.`,
      difficulty: 1,
      subtopic: 'Patterns',
      wrongs: wrongNumeric(answer, [start + 4 * step, terms[4] * 2, answer - step]),
    };
  },
};

const algNumberMachine: Family = {
  id: 'alg-number-machine',
  topic: 'algebra',
  bands: ['g1-2', 'g3-4'],
  difficulty: [1, 2],
  generate(rng): GenQuestion | null {
    const factor = rng.int(2, 5);
    const add = rng.int(1, 9);
    const input = rng.int(3, 12);
    const output = factor * input + add;
    return {
      stemLatex: `A number machine multiplies its input by $${factor}$, then adds $${add}$. If the input is $${input}$, what is the output?`,
      answerType: 'integer',
      answer: String(output),
      solutionLatex: `First multiply: $${factor}\\times ${input} = ${factor * input}$. Then add: $${factor * input} + ${add} = ${output}$.`,
      difficulty: 1,
      subtopic: 'Number machines',
      wrongs: wrongNumeric(output, [factor * input, input + add, output + add]),
    };
  },
};

const algInverseMachine: Family = {
  id: 'alg-inverse-machine',
  topic: 'algebra',
  bands: ['g3-4', 'g5-6'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const factor = rng.int(2, 6);
    const add = rng.int(1, 9);
    const input = rng.int(3, 12);
    const output = factor * input + add;
    return {
      stemLatex: `A machine multiplies its input by $${factor}$, then adds $${add}$. If the output is $${output}$, what was the input?`,
      answerType: 'integer',
      answer: String(input),
      solutionLatex: `Reverse the operations. Subtract first: $${output} - ${add} = ${factor * input}$. Then divide by $${factor}$: $${factor * input}\\div ${factor} = ${input}$.`,
      difficulty: 2,
      subtopic: 'Inverse operations',
      wrongs: wrongNumeric(input, [output - add, Math.round(output / factor), output + add]),
    };
  },
};

const algHalfOf: Family = {
  id: 'alg-half-quarter',
  topic: 'algebra',
  bands: ['g1-2'],
  difficulty: [1, 1],
  generate(rng): GenQuestion | null {
    const context = storyContext(rng);
    const half = rng.bool();
    const answer = rng.int(3, 12) * (half ? 2 : 4);
    const input = answer * (half ? 2 : 4);
    return {
      stemLatex: `${context.name} has $${input}$ ${context.plural} and gives ${half ? 'half' : 'one quarter'} of them away. How many does ${context.name} give away?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Split $${input}$ into ${half ? '2' : '4'} equal groups: $${input}\\div ${half ? 2 : 4} = ${answer}$. ${context.name} gives away $${answer}$ ${context.plural}.`,
      difficulty: 1,
      subtopic: 'Halves and quarters',
      wrongs: wrongNumeric(answer, [input, answer * 2, input - answer]),
    };
  },
};

const algAgeSimple: Family = {
  id: 'alg-age-simple',
  topic: 'algebra',
  bands: ['g1-2', 'g3-4'],
  difficulty: [1, 2],
  generate(rng): GenQuestion | null {
    const name = rng.pick(['Mia', 'Leo', 'Ava', 'Noah', 'Zara', 'Ivan']);
    const age = rng.int(5, 12);
    const years = rng.int(2, 7);
    return {
      stemLatex: `${name} is $${age}$ years old. How old will ${name} be in $${years}$ years?`,
      answerType: 'integer',
      answer: String(age + years),
      solutionLatex: `Add the years that pass: $${age} + ${years} = ${age + years}$.`,
      difficulty: 1,
      subtopic: 'Age problems',
      wrongs: wrongNumeric(age + years, [age - years, age, years]),
    };
  },
};

const algAgeRatio: Family = {
  id: 'alg-age-ratio',
  topic: 'algebra',
  bands: ['g5-6', 'g7-8'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const younger = rng.int(4, 12);
    const factor = rng.int(2, 4);
    const older = younger * factor;
    const askOlder = rng.bool();
    return {
      stemLatex: `A brother is $${factor}$ times as old as his sister. Their ages add to $${younger + older}$. How old is the ${askOlder ? 'brother' : 'sister'}?`,
      answerType: 'integer',
      answer: String(askOlder ? older : younger),
      solutionLatex: `Let the sister be $s$. Then the brother is $${factor}s$, so $s + ${factor}s = ${factor + 1}s = ${younger + older}$. Thus $s = ${younger}$ and the brother is $${older}$.`,
      difficulty: 2,
      subtopic: 'Age and ratio',
      trick: 'Write the smaller age as $s$; the total is a multiple of $1+$ the multiplier.',
      wrongs: wrongNumeric(askOlder ? older : younger, [younger + older, younger + factor, older - younger]),
    };
  },
};

const algOneStepMul: Family = {
  id: 'alg-one-step-mul',
  topic: 'algebra',
  bands: ['g3-4', 'g5-6'],
  difficulty: [1, 2],
  generate(rng): GenQuestion | null {
    const answer = rng.int(3, 12);
    const factor = rng.int(2, 9);
    return {
      stemLatex: `Solve for $x$: $${factor}x = ${factor * answer}$.`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Divide both sides by $${factor}$: $x = ${factor * answer}\\div ${factor} = ${answer}$.`,
      difficulty: 1,
      subtopic: 'One-step equations',
      wrongs: wrongNumeric(answer, [factor * answer, factor, answer + factor]),
    };
  },
};

const algTwoStep: Family = {
  id: 'alg-two-step',
  topic: 'algebra',
  bands: ['g5-6', 'g7-8', 'g9-12'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const answer = rng.int(2, 12);
    const factor = rng.int(2, 9);
    const add = rng.int(1, 15);
    const right = factor * answer + add;
    return {
      stemLatex: `Solve for $x$: $${factor}x + ${add} = ${right}$.`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Subtract $${add}$ from both sides: $${factor}x = ${factor * answer}$. Divide by $${factor}$: $x = ${answer}$.`,
      difficulty: 2,
      subtopic: 'Linear equations',
      wrongs: wrongNumeric(answer, [right - add, right / factor, (right + add) / factor]),
    };
  },
};

const algFractionOf: Family = {
  id: 'alg-fraction-of',
  topic: 'algebra',
  bands: ['g3-4', 'g5-6'],
  difficulty: [2, 2],
  generate(rng): GenQuestion | null {
    const denominator = rng.pick([3, 4, 5, 6, 8]);
    const numerator = rng.int(1, denominator - 1);
    const context = storyContext(rng);
    const group = rng.int(2, 9);
    const total = denominator * group;
    const answer = numerator * group;
    return {
      stemLatex: `${context.name} has $${total}$ ${context.plural}. ${context.name} gives $\\frac{${numerator}}{${denominator}}$ of them to a friend. How many ${context.plural} does the friend receive?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Divide the collection into $${denominator}$ equal groups: $${total}\\div ${denominator} = ${group}$. Take $${numerator}$ of those groups: $${numerator}\\times ${group} = ${answer}$.`,
      difficulty: 2,
      subtopic: 'Fractions of a quantity',
      wrongs: wrongNumeric(answer, [total - answer, group, total / numerator]),
    };
  },
};

const algDecimalAdd: Family = {
  id: 'alg-decimal-add',
  topic: 'algebra',
  bands: ['g3-4', 'g5-6'],
  difficulty: [1, 2],
  generate(rng): GenQuestion | null {
    const a = rng.int(10, 90) / 10;
    const b = rng.int(10, 90) / 10;
    const answer = roundTo(a + b, 1);
    return {
      stemLatex: `Compute $${a} + ${b}$.`,
      answerType: 'decimal',
      answer: String(answer),
      solutionLatex: `Line up the decimal points and add: $${a} + ${b} = ${answer}$.`,
      difficulty: 1,
      subtopic: 'Decimal arithmetic',
      wrongs: wrongNumeric(answer, [roundTo(a + b + 0.1, 1), roundTo(a - b, 1), roundTo(a * b, 1)]),
    };
  },
};

const algPercentOf: Family = {
  id: 'alg-percent-of',
  topic: 'algebra',
  bands: ['g5-6', 'g7-8'],
  difficulty: [2, 2],
  generate(rng): GenQuestion | null {
    const percent = rng.pick([10, 15, 20, 25, 40, 50, 60, 75]);
    const hundreds = rng.int(1, 8);
    const total = 100 * hundreds;
    const answer = (percent * total) / 100;
    return {
      stemLatex: `What is $${percent}\\%$ of $${total}$?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Translate to a product: $${percent}\\%$ of $${total}$ is $\\frac{${percent}}{100}\\cdot ${total} = ${answer}$.`,
      difficulty: 2,
      subtopic: 'Percent of a number',
      trick: '10% is one tenth, 25% is one quarter, and 50% is one half — use the friendly fraction first.',
      wrongs: wrongNumeric(answer, [percent, total / percent, total - answer]),
    };
  },
};

const algPercentMissing: Family = {
  id: 'alg-percent-missing',
  topic: 'algebra',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 3],
  generate(rng): GenQuestion | null {
    const percent = rng.pick([10, 20, 25, 40, 50, 80]);
    const total = 100 * rng.int(2, 9);
    const part = (percent * total) / 100;
    return {
      stemLatex: `If $${percent}\\%$ of a number is $${part}$, what is the number?`,
      answerType: 'integer',
      answer: String(total),
      solutionLatex: `Let the number be $N$. Then $\\frac{${percent}}{100}N = ${part}$, so $N = ${part}\\cdot\\frac{100}{${percent}} = ${total}$.`,
      difficulty: 3,
      subtopic: 'Percent equations',
      wrongs: wrongNumeric(total, [part, part * percent, total + part]),
    };
  },
};

const algRatioShare: Family = {
  id: 'alg-ratio-share',
  topic: 'algebra',
  bands: ['g5-6', 'g7-8', 'g9-12'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const a = rng.int(1, 5);
    const b = rng.int(1, 5);
    if (a === b) return null;
    const group = rng.int(3, 12);
    const total = (a + b) * group;
    const larger = Math.max(a, b) * group;
    const smaller = Math.min(a, b) * group;
    const askLarger = rng.bool();
    return {
      stemLatex: `A sum of $${total}$ is divided between two people in the ratio $${a}:${b}$. How much does the person with the ${askLarger ? 'larger' : 'smaller'} share receive?`,
      answerType: 'integer',
      answer: String(askLarger ? larger : smaller),
      solutionLatex: `The ratio has $${a}+${b}=${a + b}$ equal parts, so each part is $${total}\\div ${a + b} = ${group}$. The ${askLarger ? 'larger' : 'smaller'} share is $${askLarger ? Math.max(a, b) : Math.min(a, b)}\\times ${group} = ${askLarger ? larger : smaller}$.`,
      difficulty: 2,
      subtopic: 'Ratio sharing',
      trick: 'Add the ratio parts to find the size of one part.',
      wrongs: wrongNumeric(askLarger ? larger : smaller, [askLarger ? smaller : larger, total, group]),
    };
  },
};

const algAverage: Family = {
  id: 'alg-average',
  topic: 'algebra',
  bands: ['g5-6', 'g7-8', 'g9-12'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const a = rng.int(10, 30);
    const b = rng.int(10, 30);
    const c = rng.int(10, 30);
    const average = rng.int(15, 30);
    const missing = 4 * average - (a + b + c);
    if (missing <= 0) return null;
    return {
      stemLatex: `Four numbers have an average of $${average}$. Three of the numbers are $${a}$, $${b}$, and $${c}$. What is the fourth number?`,
      answerType: 'integer',
      answer: String(missing),
      solutionLatex: `The four numbers must have total $4\\cdot ${average} = ${4 * average}$. The three known numbers sum to $${a + b + c}$, so the fourth is $${4 * average} - ${a + b + c} = ${missing}$.`,
      difficulty: 3,
      subtopic: 'Averages',
      trick: 'Average × count gives the total.',
      wrongs: wrongNumeric(missing, [average, a + b + c, missing + average]),
    };
  },
};

const algArithmeticNth: Family = {
  id: 'alg-arith-nth',
  topic: 'algebra',
  bands: ['g5-6', 'g7-8', 'g9-12'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const first = rng.int(1, 12);
    const diff = rng.int(2, 9);
    const n = rng.int(6, 15);
    const answer = first + (n - 1) * diff;
    return {
      stemLatex: `An arithmetic sequence begins $${first}, ${first + diff}, ${first + 2 * diff}, \\ldots$ with common difference $${diff}$. What is the $${ordinal(n)}$ term?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `The $n$th term is $a_1 + (n-1)d$. Here that is $${first} + ${n - 1}\\cdot ${diff} = ${answer}$.`,
      difficulty: 2,
      subtopic: 'Arithmetic sequences',
      trick: 'From the first term to the $n$th there are $n-1$ steps, not $n$.',
      wrongs: wrongNumeric(answer, [first + n * diff, answer - diff, diff * n]),
    };
  },
};

const algArithmeticSum: Family = {
  id: 'alg-arith-sum',
  topic: 'algebra',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 3],
  generate(rng): GenQuestion | null {
    const first = rng.int(1, 10);
    const diff = rng.int(1, 7);
    const n = rng.int(6, 18);
    const last = first + (n - 1) * diff;
    const answer = (n * (first + last)) / 2;
    return {
      stemLatex: `What is the sum of the first $${n}$ terms of the arithmetic sequence with first term $${first}$ and common difference $${diff}$?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `The $${ordinal(n)}$ term is $${first} + ${n - 1}\\cdot ${diff} = ${last}$. The sum is $\\frac{n}{2}(a_1+a_n) = \\frac{${n}}{2}(${first}+${last}) = ${answer}$.`,
      difficulty: 3,
      subtopic: 'Arithmetic series',
      trick: 'Pair the first and last terms; every pair has the same sum.',
      wrongs: wrongNumeric(answer, [first + last, n * last, answer + diff]),
    };
  },
};

const algGeometricNth: Family = {
  id: 'alg-geom-nth',
  topic: 'algebra',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 4],
  generate(rng): GenQuestion | null {
    const first = rng.int(1, 5);
    const ratio = rng.pick([2, 3, 4]);
    const n = rng.int(4, 7);
    const answer = first * ratio ** (n - 1);
    return {
      stemLatex: `A geometric sequence has first term $${first}$ and common ratio $${ratio}$. What is its $${ordinal(n)}$ term?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `The $n$th term is $a_1r^{n-1} = ${first}\\cdot ${ratio}^{${n - 1}} = ${answer}$.`,
      difficulty: 3,
      subtopic: 'Geometric sequences',
      trick: 'Multiply by the ratio once fewer time than the term number.',
      wrongs: wrongNumeric(answer, [first * ratio ** n, first + (n - 1) * ratio, answer / ratio]),
    };
  },
};

const algTelescoping: Family = {
  id: 'alg-telescoping',
  topic: 'algebra',
  bands: ['g9-12'],
  difficulty: [4, 5],
  generate(rng): GenQuestion | null {
    const n = rng.int(5, 12);
    return {
      stemLatex: `Compute the sum $\\displaystyle\\sum_{k=1}^{${n}} \\frac{1}{k(k+1)}$.`,
      answerType: 'fraction',
      answer: frac(n, n + 1),
      solutionLatex: `Use partial fractions: $\\frac{1}{k(k+1)} = \\frac{1}{k} - \\frac{1}{k+1}$. The sum telescopes to $1 - \\frac{1}{${n + 1}} = \\frac{${n}}{${n + 1}}$.`,
      difficulty: 4,
      subtopic: 'Telescoping sums',
      trick: 'Write each term as a difference; all middle terms cancel.',
      wrongs: [frac(1, n + 1), frac(n - 1, n), frac(n + 1, n + 2)],
    };
  },
};

const algExponentPower: Family = {
  id: 'alg-exponent-power',
  topic: 'algebra',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 3],
  generate(rng): GenQuestion | null {
    const base = rng.pick([2, 3, 5]);
    const a = rng.int(3, 8);
    const b = rng.int(2, 6);
    const c = rng.int(1, 5);
    const answer = a + b - c;
    return {
      stemLatex: `Write $\\dfrac{${base}^{${a}}\\cdot ${base}^{${b}}}{${base}^{${c}}}$ in the form $${base}^{n}$. What is $n$?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `When multiplying powers of the same base, add exponents; when dividing, subtract: $${a} + ${b} - ${c} = ${answer}$.`,
      difficulty: 3,
      subtopic: 'Exponent rules',
      trick: '$a^m a^n=a^{m+n}$ and $\\frac{a^m}{a^n}=a^{m-n}$.',
      wrongs: wrongNumeric(answer, [a * b - c, a + b + c, a - b - c]),
    };
  },
};

const algQuadraticSumProduct: Family = {
  id: 'alg-quadratic-vieta',
  topic: 'algebra',
  bands: ['g9-12'],
  difficulty: [3, 4],
  generate(rng): GenQuestion | null {
    const r1 = rng.int(-6, 6);
    const r2 = rng.int(-6, 6);
    if (r1 === r2) return null;
    const sum = r1 + r2;
    const product = r1 * r2;
    const askSum = rng.bool();
    const xTerm = sum === 0 ? '' : ` ${sum > 0 ? '-' : '+'} ${Math.abs(sum)}x`;
    const constant = product === 0 ? '' : ` ${product > 0 ? '+' : '-'} ${Math.abs(product)}`;
    return {
      stemLatex: `The equation $x^2${xTerm}${constant} = 0$ has two roots. What is their ${askSum ? 'sum' : 'product'}?`,
      answerType: 'integer',
      answer: String(askSum ? sum : product),
      solutionLatex: `By Vieta’s formulas, the sum of the roots is $-b/a = ${sum}$ and the product is $c/a = ${product}$. The requested value is $${askSum ? sum : product}$.`,
      difficulty: 4,
      subtopic: 'Quadratic roots',
      trick: 'For $ax^2+bx+c=0$, the sum of roots is $-b/a$ and the product is $c/a$.',
      wrongs: wrongNumeric(askSum ? sum : product, [askSum ? product : sum, -sum, r1 - r2]),
    };
  },
};

const algQuadraticLargerRoot: Family = {
  id: 'alg-quadratic-root',
  topic: 'algebra',
  bands: ['g9-12'],
  difficulty: [3, 4],
  generate(rng): GenQuestion | null {
    const r1 = -rng.int(2, 8);
    const r2 = rng.int(2, 8);
    const sum = r1 + r2;
    const product = r1 * r2;
    const xTerm = sum === 0 ? '' : ` ${sum > 0 ? '-' : '+'} ${Math.abs(sum)}x`;
    const constant = ` ${product > 0 ? '+' : '-'} ${Math.abs(product)}`;
    return {
      stemLatex: `Solve $x^2${xTerm}${constant} = 0$. What is the larger root?`,
      answerType: 'integer',
      answer: String(r2),
      solutionLatex: `Factor: $(x ${r1 >= 0 ? '-' : '+'} ${Math.abs(r1)})(x ${r2 >= 0 ? '-' : '+'} ${Math.abs(r2)}) = 0$. The roots are $${r1}$ and $${r2}$; the larger is $${r2}$.`,
      difficulty: 3,
      subtopic: 'Factoring quadratics',
      wrongs: wrongNumeric(r2, [r1, -r2, sum]),
    };
  },
};

const algSystemSumDifference: Family = {
  id: 'alg-system-sum-diff',
  topic: 'algebra',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 3],
  generate(rng): GenQuestion | null {
    const x = rng.int(10, 30);
    const y = rng.int(2, 9);
    const sum = x + y;
    const diff = x - y;
    const askX = rng.bool();
    return {
      stemLatex: `Two numbers have sum $${sum}$ and difference $${diff}$. What is the ${askX ? 'larger' : 'smaller'} number?`,
      answerType: 'integer',
      answer: String(askX ? x : y),
      solutionLatex: `Add the equations: $2x = ${sum + diff}$, so $x = ${x}$. Then $y = ${sum} - ${x} = ${y}$. The ${askX ? 'larger' : 'smaller'} number is $${askX ? x : y}$.`,
      difficulty: 3,
      subtopic: 'Systems of equations',
      trick: 'Adding the sum and difference equations eliminates the smaller number.',
      wrongs: wrongNumeric(askX ? x : y, [askX ? y : x, sum, diff]),
    };
  },
};

const algSpeed: Family = {
  id: 'alg-speed',
  topic: 'algebra',
  bands: ['g5-6', 'g7-8', 'g9-12'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const speed = rng.int(20, 80);
    const hours = rng.int(2, 6);
    const distance = speed * hours;
    const askTime = rng.bool();
    if (askTime) {
      return {
        stemLatex: `A train travels $${distance}$ km at an average speed of $${speed}$ km/h. How many hours does the journey take?`,
        answerType: 'integer',
        answer: String(hours),
        solutionLatex: `Use $t=d/r$: $${distance}\\div ${speed} = ${hours}$ hours.`,
        difficulty: 2,
        subtopic: 'Rate, distance, time',
        wrongs: wrongNumeric(hours, [distance * speed, speed / hours, hours + 1]),
      };
    }
    return {
      stemLatex: `A cyclist rides at $${speed}$ km/h for $${hours}$ hours. How many kilometres does the cyclist travel?`,
      answerType: 'integer',
      answer: String(distance),
      solutionLatex: `Distance is rate times time: $${speed}\\times ${hours} = ${distance}$ km.`,
      difficulty: 2,
      subtopic: 'Rate, distance, time',
      wrongs: wrongNumeric(distance, [speed + hours, speed / hours, distance / 2]),
    };
  },
};

const algWork: Family = {
  id: 'alg-work',
  topic: 'algebra',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 4],
  generate(rng): GenQuestion | null {
    const pairs: [number, number, number][] = [
      [2, 2, 1],
      [3, 6, 2],
      [4, 4, 2],
      [4, 12, 3],
      [5, 20, 4],
      [6, 12, 4],
      [8, 8, 4],
      [10, 15, 6],
      [12, 6, 4],
      [9, 18, 6],
    ];
    const [a, b, together] = rng.pick(pairs);
    return {
      stemLatex: `One painter can finish a wall in $${a}$ hours; a second painter can finish the same wall in $${b}$ hours. Working together at these rates, how many hours will they take?`,
      answerType: 'integer',
      answer: String(together),
      solutionLatex: `Their combined rate is $\\frac{1}{${a}} + \\frac{1}{${b}} = \\frac{${a + b}}{${a * b}}$ of the wall per hour. The time is the reciprocal, $\\frac{${a * b}}{${a + b}} = ${together}$ hours.`,
      difficulty: 4,
      subtopic: 'Work problems',
      trick: 'Add rates, not times: $\\frac{1}{t}=\\frac{1}{a}+\\frac{1}{b}$.',
      wrongs: wrongNumeric(together, [a + b, Math.abs(a - b), (a + b) / 2]),
    };
  },
};

const algInequalityCount: Family = {
  id: 'alg-inequality-count',
  topic: 'algebra',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 4],
  generate(rng): GenQuestion | null {
    const lower = rng.int(-6, 4);
    const upper = lower + rng.int(8, 18);
    const a = rng.int(2, 5);
    const b = rng.int(-4, 4);
    let count = 0;
    for (let n = -30; n <= 30; n += 1) {
      const value = a * n + b;
      if (value > lower && value < upper) count += 1;
    }
    return {
      stemLatex: `How many integers $n$ satisfy $${lower} < ${a}n ${b >= 0 ? '+' : '-'} ${Math.abs(b)} < ${upper}$?`,
      answerType: 'integer',
      answer: String(count),
      solutionLatex: `Solve the inequality: $${lower} ${b >= 0 ? '-' : '+'} ${Math.abs(b)} < ${a}n < ${upper} ${b >= 0 ? '-' : '+'} ${Math.abs(b)}$. Dividing by $${a}$ gives an interval of length $\\frac{${upper - lower}}{${a}}$; counting the integers in it gives $${count}$.`,
      difficulty: 4,
      subtopic: 'Linear inequalities',
      wrongs: wrongNumeric(count, [count + 1, count - 1, upper - lower]),
    };
  },
};

const algFunctionValue: Family = {
  id: 'alg-function-value',
  topic: 'algebra',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 3],
  generate(rng): GenQuestion | null {
    const a = rng.int(1, 4);
    const b = rng.int(-5, 5);
    const c = rng.int(-6, 6);
    const x = rng.pick([-3, -2, -1, 2, 3]);
    const answer = a * x * x + b * x + c;
    return {
      stemLatex: `If $f(x) = ${a}x^2 ${b >= 0 ? '+' : '-'} ${Math.abs(b)}x ${c >= 0 ? '+' : '-'} ${Math.abs(c)}$, what is $f(${x})$?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Substitute $x=${x}$: $${a}(${x})^2 ${b >= 0 ? '+' : '-'} ${Math.abs(b)}(${x}) ${c >= 0 ? '+' : '-'} ${Math.abs(c)} = ${a * x * x} ${b * x >= 0 ? '+' : '-'} ${Math.abs(b * x)} ${c >= 0 ? '+' : '-'} ${Math.abs(c)} = ${answer}$.`,
      difficulty: 3,
      subtopic: 'Function values',
      wrongs: wrongNumeric(answer, [a * x + b * x + c, a * x * x + b + c, answer + x]),
    };
  },
};

const algSlope: Family = {
  id: 'alg-slope',
  topic: 'algebra',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 3],
  generate(rng): GenQuestion | null {
    const x1 = rng.int(-5, 2);
    const y1 = rng.int(-5, 5);
    const dx = rng.int(1, 5);
    const dy = rng.int(-5, 5);
    if (dy === 0) return null;
    const x2 = x1 + dx;
    const y2 = y1 + dy;
    const [, reducedD] = reduce(dy, dx);
    const answer = frac(dy, dx);
    return {
      stemLatex: `What is the slope of the line through $(${x1}, ${y1})$ and $(${x2}, ${y2})$?`,
      answerType: reducedD === 1 ? 'integer' : 'fraction',
      answer,
      solutionLatex: `Slope is rise over run: $\\frac{${y2} - (${y1})}{${x2} - (${x1})} = \\frac{${dy}}{${dx}} = ${answer}$.`,
      difficulty: 3,
      subtopic: 'Coordinate slope',
      wrongs: [frac(dx, dy), frac(-dy, dx), frac(dy + 1, dx)],
    };
  },
};

const algPercentChange: Family = {
  id: 'alg-percent-change',
  topic: 'algebra',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 4],
  generate(rng): GenQuestion | null {
    const percent = rng.pick([10, 20, 25]);
    const original = rng.pick([200, 240, 400, 160, 800]);
    const afterIncrease = original + (original * percent) / 100;
    const final = afterIncrease - (afterIncrease * percent) / 100;
    if (!Number.isInteger(final)) return null;
    return {
      stemLatex: `A jacket costs $\\$${original}$. Its price is increased by $${percent}\\%$, and the new price is then decreased by $${percent}\\%$. What is the final price?`,
      answerType: 'integer',
      answer: String(final),
      solutionLatex: `After the increase: $${original}(1+${percent}/100) = ${afterIncrease}$. After the decrease: $${afterIncrease}(1-${percent}/100) = ${final}$. The two changes do not cancel because the second percent is taken from a larger price.`,
      difficulty: 4,
      subtopic: 'Percent change',
      trick: 'Successive percent changes multiply: $(1+p)(1-p)=1-p^2$, so the result is always below the original.',
      wrongs: wrongNumeric(final, [original, afterIncrease, original - (original * percent) / 100]),
    };
  },
};

const algFractionAdd: Family = {
  id: 'alg-fraction-add',
  topic: 'algebra',
  bands: ['g5-6', 'g7-8'],
  difficulty: [2, 2],
  generate(rng): GenQuestion | null {
    const b = rng.pick([3, 4, 5, 6, 8, 10]);
    const d = rng.pick([3, 4, 5, 6, 8, 10].filter((value) => value !== b));
    const a = rng.int(1, b - 1);
    const c = rng.int(1, d - 1);
    const [n, den] = reduce(a * d + c * b, b * d);
    return {
      stemLatex: `Compute $\\frac{${a}}{${b}} + \\frac{${c}}{${d}}$ and give the answer in lowest terms.`,
      answerType: den === 1 ? 'integer' : 'fraction',
      answer: frac(n, den),
      solutionLatex: `Use the common denominator $${b}\\cdot ${d} = ${b * d}$: $\\frac{${a * d}}{${b * d}} + \\frac{${c * b}}{${b * d}} = \\frac{${a * d + c * b}}{${b * d}} = ${frac(n, den)}$.`,
      difficulty: 2,
      subtopic: 'Fraction addition',
      wrongs: [frac(a + c, b + d), frac(a * d - c * b, b * d), frac(n + 1, den)],
    };
  },
};

const algDecimalFraction: Family = {
  id: 'alg-fraction-decimal',
  topic: 'algebra',
  bands: ['g3-4', 'g5-6'],
  difficulty: [2, 2],
  generate(rng): GenQuestion | null {
    const denominator = rng.pick([2, 4, 5, 10, 20, 25]);
    const numerator = rng.int(1, denominator * 3 - 1);
    const answer = numerator / denominator;
    return {
      stemLatex: `Write $\\frac{${numerator}}{${denominator}}$ as a decimal.`,
      answerType: 'decimal',
      answer: String(roundTo(answer, 4)),
      aliases: [frac(numerator, denominator)],
      solutionLatex: `Divide the numerator by the denominator: $${numerator}\\div ${denominator} = ${roundTo(answer, 4)}$.`,
      difficulty: 2,
      subtopic: 'Fractions and decimals',
      wrongs: wrongNumeric(answer, [numerator * denominator, numerator, denominator / numerator]),
    };
  },
};

const algSimpleInterest: Family = {
  id: 'alg-simple-interest',
  topic: 'algebra',
  bands: ['g7-8', 'g9-12'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const principal = 100 * rng.int(2, 12);
    const rate = rng.int(2, 8);
    const years = rng.int(2, 5);
    const interest = (principal * rate * years) / 100;
    return {
      stemLatex: `$\\$${principal}$ is invested at a simple annual interest rate of $${rate}\\%$ for $${years}$ years. How much interest is earned?`,
      answerType: 'integer',
      answer: String(interest),
      solutionLatex: `Simple interest is $I=Prt$: $${principal}\\cdot ${rate}\\%\\cdot ${years} = ${principal}\\cdot 0.${String(rate).padStart(2, '0')}\\cdot ${years} = ${interest}$.`,
      difficulty: 3,
      subtopic: 'Simple interest',
      trick: 'Simple interest uses the original principal each year; compound interest does not.',
      wrongs: wrongNumeric(interest, [principal + interest, principal * rate, interest / years]),
    };
  },
};

const algAbsoluteInequality: Family = {
  id: 'alg-absolute-count',
  topic: 'algebra',
  bands: ['g9-12'],
  difficulty: [4, 4],
  generate(rng): GenQuestion | null {
    const center = rng.int(-3, 3);
    const radius = rng.int(2, 6);
    const count = 2 * radius - 1;
    return {
      stemLatex: `How many integers $x$ satisfy $|x - (${center})| < ${radius}$?`,
      answerType: 'integer',
      answer: String(count),
      solutionLatex: `The inequality means $${center - radius} < x < ${center + radius}$. The integers strictly between these bounds are $${center - radius + 1}, \\ldots, ${center + radius - 1}$, a total of $${count}$.`,
      difficulty: 4,
      subtopic: 'Absolute value inequalities',
      wrongs: wrongNumeric(count, [2 * radius + 1, radius * 2, radius]),
    };
  },
};

const algExponentEquation: Family = {
  id: 'alg-exponent-equation',
  topic: 'algebra',
  bands: ['g9-12'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const base = rng.pick([2, 3, 5]);
    const exponent = rng.int(2, 6);
    const value = base ** exponent;
    return {
      stemLatex: `Solve $${base}^x = ${value}$ for $x$.`,
      answerType: 'integer',
      answer: String(exponent),
      solutionLatex: `Write $${value}$ as a power of $${base}$: $${value} = ${base}^{${exponent}}$. Therefore $x = ${exponent}$.`,
      difficulty: 2,
      subtopic: 'Exponential equations',
      wrongs: wrongNumeric(exponent, [value / base, base, exponent + 1]),
    };
  },
};

const algDifferenceSquares: Family = {
  id: 'alg-difference-squares',
  topic: 'algebra',
  bands: ['g9-12'],
  difficulty: [3, 3],
  generate(rng): GenQuestion | null {
    const a = rng.int(11, 30);
    const b = rng.int(2, 9);
    const answer = a * a - b * b;
    return {
      stemLatex: `Compute $${a}^2 - ${b}^2$ without a calculator.`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Use the difference of squares: $(a-b)(a+b) = (${a}-${b})(${a}+${b}) = ${a - b}\\cdot ${a + b} = ${answer}$.`,
      difficulty: 3,
      subtopic: 'Difference of squares',
      trick: '$a^2-b^2=(a-b)(a+b)$ turns a messy subtraction into a product.',
      wrongs: wrongNumeric(answer, [(a - b) ** 2, a + b, a * a + b * b]),
    };
  },
};

const algFractionRemaining: Family = {
  id: 'alg-fraction-remaining',
  topic: 'algebra',
  bands: ['g5-6', 'g7-8'],
  difficulty: [3, 4],
  generate(rng): GenQuestion | null {
    const a = rng.pick([2, 3, 4]);
    const b = rng.pick([2, 3, 5]);
    const unit = a * b * rng.int(1, 4);
    const total = a * b * unit;
    const afterFirst = total - total / a;
    const afterSecond = afterFirst - afterFirst / b;
    return {
      stemLatex: `A shelf holds $${total}$ books. $\\frac{1}{${a}}$ of the books are removed, and then $\\frac{1}{${b}}$ of the remaining books are removed. How many books remain?`,
      answerType: 'integer',
      answer: String(afterSecond),
      solutionLatex: `After the first removal, $${total} - \\frac{${total}}{${a}} = ${afterFirst}$ remain. After the second, $${afterFirst} - \\frac{${afterFirst}}{${b}} = ${afterSecond}$ remain. Equivalently, $${total}\\cdot\\frac{${a - 1}}{${a}}\\cdot\\frac{${b - 1}}{${b}} = ${afterSecond}$.`,
      difficulty: 3,
      subtopic: 'Sequential fractions',
      trick: 'Apply each fraction to the new remainder, not to the original total.',
      wrongs: wrongNumeric(afterSecond, [total - total / a - total / b, afterFirst, total / (a * b)]),
    };
  },
};

const algTicketRevenue: Family = {
  id: 'alg-ticket-revenue',
  topic: 'algebra',
  bands: ['g7-8', 'g9-12'],
  difficulty: [4, 4],
  generate(rng): GenQuestion | null {
    const adultPrice = rng.int(8, 15);
    const childPrice = adultPrice - rng.int(2, 5);
    const adults = rng.int(10, 30);
    const children = rng.int(10, 30);
    const revenue = adults * adultPrice + children * childPrice;
    const tickets = adults + children;
    return {
      stemLatex: `A theatre sells $${tickets}$ tickets. Adult tickets cost $\\$${adultPrice}$ each and child tickets cost $\\$${childPrice}$ each. The total revenue is $\\$${revenue}$. How many child tickets were sold?`,
      answerType: 'integer',
      answer: String(children),
      solutionLatex: `Let $c$ be the number of child tickets and $${tickets}-c$ the number of adult tickets. Then $${childPrice}c + ${adultPrice}(${tickets}-c) = ${revenue}$. Solving gives $c = ${children}$.`,
      difficulty: 4,
      subtopic: 'Systems in context',
      trick: 'If every ticket were an adult ticket, the excess revenue would tell you how many child tickets were sold.',
      wrongs: wrongNumeric(children, [adults, tickets - children + 1, children + 2]),
    };
  },
};

const algConsecutiveEven: Family = {
  id: 'alg-consecutive-even',
  topic: 'algebra',
  bands: ['g7-8'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const middle = rng.int(4, 20) * 2;
    const sum = middle * 3;
    return {
      stemLatex: `Three consecutive even integers have a sum of $${sum}$. What is the largest of the three?`,
      answerType: 'integer',
      answer: String(middle + 2),
      solutionLatex: `The middle even integer is the average, $${sum}\\div 3 = ${middle}$. The three are $${middle - 2}, ${middle}, ${middle + 2}$, so the largest is $${middle + 2}$.`,
      difficulty: 2,
      subtopic: 'Consecutive even integers',
      trick: 'Three consecutive even integers are $2k-2, 2k, 2k+2$; their average is the middle one.',
      wrongs: wrongNumeric(middle + 2, [middle, middle - 2, sum / 3 + 1]),
    };
  },
};

const algRatioProportion: Family = {
  id: 'alg-proportion',
  topic: 'algebra',
  bands: ['g7-8'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const a = rng.pick([2, 3, 4, 5, 6]);
    const b = a * rng.int(2, 6);
    const k = rng.int(2, 6);
    const c = a * k;
    const x = b * k;
    return {
      stemLatex: `If $\\frac{${a}}{${b}} = \\frac{${c}}{x}$, what is $x$?`,
      answerType: 'integer',
      answer: String(x),
      solutionLatex: `Cross-multiply: $${a}x = ${b}\\cdot ${c} = ${b * c}$, so $x = ${b * c}\\div ${a} = ${x}$.`,
      difficulty: 2,
      subtopic: 'Proportions',
      wrongs: wrongNumeric(x, [c, b, b * c]),
    };
  },
};

export const algebraFamilies: Family[] = [
  algMissingAdd,
  algPatternNext,
  algNumberMachine,
  algInverseMachine,
  algHalfOf,
  algAgeSimple,
  algAgeRatio,
  algOneStepMul,
  algTwoStep,
  algFractionOf,
  algDecimalAdd,
  algPercentOf,
  algPercentMissing,
  algRatioShare,
  algAverage,
  algArithmeticNth,
  algArithmeticSum,
  algGeometricNth,
  algTelescoping,
  algExponentPower,
  algQuadraticSumProduct,
  algQuadraticLargerRoot,
  algSystemSumDifference,
  algSpeed,
  algWork,
  algInequalityCount,
  algFunctionValue,
  algSlope,
  algPercentChange,
  algFractionAdd,
  algDecimalFraction,
  algSimpleInterest,
  algAbsoluteInequality,
  algExponentEquation,
  algDifferenceSquares,
  algFractionRemaining,
  algTicketRevenue,
  algConsecutiveEven,
  algRatioProportion,
];
