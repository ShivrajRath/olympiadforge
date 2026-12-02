import type { Family, GenQuestion } from './types';
import {
  digitSum,
  factorize,
  gcd,
  isPerfectSquare,
  lcm,
  modPow,
  primesUpTo,
  storyContext,
  wrongNumeric,
} from './types';

const ntAddition: Family = {
  id: 'nt-add',
  topic: 'number-theory',
  bands: ['g1-2'],
  difficulty: [1, 1],
  generate(rng): GenQuestion | null {
    const context = storyContext(rng);
    const a = rng.int(6, 18);
    const b = rng.int(2, 9);
    const total = a + b;
    return {
      stemLatex: `${context.name} has $${a}$ ${context.plural} and finds $${b}$ more. How many ${context.plural} does ${context.name} have now?`,
      answerType: 'integer',
      answer: String(total),
      solutionLatex: `Add the two groups: $${a} + ${b} = ${total}$. ${context.name} now has $${total}$ ${context.plural}.`,
      difficulty: 1,
      subtopic: 'Addition within 20',
      wrongs: wrongNumeric(total, [a - b, a + b + 10]),
    };
  },
};

const ntSubtraction: Family = {
  id: 'nt-sub',
  topic: 'number-theory',
  bands: ['g1-2'],
  difficulty: [1, 1],
  generate(rng): GenQuestion | null {
    const context = storyContext(rng);
    const start = rng.int(10, 20);
    const give = rng.int(2, 9);
    const left = start - give;
    return {
      stemLatex: `${context.name} starts with $${start}$ ${context.plural} and gives $${give}$ away. How many ${context.plural} are left?`,
      answerType: 'integer',
      answer: String(left),
      solutionLatex: `Subtract the number given away: $${start} - ${give} = ${left}$. There are $${left}$ left.`,
      difficulty: 1,
      subtopic: 'Subtraction within 20',
      wrongs: wrongNumeric(left, [start + give, give]),
    };
  },
};

const ntSkipCount: Family = {
  id: 'nt-skip',
  topic: 'number-theory',
  bands: ['g1-2'],
  difficulty: [1, 2],
  generate(rng): GenQuestion | null {
    const step = rng.pick([2, 3, 5, 10]);
    const start = rng.int(1, 6) * step;
    const terms = [start, start + step, start + 2 * step, start + 3 * step];
    const answer = start + 4 * step;
    return {
      stemLatex: `A sequence begins $${terms.join(',\\ ')}$. If the pattern continues by adding $${step}$ each time, what is the next number?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Each term is $${step}$ more than the one before. The last term is $${terms[3]}$, so the next is $${terms[3]} + ${step} = ${answer}$.`,
      difficulty: 2,
      subtopic: 'Skip counting',
      wrongs: wrongNumeric(answer, [answer + step, answer - step, start + 5 * step]),
    };
  },
};

const ntPlaceValue: Family = {
  id: 'nt-place',
  topic: 'number-theory',
  bands: ['g1-2', 'g3-4'],
  difficulty: [1, 2],
  generate(rng, band): GenQuestion {
    const hundreds = rng.int(1, 9);
    const tens = rng.int(1, 9);
    const ones = rng.int(0, 9);
    const value = hundreds * 100 + tens * 10 + ones;
    const askHundreds = band === 'g1-2' ? rng.bool(0.4) : rng.bool();
    const place = askHundreds ? 'hundreds' : 'tens';
    const digit = askHundreds ? hundreds : tens;
    const answer = askHundreds ? hundreds * 100 : tens * 10;
    return {
      stemLatex: `In the number $${value}$, what is the value of the digit in the ${place} place?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `The digit in the ${place} place is $${digit}$. Its value is $${digit} \\times ${askHundreds ? 100 : 10} = ${answer}$.`,
      difficulty: askHundreds ? 2 : 1,
      subtopic: 'Place value',
      wrongs: wrongNumeric(answer, [digit, answer * 10, value]),
    };
  },
};

const ntEvenOdd: Family = {
  id: 'nt-parity-count',
  topic: 'number-theory',
  bands: ['g1-2', 'g3-4'],
  difficulty: [1, 2],
  generate(rng): GenQuestion | null {
    const even = rng.bool();
    const start = rng.int(1, 12);
    const end = start + rng.int(6, 12);
    let count = 0;
    for (let value = start; value <= end; value += 1) {
      if ((value % 2 === 0) === even) count += 1;
    }
    return {
      stemLatex: `How many ${even ? 'even' : 'odd'} numbers are there from $${start}$ to $${end}$, inclusive?`,
      answerType: 'integer',
      answer: String(count),
      solutionLatex: `List the ${even ? 'even' : 'odd'} numbers from $${start}$ to $${end}$: they form an equally spaced list. Counting them gives $${count}$.`,
      difficulty: even ? 2 : 2,
      subtopic: 'Even and odd numbers',
      wrongs: wrongNumeric(count, [count + 1, count - 1, end - start]),
    };
  },
};

const ntLargest: Family = {
  id: 'nt-largest',
  topic: 'number-theory',
  bands: ['g1-2'],
  difficulty: [1, 1],
  generate(rng): GenQuestion | null {
    const values = new Set<number>();
    while (values.size < 4) values.add(rng.int(10, 99));
    const list = [...values];
    const answer = Math.max(...list);
    return {
      stemLatex: `Which of these numbers is the greatest? $${list.join(',\\ ')}$.`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Compare the tens digits first. The greatest number in the list is $${answer}$.`,
      difficulty: 1,
      subtopic: 'Comparing numbers',
      wrongs: list.filter((value) => value !== answer).map(String),
    };
  },
};

const ntDigitSum: Family = {
  id: 'nt-digit-sum',
  topic: 'number-theory',
  bands: ['g3-4'],
  difficulty: [1, 2],
  generate(rng): GenQuestion | null {
    const value = rng.int(100, 999);
    const answer = digitSum(value);
    return {
      stemLatex: `What is the sum of the digits of $${value}$?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Add the digits: $${String(value).split('').join(' + ')} = ${answer}$.`,
      difficulty: 1,
      subtopic: 'Digit sums',
      wrongs: wrongNumeric(answer, [value % 10, answer + 9]),
    };
  },
};

const ntDivisibilityDigit: Family = {
  id: 'nt-missing-digit',
  topic: 'number-theory',
  bands: ['g3-4', 'g5-6', 'g7-8'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const divisor = rng.pick([3, 4, 9]);
    const thousands = rng.int(1, 9);
    const hundreds = rng.int(0, 9);
    const tens = rng.int(0, 9);
    const ones = rng.int(0, 9);
    const pattern = rng.pick(['middle', 'last']) as 'middle' | 'last';
    const build = (d: number) =>
      pattern === 'middle'
        ? thousands * 1000 + hundreds * 100 + d * 10 + ones
        : thousands * 1000 + hundreds * 100 + tens * 10 + d;
    const candidates: number[] = [];
    for (let d = 0; d <= 9; d += 1) if (build(d) % divisor === 0) candidates.push(d);
    if (candidates.length === 0) return null;
    const answer = Math.min(...candidates);
    const shown = pattern === 'middle'
      ? `${thousands}${hundreds}\\square${ones}`
      : `${thousands}${hundreds}${tens}\\square`;
    const rule =
      divisor === 4
        ? 'A number is divisible by 4 exactly when its last two digits form a multiple of 4.'
        : `A number is divisible by ${divisor} exactly when the sum of its digits is divisible by ${divisor}.`;
    return {
      stemLatex: `What is the smallest digit that can replace $\\square$ so that $${shown}$ is divisible by $${divisor}$?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `${rule} Testing digits in order, the smallest replacement that works is $${answer}$, giving $${build(answer)}$.`,
      difficulty: 2,
      subtopic: 'Divisibility rules',
      trick: `For ${divisor === 4 ? '4, look only at the final two digits' : `${divisor}, use the digit-sum test`} instead of dividing the whole number.`,
      wrongs: wrongNumeric(answer, candidates.filter((d) => d !== answer).slice(0, 3)),
    };
  },
};

const ntGcd: Family = {
  id: 'nt-gcd',
  topic: 'number-theory',
  bands: ['g3-4', 'g5-6', 'g7-8', 'g9-12'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const common = rng.pick([2, 3, 4, 5, 6, 7, 8, 9, 12]);
    const a = common * rng.int(2, 9);
    const b = common * rng.int(2, 9);
    const answer = gcd(a, b);
    return {
      stemLatex: `What is the greatest common divisor of $${a}$ and $${b}$?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Factor both numbers and take the shared factors: $${a} = ${[...factorize(a)].map(([p, e]) => `${p}^{${e}}`).join(' \\cdot ')}$ and $${b} = ${[...factorize(b)].map(([p, e]) => `${p}^{${e}}`).join(' \\cdot ')}$. Their greatest common divisor is $${answer}$.`,
      difficulty: 2,
      subtopic: 'Greatest common divisor',
      trick: 'Euclid’s algorithm is faster for large numbers: replace the larger number by its remainder when divided by the smaller.',
      wrongs: wrongNumeric(answer, [1, a + b, lcm(a, b)]),
    };
  },
};

const ntLcm: Family = {
  id: 'nt-lcm',
  topic: 'number-theory',
  bands: ['g5-6', 'g7-8', 'g9-12'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const a = rng.int(4, 18);
    const b = rng.int(4, 18);
    if (a === b) return null;
    const answer = lcm(a, b);
    return {
      stemLatex: `What is the least common multiple of $${a}$ and $${b}$?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `List multiples of the larger number, $${Math.max(a, b)}$, and stop at the first one divisible by $${Math.min(a, b)}$. That value is $${answer}$. Equivalently, $\\operatorname{lcm}(${a},${b}) = \\frac{${a}\\cdot ${b}}{\\gcd(${a},${b})} = ${answer}$.`,
      difficulty: 2,
      subtopic: 'Least common multiple',
      trick: 'For two numbers, $\\gcd(a,b)\\cdot\\operatorname{lcm}(a,b)=ab$.',
      wrongs: wrongNumeric(answer, [a * b, gcd(a, b), answer / 2]),
    };
  },
};

const ntDivisorCount: Family = {
  id: 'nt-divisor-count',
  topic: 'number-theory',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 4],
  generate(rng): GenQuestion | null {
    const primes = primesUpTo(13);
    const p = rng.pick(primes);
    const q = rng.pick(primes.filter((prime) => prime !== p));
    const a = rng.int(2, 4);
    const b = rng.int(1, 3);
    const n = p ** a * q ** b;
    const answer = (a + 1) * (b + 1);
    return {
      stemLatex: `How many positive divisors does $${n}$ have?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Factor: $${n} = ${p}^{${a}}\\cdot ${q}^{${b}}$. A divisor is formed by choosing an exponent for each prime. There are $${a}+1=${a + 1}$ choices for $${p}$ and $${b}+1=${b + 1}$ choices for $${q}$, so the number of divisors is $${a + 1}\\cdot ${b + 1} = ${answer}$.`,
      difficulty: 4,
      subtopic: 'Divisor counting',
      trick: 'If $n=p^a q^b$, the divisor count is $(a+1)(b+1)$.',
      wrongs: wrongNumeric(answer, [a + b, a * b, answer + 2]),
    };
  },
};

const ntRemainder: Family = {
  id: 'nt-remainder',
  topic: 'number-theory',
  bands: ['g3-4', 'g5-6', 'g7-8'],
  difficulty: [2, 2],
  generate(rng): GenQuestion | null {
    const divisor = rng.int(3, 9);
    const quotient = rng.int(4, 15);
    const remainder = rng.int(1, divisor - 1);
    const dividend = divisor * quotient + remainder;
    return {
      stemLatex: `When $${dividend}$ is divided by $${divisor}$, what is the remainder?`,
      answerType: 'integer',
      answer: String(remainder),
      solutionLatex: `$${divisor}\\times ${quotient} = ${divisor * quotient}$, and $${dividend} - ${divisor * quotient} = ${remainder}$. So the quotient is $${quotient}$ with remainder $${remainder}$.`,
      difficulty: 2,
      subtopic: 'Division with remainders',
      wrongs: wrongNumeric(remainder, [quotient, divisor, dividend % (divisor + 1)]),
    };
  },
};

const ntModProduct: Family = {
  id: 'nt-mod-product',
  topic: 'number-theory',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 4],
  generate(rng): GenQuestion | null {
    const a = rng.int(11, 48);
    const b = rng.int(11, 48);
    const m = rng.pick([5, 7, 9, 11, 13]);
    const product = (a * b) % m;
    return {
      stemLatex: `What is the remainder when $${a}\\cdot ${b}$ is divided by $${m}$?`,
      answerType: 'integer',
      answer: String(product),
      solutionLatex: `Reduce each factor first: $${a}\\equiv ${a % m} \\pmod{${m}}$ and $${b}\\equiv ${b % m} \\pmod{${m}}$. Then $${a}\\cdot ${b} \\equiv ${a % m}\\cdot ${b % m} = ${(a % m) * (b % m)} \\equiv ${product} \\pmod{${m}}$.`,
      difficulty: 3,
      subtopic: 'Modular arithmetic',
      trick: 'Reduce before you multiply; congruence is preserved by products.',
      wrongs: wrongNumeric(product, [(a + b) % m, product + m, m - product]),
    };
  },
};

const ntUnitsDigit: Family = {
  id: 'nt-units-digit',
  topic: 'number-theory',
  bands: ['g5-6', 'g7-8', 'g9-12'],
  difficulty: [3, 3],
  generate(rng): GenQuestion | null {
    const base = rng.pick([2, 3, 4, 7, 8, 9, 12, 13]);
    const exp = rng.int(7, 23);
    const answer = modPow(base, exp, 10);
    return {
      stemLatex: `What is the units digit of $${base}^{${exp}}$?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `The units digits of powers of $${base}$ repeat in a cycle. Since $${exp} \\bmod 4 = ${exp % 4}$, the relevant position in the cycle gives units digit $${answer}$.`,
      difficulty: 3,
      subtopic: 'Units digits',
      trick: 'Only the units digit of the base matters, and power cycles have length at most 4.',
      wrongs: wrongNumeric(answer, [exp % 10, base % 10, (base + exp) % 10]),
    };
  },
};

const ntTrailingZeros: Family = {
  id: 'nt-trailing-zeros',
  topic: 'number-theory',
  bands: ['g9-12'],
  difficulty: [4, 5],
  generate(rng): GenQuestion | null {
    const n = rng.pick([25, 30, 40, 50, 75, 100, 120]);
    const count = Math.floor(n / 5) + Math.floor(n / 25) + Math.floor(n / 125);
    return {
      stemLatex: `How many zeros are at the end of $${n}!$?`,
      answerType: 'integer',
      answer: String(count),
      solutionLatex: `A trailing zero comes from a factor of $10=2\\cdot 5$. There are many more factors of 2 than 5, so count factors of 5: $\\left\\lfloor ${n}/5\\right\\rfloor + \\left\\lfloor ${n}/25\\right\\rfloor + \\left\\lfloor ${n}/125\\right\\rfloor = ${Math.floor(n / 5)} + ${Math.floor(n / 25)} + ${Math.floor(n / 125)} = ${count}$.`,
      difficulty: 4,
      subtopic: 'Trailing zeros',
      trick: 'Count factors of 5, including the extra 5 hidden in 25, 125, and so on.',
      wrongs: wrongNumeric(count, [Math.floor(n / 5), Math.floor(n / 10), count + 1]),
    };
  },
};

const ntConsecutive: Family = {
  id: 'nt-consecutive',
  topic: 'number-theory',
  bands: ['g3-4', 'g5-6', 'g7-8'],
  difficulty: [1, 2],
  generate(rng): GenQuestion | null {
    const middle = rng.int(4, 30);
    const sum = middle * 3;
    const askLargest = rng.bool();
    const answer = askLargest ? middle + 1 : middle - 1;
    return {
      stemLatex: `Three consecutive integers have a sum of $${sum}$. What is the ${askLargest ? 'largest' : 'smallest'} of the three integers?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `The middle integer is the average: $${sum}\\div 3 = ${middle}$. The three integers are $${middle - 1}, ${middle}, ${middle + 1}$, so the ${askLargest ? 'largest' : 'smallest'} is $${answer}$.`,
      difficulty: 2,
      subtopic: 'Consecutive integers',
      trick: 'For three consecutive integers, the average is the middle one.',
      wrongs: wrongNumeric(answer, [middle, askLargest ? middle - 1 : middle + 1, sum / 3]),
    };
  },
};

const ntBaseTwo: Family = {
  id: 'nt-binary',
  topic: 'number-theory',
  bands: ['g5-6', 'g7-8'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const value = rng.int(5, 63);
    const binary = value.toString(2);
    return {
      stemLatex: `What is the value of the binary number $${binary}_2$?`,
      answerType: 'integer',
      answer: String(value),
      solutionLatex: `Expand the binary digits by place value: $${binary.split('').map((bit, index) => `${bit}\\cdot 2^{${binary.length - 1 - index}}`).join(' + ')} = ${value}$.`,
      difficulty: 3,
      subtopic: 'Binary numbers',
      wrongs: wrongNumeric(value, [binary.length, value + 1, value * 2]),
    };
  },
};

const ntPerfectSquares: Family = {
  id: 'nt-squares-between',
  topic: 'number-theory',
  bands: ['g5-6', 'g7-8'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const low = rng.int(3, 26);
    const high = low + rng.int(50, 220);
    let count = 0;
    for (let value = low; value <= high; value += 1) if (isPerfectSquare(value)) count += 1;
    return {
      stemLatex: `How many perfect squares are there from $${low}$ to $${high}$, inclusive?`,
      answerType: 'integer',
      answer: String(count),
      solutionLatex: `The smallest square at least $${low}$ is $${Math.ceil(Math.sqrt(low))}^2 = ${Math.ceil(Math.sqrt(low)) ** 2}$, and the largest at most $${high}$ is $${Math.floor(Math.sqrt(high))}^2 = ${Math.floor(Math.sqrt(high)) ** 2}$. The square roots run from $${Math.ceil(Math.sqrt(low))}$ to $${Math.floor(Math.sqrt(high))}$, giving $${count}$ squares.`,
      difficulty: 3,
      subtopic: 'Perfect squares',
      trick: 'Count square roots, not squares: the perfect squares between $a$ and $b$ correspond to integers between $\\sqrt a$ and $\\sqrt b$.',
      wrongs: wrongNumeric(count, [count + 1, count - 1, Math.floor(high / 10)]),
    };
  },
};

const ntGcdLcmRelation: Family = {
  id: 'nt-gcd-lcm-relation',
  topic: 'number-theory',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 4],
  generate(rng): GenQuestion | null {
    const g = rng.pick([3, 4, 5, 6, 8]);
    const a = g * rng.int(2, 7);
    const b = g * rng.int(2, 7);
    if (gcd(a, b) !== g) return null;
    const product = a * b;
    const L = lcm(a, b);
    return {
      stemLatex: `Two positive integers have greatest common divisor $${g}$ and least common multiple $${L}$. If one of the integers is $${a}$, what is the other?`,
      answerType: 'integer',
      answer: String(b),
      solutionLatex: `Use $\\gcd(a,b)\\cdot\\operatorname{lcm}(a,b)=ab$. Thus the missing integer is $\\frac{${g}\\cdot ${L}}{${a}} = ${b}$.`,
      difficulty: 3,
      subtopic: 'GCD and LCM',
      trick: 'The product of two numbers equals the product of their gcd and lcm.',
      wrongs: wrongNumeric(b, [L / g, product / L, b + g]),
    };
  },
};

const ntPrimeCount: Family = {
  id: 'nt-prime-count',
  topic: 'number-theory',
  bands: ['g7-8'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const low = rng.int(10, 30);
    const high = low + rng.int(20, 45);
    const count = primesUpTo(high).filter((p) => p >= low).length;
    return {
      stemLatex: `How many prime numbers are there from $${low}$ to $${high}$, inclusive?`,
      answerType: 'integer',
      answer: String(count),
      solutionLatex: `Check each number and cross out composites using divisibility by $2,3,5,7$. The primes in the interval are $${primesUpTo(high).filter((p) => p >= low).join(', ')}$, for a total of $${count}$.`,
      difficulty: 3,
      subtopic: 'Prime numbers',
      trick: 'To test primality up to $n$, you only need to check prime divisors at most $\\sqrt n$.',
      wrongs: wrongNumeric(count, [count + 1, count - 1, high - low]),
    };
  },
};

const ntModInverse: Family = {
  id: 'nt-mod-inverse',
  topic: 'number-theory',
  bands: ['g9-12'],
  difficulty: [4, 5],
  generate(rng): GenQuestion | null {
    const m = rng.pick([7, 11, 13, 17]);
    const a = rng.int(2, m - 1);
    if (gcd(a, m) !== 1) return null;
    let inverse = 0;
    for (let x = 1; x < m; x += 1) {
      if ((a * x) % m === 1) {
        inverse = x;
        break;
      }
    }
    return {
      stemLatex: `Find the integer $x$ with $0 < x < ${m}$ such that $${a}x \\equiv 1 \\pmod{${m}}$.`,
      answerType: 'integer',
      answer: String(inverse),
      solutionLatex: `Test residues, or use the extended Euclidean algorithm. Since $${a}\\cdot ${inverse} = ${a * inverse} = ${Math.floor((a * inverse) / m)}\\cdot ${m} + 1$, the inverse is $x=${inverse}$.`,
      difficulty: 4,
      subtopic: 'Modular inverses',
      trick: 'A modular inverse exists exactly when the two numbers are coprime.',
      wrongs: wrongNumeric(inverse, [m - inverse, (a + 1) % m, m - 1]),
    };
  },
};

const ntDigitReversal: Family = {
  id: 'nt-digit-reversal',
  topic: 'number-theory',
  bands: ['g5-6', 'g7-8'],
  difficulty: [3, 3],
  generate(rng): GenQuestion | null {
    const tens = rng.int(2, 8);
    const ones = rng.int(1, tens - 1);
    const value = 10 * tens + ones;
    const reversed = 10 * ones + tens;
    const difference = value - reversed;
    return {
      stemLatex: `A two-digit number has tens digit $${tens}$ and units digit $${ones}$. What is the positive difference between the number and the number formed by reversing its digits?`,
      answerType: 'integer',
      answer: String(difference),
      solutionLatex: `The number is $${value}$ and its reversal is $${reversed}$. Their difference is $${value} - ${reversed} = ${difference}$, which also equals $9(${tens} - ${ones}) = 9\\cdot ${tens - ones}$.`,
      difficulty: 3,
      subtopic: 'Digit reversal',
      trick: 'Reversing the digits of a two-digit number changes it by $9$ times the difference of the digits.',
      wrongs: wrongNumeric(difference, [value + reversed, tens - ones, 9 * (tens + ones)]),
    };
  },
};

const ntLastDigitSum: Family = {
  id: 'nt-last-digit-sum',
  topic: 'number-theory',
  bands: ['g5-6', 'g7-8', 'g9-12'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const base = rng.pick([2, 3, 7, 8, 9]);
    const e1 = rng.int(5, 15);
    const e2 = rng.int(5, 15);
    const answer = (modPow(base, e1, 10) + modPow(base, e2, 10)) % 10;
    return {
      stemLatex: `What is the units digit of $${base}^{${e1}} + ${base}^{${e2}}$?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Find each units digit using the cycle of powers of $${base}$: $${base}^{${e1}}$ ends in $${modPow(base, e1, 10)}$ and $${base}^{${e2}}$ ends in $${modPow(base, e2, 10)}$. Their sum ends in $(${modPow(base, e1, 10)} + ${modPow(base, e2, 10)}) \\bmod 10 = ${answer}$.`,
      difficulty: 3,
      subtopic: 'Units digits',
      trick: 'Add the units digits first, then reduce modulo 10.',
      wrongs: wrongNumeric(answer, [e1 + e2, (e1 * e2) % 10, (base + e1) % 10]),
    };
  },
};

const ntRemainderFactorial: Family = {
  id: 'nt-factorial-remainder',
  topic: 'number-theory',
  bands: ['g9-12'],
  difficulty: [4, 5],
  generate(rng): GenQuestion | null {
    const n = rng.int(6, 12);
    const m = rng.pick([7, 11, 13]);
    if (n >= m) return null;
    let value = 1;
    for (let i = 2; i <= n; i += 1) value = (value * i) % m;
    return {
      stemLatex: `What is the remainder when $${n}!$ is divided by $${m}$?`,
      answerType: 'integer',
      answer: String(value),
      solutionLatex: `Compute the product modulo $${m}$ at each step: $${Array.from({ length: n }, (_, i) => i + 1).join('\\cdot ')} \\bmod ${m} = ${value}$.`,
      difficulty: 4,
      subtopic: 'Factorials and remainders',
      trick: 'Reduce modulo $m$ after every multiplication; the running value never needs to exceed $m^2$.',
      wrongs: wrongNumeric(value, [n % m, m - value, (value + 1) % m]),
    };
  },
};

export const numberTheoryFamilies: Family[] = [
  ntAddition,
  ntSubtraction,
  ntSkipCount,
  ntPlaceValue,
  ntEvenOdd,
  ntLargest,
  ntDigitSum,
  ntDivisibilityDigit,
  ntGcd,
  ntLcm,
  ntDivisorCount,
  ntRemainder,
  ntModProduct,
  ntUnitsDigit,
  ntTrailingZeros,
  ntConsecutive,
  ntBaseTwo,
  ntPerfectSquares,
  ntGcdLcmRelation,
  ntPrimeCount,
  ntModInverse,
  ntDigitReversal,
  ntLastDigitSum,
  ntRemainderFactorial,
];
