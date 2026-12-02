import type { TheoryModule } from '../../src/types/exam';

const t = String.raw;

export const g56Theory: TheoryModule[] = [
  {
    id: 'g5-6-number-theory',
    gradeBand: 'g5-6',
    topic: 'number-theory',
    title: 'Primes, GCD/LCM & Remainders',
    tagline: 'Break numbers into primes and read the structure.',
    readingMinutes: 8,
    overview:
      'Prime factorization exposes every multiplicative relationship in a number. From it you can read off greatest common divisors, least common multiples, divisibility, and the repeating behaviour of powers.',
    sections: [
      {
        heading: 'Prime factorization',
        body: [
          t`Every integer greater than 1 factors uniquely into primes. For example, $360=2^3\cdot3^2\cdot5$.`,
          'Build the factorization with a factor tree, then collect repeated primes into exponents. The exponents are the key to divisor counts and gcd/lcm computations.',
        ],
      },
      {
        heading: 'GCD and LCM',
        body: [
          'The greatest common divisor uses the smaller exponent of each shared prime; the least common multiple uses the larger exponent of every prime that appears.',
          t`For $2^3\cdot3^2$ and $2^2\cdot3^3\cdot5$, the gcd is $2^2\cdot3^2=36$ and the lcm is $2^3\cdot3^3\cdot5=1080$.`,
        ],
      },
      {
        heading: 'Remainders and units digits',
        body: [
          'The division algorithm says $a=bq+r$ with $0\\le r<b$. Remainders are conserved by addition and multiplication: reduce each number first, then compute.',
          'Units digits of powers repeat in short cycles. Powers of 2 end in 2, 4, 8, 6 and then repeat; powers of 3 end in 3, 9, 7, 1.',
        ],
      },
    ],
    formulas: [
      { label: 'Prime factorization', latex: t`n=p_1^{a_1}p_2^{a_2}\cdots p_k^{a_k}` },
      { label: 'GCD from exponents', latex: t`\gcd=\prod p_i^{\min(a_i,b_i)}` },
      { label: 'LCM from exponents', latex: t`\operatorname{lcm}=\prod p_i^{\max(a_i,b_i)}` },
      { label: 'GCD–LCM identity', latex: t`\gcd(a,b)\cdot\operatorname{lcm}(a,b)=ab` },
      { label: 'Division algorithm', latex: t`a=bq+r,\quad 0\le r<b` },
      { label: 'Power cycle', latex: t`a^{k+4}\equiv a^k \pmod{10}\ \text{(for }a\text{ coprime to 10)}` },
    ],
    examples: [
      {
        promptLatex: t`Find $\gcd(48,60)$ and $\operatorname{lcm}(48,60)$.`,
        hints: ['Factor both numbers.', t`$48=2^4\cdot3$ and $60=2^2\cdot3\cdot5$.`],
        solutionLatex: t`The gcd uses the smaller exponents: $2^2\cdot3=12$. The lcm uses the larger exponents: $2^4\cdot3\cdot5=240$. Check: $12\cdot240=2880=48\cdot60$.`,
        trick: 'The gcd–lcm identity gives a free check.',
      },
      {
        promptLatex: t`What is the units digit of $7^{25}$?`,
        hints: ['List the units digits of $7^1,7^2,7^3,7^4$.', 'The cycle is 7, 9, 3, 1 and repeats every 4 powers.'],
        solutionLatex: t`Since $25\equiv1\pmod4$, $7^{25}$ has the same units digit as $7^1$, namely $7$.`,
      },
      {
        promptLatex: t`When $N$ is divided by $7$, the quotient is $12$ and the remainder is $5$. What is $N$?`,
        hints: ['Use $N=7q+r$.', t`$N=7\cdot12+5$.`],
        solutionLatex: t`$N=7\cdot12+5=84+5=89$. Check: $89=7\cdot12+5$ with remainder $5<7$.`,
      },
    ],
    pitfalls: [
      'The remainder must be smaller than the divisor; a remainder of 7 when dividing by 7 is really another whole group.',
      'GCD takes the smaller exponent, LCM takes the larger — mixing them up is a common slip.',
      'The units-digit cycle length depends on the base; do not assume it is always 4 without checking.',
    ],
  },
  {
    id: 'g5-6-combinatorics',
    gradeBand: 'g5-6',
    topic: 'combinatorics',
    title: 'Counting, Venn Diagrams & Probability',
    tagline: 'Count the whole, then count the overlap.',
    readingMinutes: 8,
    overview:
      'The multiplication principle handles independent choices; permutations handle order; combinations ignore it. Venn diagrams organize overlapping groups, and probability turns counts into fractions.',
    sections: [
      {
        heading: 'Permutations and combinations',
        body: [
          t`Arranging $5$ distinct books in a row gives $5!=120$ orders. Choosing $2$ of $6$ students for a committee gives $\binom{6}{2}=15$, because order does not matter.`,
          'If a problem says “arrange,” “order,” or “first/second,” think permutations. If it says “choose,” “select,” or “committee,” think combinations.',
        ],
      },
      {
        heading: 'Two-set Venn diagrams',
        body: [
          t`For two sets, $|A\cup B|=|A|+|B|-|A\cap B|$. Adding $|A|$ and $|B|$ counts the overlap twice, so subtract it once.`,
          'A Venn diagram labels four regions: only A, only B, both, and neither. Translate every sentence into one of these regions before computing.',
        ],
      },
      {
        heading: 'Probability',
        body: [
          'For equally likely outcomes, probability is favorable over total. The probability of the complement is 1 minus the probability of the event.',
          'When drawing without replacement, the denominator shrinks after each draw. When drawing with replacement, it stays the same.',
        ],
      },
    ],
    formulas: [
      { label: 'Permutations of n objects', latex: t`n!` },
      { label: 'Combinations', latex: t`\binom{n}{k}=\frac{n!}{k!(n-k)!}` },
      { label: 'Two-set union', latex: t`|A\cup B|=|A|+|B|-|A\cap B|` },
      { label: 'Probability', latex: t`P(E)=\frac{|E|}{|S|}` },
      { label: 'Complement', latex: t`P(E^c)=1-P(E)` },
      { label: 'Handshakes', latex: t`\binom{n}{2}=\frac{n(n-1)}{2}` },
    ],
    examples: [
      {
        promptLatex: t`In how many ways can $4$ different books be arranged on a shelf?`,
        hints: ['How many choices for the first position?', 'Then 3, then 2, then 1 choices remain.'],
        solutionLatex: t`$4!=4\cdot3\cdot2\cdot1=24$ arrangements.`,
      },
      {
        promptLatex: t`A club has $8$ members. How many different $3$-person committees can be formed?`,
        hints: ['Does the order of the three people matter?', 'Use a combination, not a permutation.'],
        solutionLatex: t`$\binom{8}{3}=\frac{8\cdot7\cdot6}{3\cdot2\cdot1}=56$ committees.`,
        trick: 'Divide the ordered count by $3!$ because the three chosen people can be ordered in 6 ways.',
      },
      {
        promptLatex: t`In a class, $18$ students play chess, $12$ play Go, and $5$ play both. How many students play at least one of the two games?`,
        hints: ['Add the two club sizes.', 'The five students in both were counted twice.'],
        solutionLatex: t`$18+12-5=25$ students play at least one game.`,
      },
    ],
    pitfalls: [
      'Do not use $n!$ when selecting a subset; divide out the orderings of the chosen group.',
      'In a union count, subtract the intersection once — not twice.',
      '“At least one” is often easier as the complement of “none.”',
    ],
  },
  {
    id: 'g5-6-geometry',
    gradeBand: 'g5-6',
    topic: 'geometry',
    title: 'Triangles, Circles & Solids',
    tagline: 'Angle sums, area formulas, and a first look at π.',
    readingMinutes: 8,
    overview:
      'Geometry in the middle grades connects angle reasoning to area and volume. The triangle angle sum unlocks angle chasing; circle formulas introduce π as a ratio; nets turn flat patterns into solids.',
    sections: [
      {
        heading: 'Triangles and angles',
        body: [
          'The three interior angles of a triangle sum to $180^\\circ$. In an isosceles triangle, the two base angles are equal. In an equilateral triangle, all three angles are $60^\\circ$.',
          'An exterior angle of a triangle equals the sum of the two remote interior angles. This is a fast way to avoid subtracting from 180 twice.',
        ],
      },
      {
        heading: 'Area',
        body: [
          'A triangle’s area is half its base times its height: $A=\\frac12bh$. A parallelogram’s area is base times height. A trapezoid averages its parallel bases and multiplies by the height.',
          'For composite figures, split into rectangles and triangles, or subtract a missing piece from a larger rectangle. Never count an overlap twice.',
        ],
      },
      {
        heading: 'Circles and solids',
        body: [
          'A circle’s circumference is $2\\pi r$ and its area is $\\pi r^2$. Leave answers in terms of π unless a decimal approximation is requested.',
          'Volume counts cubic units. A rectangular prism has volume $\\ell wh$; a cube has volume $s^3$; a cylinder has volume $\\pi r^2h$. A net’s total area is the solid’s surface area.',
        ],
      },
    ],
    formulas: [
      { label: 'Triangle angle sum', latex: t`A+B+C=180^\circ` },
      { label: 'Triangle area', latex: t`A=\frac12bh` },
      { label: 'Parallelogram area', latex: t`A=bh` },
      { label: 'Trapezoid area', latex: t`A=\frac{b_1+b_2}{2}h` },
      { label: 'Circle circumference and area', latex: t`C=2\pi r,\quad A=\pi r^2` },
      { label: 'Prism volume', latex: t`V=\ell wh` },
    ],
    examples: [
      {
        promptLatex: t`Two angles of a triangle measure $72^\circ$ and $58^\circ$. What is the third angle?`,
        hints: ['What is the sum of all three angles?', 'Subtract the two known angles from 180.'],
        solutionLatex: t`$180-72-58=50^\circ$.`,
      },
      {
        promptLatex: t`A triangle has base $14$ cm and height $9$ cm. What is its area?`,
        hints: ['Use half the base times the height.', t`$\frac12\cdot14\cdot9$.`],
        solutionLatex: t`$A=\frac12(14)(9)=63$ cm².`,
        trick: 'A triangle is half of a rectangle with the same base and height.',
      },
      {
        promptLatex: t`A circle has radius $6$ cm. What is its circumference, in terms of $\pi$?`,
        hints: ['Circumference is $2\pi r$.', t`Multiply $2\cdot6$.`],
        solutionLatex: t`$C=2\pi(6)=12\pi$ cm.`,
      },
    ],
    pitfalls: [
      'The slant height of a parallelogram is not its height; use the perpendicular distance between bases.',
      'Circumference uses $2r$ while area uses $r^2$; they are not interchangeable.',
      'When subtracting a cut-out region, subtract its area, not its side length.',
    ],
  },
  {
    id: 'g5-6-algebra',
    gradeBand: 'g5-6',
    topic: 'algebra',
    title: 'Fractions, Ratios & Linear Equations',
    tagline: 'Turn words into one unknown, then undo it.',
    readingMinutes: 8,
    overview:
      'This band moves from arithmetic to structure: fraction operations, percent as a rate, ratio as equal shares, and linear equations as balanced statements.',
    sections: [
      {
        heading: 'Fraction arithmetic',
        body: [
          'To add fractions, use a common denominator. To multiply, multiply numerators and denominators; to divide by a fraction, multiply by its reciprocal.',
          'Simplify before multiplying when possible; this keeps numbers small and reduces arithmetic errors.',
        ],
      },
      {
        heading: 'Percent, ratio, and rate',
        body: [
          'Percent means “per 100.” Twenty percent of 80 is $0.20\\cdot80=16$. A ratio $a:b$ divides a total into $a+b$ equal parts.',
          'Rates compare different units. A speed of 60 km/h means 60 kilometres per hour; distance equals rate times time.',
        ],
      },
      {
        heading: 'Linear equations',
        body: [
          'Undo operations in reverse order. For $3x+7=22$, subtract 7 to get $3x=15$, then divide by 3 to get $x=5$.',
          'Check by substitution. If both sides agree, the solution is correct; if not, find the step where the balance broke.',
        ],
      },
    ],
    formulas: [
      { label: 'Adding fractions', latex: t`\frac{a}{b}+\frac{c}{d}=\frac{ad+bc}{bd}` },
      { label: 'Dividing fractions', latex: t`\frac{a}{b}\div\frac{c}{d}=\frac{a}{b}\cdot\frac{d}{c}` },
      { label: 'Percent of a number', latex: t`p\%\text{ of }N=\frac{p}{100}N` },
      { label: 'Ratio sharing', latex: t`a:b \Rightarrow \text{parts }a+b` },
      { label: 'Distance', latex: t`d=rt` },
      { label: 'Two-step equation', latex: t`ax+b=c \Rightarrow x=\frac{c-b}{a}` },
    ],
    examples: [
      {
        promptLatex: t`Solve $5x-8=27$.`,
        hints: ['Add 8 to both sides first.', 'Then divide by 5.'],
        solutionLatex: t`$5x=35$, so $x=7$. Check: $5\cdot7-8=27$.`,
      },
      {
        promptLatex: t`What is $35\%$ of $240$?`,
        hints: ['Write the percent as a decimal.', t`$0.35\cdot240$.`],
        solutionLatex: t`$35\%=\frac{35}{100}=0.35$, and $0.35\cdot240=84$.`,
      },
      {
        promptLatex: t`A $90$ cm ribbon is divided in the ratio $2:3$. How long is the longer piece?`,
        hints: ['How many equal parts are in the ratio?', 'Divide the total by 5, then multiply by 3.'],
        solutionLatex: t`The ratio has $2+3=5$ equal parts, each $90\div5=18$ cm. The longer piece is $3\cdot18=54$ cm.`,
        trick: 'Add the ratio parts to find the size of one part.',
      },
    ],
    pitfalls: [
      'Do not add denominators when adding fractions; only numerators combine over a common denominator.',
      'A 20% increase followed by a 20% decrease does not return to the original price.',
      'When solving an equation, apply each inverse operation to the entire side, not just one term.',
    ],
  },
  {
    id: 'g5-6-logic',
    gradeBand: 'g5-6',
    topic: 'logic',
    title: 'Invariants, Pigeonholes & Deduction',
    tagline: 'Track what cannot change.',
    readingMinutes: 8,
    overview:
      'Hard-looking problems often collapse once you track parity or another invariant, or count objects against containers. These strategies turn guessing into proof.',
    sections: [
      {
        heading: 'Invariants and parity',
        body: [
          'An invariant is a quantity that does not change under the allowed moves. If the starting position and the goal disagree on an invariant, the goal is impossible.',
          'Parity is the most common invariant. A knight always changes square colour; a move that flips two coins preserves the parity of the number of heads.',
        ],
      },
      {
        heading: 'The pigeonhole principle',
        body: [
          'If more than $n$ objects are placed into $n$ boxes, some box contains at least two objects. With 13 people and 12 birth months, two share a birth month.',
          'The principle proves existence; it does not identify which box is crowded. Look for the “boxes” hidden in the problem statement.',
        ],
      },
      {
        heading: 'Truth-tellers and deduction',
        body: [
          'Assume a statement is true and follow the consequences. If a contradiction appears, that assumption was false. Test the remaining possibility.',
          'A person who says “I am a liar” cannot be a truth-teller, because that would make the statement true and the speaker a liar. Such self-reference often resolves quickly.',
        ],
      },
    ],
    formulas: [
      { label: 'Pigeonhole principle', latex: t`n+1\text{ objects in }n\text{ boxes}\Rightarrow\text{a collision}` },
      { label: 'Parity of a sum', latex: t`\text{odd}+\text{odd}=\text{even}` },
      { label: 'Knight colour change', latex: t`\text{every knight move flips square colour}` },
      { label: 'Self-reference test', latex: t`\text{“I am a liar” cannot be true}` },
    ],
    examples: [
      {
        promptLatex: t`A drawer has socks in $4$ colours. In the dark, how many socks guarantee a matching pair?`,
        hints: ['What is the worst case without a pair?', 'Take one sock of each colour first.'],
        solutionLatex: t`You could draw one sock of each of the $4$ colours without a pair. The fifth sock must match one of them, so $5$ socks guarantee a pair.`,
      },
      {
        promptLatex: t`A number is doubled, then $7$ is added. The result is $31$. What was the number?`,
        hints: ['Undo the addition first.', t`$31-7=24$, then halve.`],
        solutionLatex: t`$31-7=24$ and $24\div2=12$. Check: $2\cdot12+7=31$.`,
      },
      {
        promptLatex: t`A says: “Both B and I are liars.” Who is the truth-teller?`,
        hints: ['Can A be truthful?', 'If A is a liar, is the statement true or false?'],
        solutionLatex: t`If A were truthful, A would be a liar, impossible. So A is a liar. A’s statement is false, so B is not a liar; B is the truth-teller.`,
        trick: 'A statement that would make the speaker a liar cannot be true.',
      },
    ],
    pitfalls: [
      'An invariant proves impossibility only when it differs between start and finish; a matching invariant does not prove possibility.',
      'Pigeonhole gives existence, not a construction or a count.',
      'Do not assume a person is truthful just because their statement is convenient; test both possibilities.',
    ],
  },
];
