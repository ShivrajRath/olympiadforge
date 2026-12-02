import type { TheoryModule } from '../../src/types/exam';

const t = String.raw;

export const g78Theory: TheoryModule[] = [
  {
    id: 'g7-8-number-theory',
    gradeBand: 'g7-8',
    topic: 'number-theory',
    title: 'Modular Arithmetic & Number Structure',
    tagline: 'Remainders are a lens, not a leftover.',
    readingMinutes: 9,
    overview:
      'Modular arithmetic turns divisibility into algebra. Once you reduce numbers modulo m, powers cycle, equations become finite searches, and divisor questions become exponent questions.',
    sections: [
      {
        heading: 'Congruence',
        body: [
          t`Two integers are congruent modulo $m$ when they leave the same remainder: $a\equiv b\pmod m$ means $m\mid(a-b)$.`,
          'Congruence respects addition, subtraction, and multiplication. You may reduce at any stage, which keeps numbers small: $27\cdot35\equiv 2\cdot5=10\equiv3\pmod7$.',
        ],
      },
      {
        heading: 'Power cycles and units digits',
        body: [
          'Powers of a fixed base modulo m eventually repeat. For units digits, the modulus is 10 and the cycle length divides 4 for bases coprime to 10.',
          t`To find $3^{2026}\bmod10$, reduce the exponent modulo the cycle length $4$: $2026\equiv2\pmod4$, so the answer is the units digit of $3^2=9$.`,
        ],
      },
      {
        heading: 'Divisor functions',
        body: [
          t`If $n=p_1^{a_1}\cdots p_k^{a_k}$, each divisor chooses an exponent from $0$ to $a_i$ for each prime. The number of positive divisors is $(a_1+1)(a_2+1)\cdots(a_k+1)$.`,
          'The sum of divisors multiplies geometric series, one for each prime. A perfect square has an odd number of divisors because its square root pairs with itself.',
        ],
      },
    ],
    formulas: [
      { label: 'Congruence', latex: t`a\equiv b\pmod m \iff m\mid(a-b)` },
      { label: 'Power reduction (Euler)', latex: t`a^{k}\equiv a^{k\bmod \varphi(m)}\pmod m,\quad \gcd(a,m)=1` },
      { label: 'Divisor count', latex: t`d(n)=\prod (a_i+1)` },
      { label: 'Divisor sum', latex: t`\sigma(n)=\prod\frac{p_i^{a_i+1}-1}{p_i-1}` },
      { label: 'GCD–LCM', latex: t`\gcd(a,b)\operatorname{lcm}(a,b)=ab` },
      { label: 'Base two', latex: t`\overline{b_k\cdots b_0}_2=\sum b_i2^i` },
    ],
    examples: [
      {
        promptLatex: t`What is the remainder when $2^{100}$ is divided by $7$?`,
        hints: ['Compute the first few powers of 2 modulo 7.', 'The cycle is $2,4,1$ and repeats every 3.'],
        solutionLatex: t`$2^1\equiv2$, $2^2\equiv4$, $2^3\equiv1\pmod7$. Since $100\equiv1\pmod3$, $2^{100}\equiv2^1\equiv2\pmod7$.`,
      },
      {
        promptLatex: t`How many positive divisors does $360$ have?`,
        hints: ['Factor 360 completely.', t`$360=2^3\cdot3^2\cdot5$.`],
        solutionLatex: t`$360=2^3\cdot3^2\cdot5^1$, so the divisor count is $(3+1)(2+1)(1+1)=4\cdot3\cdot2=24$.`,
        trick: 'Add one to each exponent, then multiply.',
      },
      {
        promptLatex: t`Two numbers have gcd $6$ and lcm $180$. One number is $36$. What is the other?`,
        hints: ['Use the gcd–lcm identity.', 'The product of the numbers is $6\cdot180$.'],
        solutionLatex: t`The other number is $\frac{6\cdot180}{36}=30$. Check: $\gcd(36,30)=6$ and $\operatorname{lcm}(36,30)=180$.`,
      },
    ],
    pitfalls: [
      'You cannot divide both sides of a congruence by a number that is not coprime to the modulus.',
      'A power cycle may be shorter than 4; always compute the actual cycle for the base and modulus.',
      'The divisor-count formula counts positive divisors only; negative divisors are usually excluded.',
    ],
  },
  {
    id: 'g7-8-combinatorics',
    gradeBand: 'g7-8',
    topic: 'combinatorics',
    title: 'Permutations, Combinations & Inclusion–Exclusion',
    tagline: 'Choose, arrange, overcount, and correct.',
    readingMinutes: 9,
    overview:
      'Counting problems become manageable when you decide whether order matters, whether repetition is allowed, and which cases overlap. Inclusion–exclusion corrects the overcount.',
    sections: [
      {
        heading: 'Ordered versus unordered',
        body: [
          t`Ordered selections use falling products: $n(n-1)\cdots(n-k+1)=\frac{n!}{(n-k)!}$. Unordered selections use combinations: $\binom{n}{k}=\frac{n!}{k!(n-k)!}$.`,
          'When a problem has distinct roles, order matters. When the chosen group has no internal roles, order does not.',
        ],
      },
      {
        heading: 'Stars and bars',
        body: [
          t`The number of nonnegative integer solutions to $x_1+\cdots+x_k=n$ is $\binom{n+k-1}{k-1}$.`,
          'Picture n identical stars separated by k−1 bars. Every arrangement of stars and bars corresponds to exactly one solution. For positive solutions, give each variable one star first: $\\binom{n-1}{k-1}$.',
        ],
      },
      {
        heading: 'Inclusion–exclusion',
        body: [
          'For two sets, subtract the intersection once. For three sets, subtract each pairwise intersection and add back the triple intersection:',
          t`$|A\cup B\cup C|=|A|+|B|+|C|-|A\cap B|-|A\cap C|-|B\cap C|+|A\cap B\cap C|$.`,
          'This alternation continues for more sets: add single sets, subtract pairs, add triples, subtract quadruples.',
        ],
      },
    ],
    formulas: [
      { label: 'Permutations', latex: t`P(n,k)=\frac{n!}{(n-k)!}` },
      { label: 'Combinations', latex: t`\binom{n}{k}=\frac{n!}{k!(n-k)!}` },
      { label: 'Stars and bars', latex: t`x_1+\cdots+x_k=n\Rightarrow\binom{n+k-1}{k-1}` },
      { label: 'Two-set union', latex: t`|A\cup B|=|A|+|B|-|A\cap B|` },
      { label: 'Three-set union', latex: t`|A\cup B\cup C|=\sum|A|-\sum|A\cap B|+|A\cap B\cap C|` },
      { label: 'Probability', latex: t`P(E)=\frac{|E|}{|S|}` },
    ],
    examples: [
      {
        promptLatex: t`How many ways can a president and a vice-president be chosen from $9$ people?`,
        hints: ['The two roles are different.', 'There are 9 choices for president, then 8 for vice-president.'],
        solutionLatex: t`$9\cdot8=72$ ordered choices.`,
      },
      {
        promptLatex: t`How many nonnegative integer solutions does $x+y+z=6$ have?`,
        hints: ['Use stars and bars with 6 stars and 2 bars.', t`$\binom{6+3-1}{3-1}$.`],
        solutionLatex: t`$\binom{8}{2}=28$ solutions.`,
        trick: 'Bars separate the variables; count the positions of the bars.',
      },
      {
        promptLatex: t`How many integers from 1 to 100 are divisible by 2 or 3?`,
        hints: ['Count multiples of 2 and multiples of 3.', 'Subtract the multiples of 6, which were counted twice.'],
        solutionLatex: t`$\lfloor100/2\rfloor+\lfloor100/3\rfloor-\lfloor100/6\rfloor=50+33-16=67$.`,
      },
    ],
    pitfalls: [
      'Do not use a combination when the roles are distinct; a president–vice-president pair is ordered.',
      'Stars and bars counts nonnegative solutions; for positive solutions, distribute one unit to every variable first.',
      'In inclusion–exclusion, the triple intersection is added back, not subtracted again.',
    ],
  },
  {
    id: 'g7-8-geometry',
    gradeBand: 'g7-8',
    topic: 'geometry',
    title: 'Pythagoras, Similarity & Coordinates',
    tagline: 'Turn lengths into equations.',
    readingMinutes: 9,
    overview:
      'Right triangles connect algebra to geometry through the Pythagorean theorem. Similarity scales lengths without changing angles, and coordinates turn geometric relationships into arithmetic.',
    sections: [
      {
        heading: 'The Pythagorean theorem',
        body: [
          'In a right triangle with legs a and b and hypotenuse c, $a^2+b^2=c^2$. The hypotenuse is always the side opposite the right angle and is the longest side.',
          'Recognize common triples and their multiples: 3–4–5, 5–12–13, 8–15–17, 7–24–25. Recognizing one can save a square root.',
        ],
      },
      {
        heading: 'Similarity',
        body: [
          'Similar triangles have equal corresponding angles and proportional corresponding sides. If the linear scale factor is k, perimeters scale by k and areas scale by $k^2$.',
          'The AA criterion is usually enough: two equal angles force the third, so the triangles are similar.',
        ],
      },
      {
        heading: 'Coordinates',
        body: [
          'The distance between $(x_1,y_1)$ and $(x_2,y_2)$ is $\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$; the midpoint averages the coordinates.',
          'The slope of a line is rise over run. Parallel lines have equal slopes; perpendicular slopes multiply to $-1$.',
        ],
      },
    ],
    formulas: [
      { label: 'Pythagorean theorem', latex: t`a^2+b^2=c^2` },
      { label: 'Distance formula', latex: t`d=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}` },
      { label: 'Midpoint', latex: t`M=\left(\frac{x_1+x_2}{2},\frac{y_1+y_2}{2}\right)` },
      { label: 'Slope', latex: t`m=\frac{y_2-y_1}{x_2-x_1}` },
      { label: 'Similarity area ratio', latex: t`\frac{A_1}{A_2}=\left(\frac{s_1}{s_2}\right)^2` },
      { label: 'Polygon angle sum', latex: t`(n-2)180^\circ` },
    ],
    examples: [
      {
        promptLatex: t`A right triangle has legs $6$ and $8$. What is the hypotenuse?`,
        hints: ['Use $a^2+b^2=c^2$.', t`$36+64=c^2$.`],
        solutionLatex: t`$c^2=36+64=100$, so $c=10$. This is a scaled 3–4–5 triangle.`,
      },
      {
        promptLatex: t`Two similar triangles have corresponding sides in the ratio $2:5$. If the smaller area is $12$ cm², what is the larger area?`,
        hints: ['The area ratio is the square of the side ratio.', t`$(5/2)^2=25/4$.`],
        solutionLatex: t`The area ratio is $\left(\frac52\right)^2=\frac{25}{4}$, so the larger area is $12\cdot\frac{25}{4}=75$ cm².`,
        trick: 'Lengths scale by k, areas by k², volumes by k³.',
      },
      {
        promptLatex: t`What is the midpoint of $(2,5)$ and $(8,-1)$?`,
        hints: ['Average the x-coordinates.', 'Average the y-coordinates.'],
        solutionLatex: t`$\left(\frac{2+8}{2},\frac{5+(-1)}{2}\right)=(5,2)$.`,
      },
    ],
    pitfalls: [
      'The hypotenuse is opposite the right angle; do not accidentally use a leg as c.',
      'Similar figures have equal angles, not equal side lengths.',
      'The distance formula is just Pythagoras applied to the horizontal and vertical changes.',
    ],
  },
  {
    id: 'g7-8-algebra',
    gradeBand: 'g7-8',
    topic: 'algebra',
    title: 'Quadratics, Systems & Sequences',
    tagline: 'Structure first, arithmetic second.',
    readingMinutes: 9,
    overview:
      'Algebra at this level is about recognizing forms. Systems can be added or subtracted, quadratics can be factored or analyzed with Vieta, and sequences can be summed by pairing.',
    sections: [
      {
        heading: 'Systems of equations',
        body: [
          'For $x+y=S$ and $x-y=D$, adding gives $2x=S+D$ and subtracting gives $2y=S-D$. This is often faster than substitution.',
          'For general systems, eliminate one variable by multiplying an equation so the coefficients match, then add or subtract.',
        ],
      },
      {
        heading: 'Quadratics',
        body: [
          'A quadratic $ax^2+bx+c$ can sometimes be factored. For $x^2-5x+6$, find two numbers with product 6 and sum −5: −2 and −3, so $x^2-5x+6=(x-2)(x-3)$.',
          'Vieta’s formulas give the sum and product of roots without solving: sum $=-b/a$, product $=c/a$.',
        ],
      },
      {
        heading: 'Sequences and series',
        body: [
          'An arithmetic sequence adds a constant d; a geometric sequence multiplies by a constant r.',
          'The sum of an arithmetic series is the number of terms times the average of the first and last terms: $S_n=\\frac n2(a_1+a_n)$.',
        ],
      },
    ],
    formulas: [
      { label: 'Arithmetic nth term', latex: t`a_n=a_1+(n-1)d` },
      { label: 'Arithmetic sum', latex: t`S_n=\frac n2(a_1+a_n)` },
      { label: 'Geometric nth term', latex: t`a_n=a_1r^{n-1}` },
      { label: 'Vieta: sum and product', latex: t`r_1+r_2=-\frac ba,\quad r_1r_2=\frac ca` },
      { label: 'Factoring pattern', latex: t`x^2+(p+q)x+pq=(x+p)(x+q)` },
      { label: 'Exponent rules', latex: t`a^ma^n=a^{m+n},\quad \frac{a^m}{a^n}=a^{m-n}` },
    ],
    examples: [
      {
        promptLatex: t`Solve the system $x+y=17$, $x-y=5$.`,
        hints: ['Add the two equations.', 'Then solve for x and substitute.'],
        solutionLatex: t`Adding gives $2x=22$, so $x=11$. Then $11+y=17$, so $y=6$.`,
      },
      {
        promptLatex: t`Factor $x^2-7x+12$.`,
        hints: ['Find two numbers with product 12 and sum −7.', 'They are −3 and −4.'],
        solutionLatex: t`$x^2-7x+12=(x-3)(x-4)$.`,
      },
      {
        promptLatex: t`What is the sum of the first $20$ terms of $3,7,11,15,\ldots$?`,
        hints: ['Find the 20th term.', 'Use the average of the first and last terms.'],
        solutionLatex: t`The 20th term is $3+19\cdot4=79$. The sum is $\frac{20}{2}(3+79)=10\cdot82=820$.`,
        trick: 'Pair the first and last terms; every pair has the same sum.',
      },
    ],
    pitfalls: [
      'When factoring, the two numbers must multiply to the constant and add to the coefficient of x.',
      'The sum of roots is $-b/a$, not $b/a$.',
      'In an arithmetic series, the number of gaps is one less than the number of terms.',
    ],
  },
  {
    id: 'g7-8-logic',
    gradeBand: 'g7-8',
    topic: 'logic',
    title: 'Invariants, Extremes & Rigorous Deduction',
    tagline: 'Prove it, do not just believe it.',
    readingMinutes: 9,
    overview:
      'Olympiad logic asks for certainty. Invariants rule out impossible states, the pigeonhole principle forces collisions, and the extremal principle examines the largest or smallest object in a configuration.',
    sections: [
      {
        heading: 'Invariants and monovariants',
        body: [
          'An invariant never changes; a monovariant changes in one direction. Either can prove that a process cannot reach a target.',
          'Colourings are useful invariants. Colour a grid like a chessboard; a domino always covers one black and one white square, so a board with unequal colour counts cannot be tiled by dominoes.',
        ],
      },
      {
        heading: 'Pigeonhole and extremal',
        body: [
          'If n+1 objects occupy n boxes, one box has at least two. The art is choosing the boxes and objects.',
          'For an extremal argument, choose the largest or smallest example. If a larger or smaller one can be constructed, the assumed extremum was not extreme.',
        ],
      },
      {
        heading: 'Deduction and contradiction',
        body: [
          'To prove a statement, assume its negation and derive an impossibility. To solve a truth-teller puzzle, test each assignment and eliminate contradictions.',
          'A single verified contradiction is stronger than many confirming examples.',
        ],
      },
    ],
    formulas: [
      { label: 'Pigeonhole', latex: t`n+1\text{ objects},\ n\text{ boxes}\Rightarrow\text{collision}` },
      { label: 'Chessboard invariant', latex: t`\text{domino covers one black and one white square}` },
      { label: 'Knight parity', latex: t`\text{each knight move changes square colour}` },
      { label: 'Extremal principle', latex: t`\text{choose the largest or smallest object}` },
    ],
    examples: [
      {
        promptLatex: t`A $3\times3$ board has its centre square removed. Can the remaining 8 squares be tiled by dominoes?`,
        hints: ['Colour the board like a chessboard.', 'How many black and white squares remain?'],
        solutionLatex: t`A $3\times3$ board has 5 squares of one colour and 4 of the other. Removing the centre (the majority colour) leaves 4 and 4, so a domino tiling is not immediately ruled out by colour. In fact the remaining shape can be tiled: place four dominoes around the hole.`,
        trick: 'Colour counts give a necessary condition, not always a sufficient one.',
      },
      {
        promptLatex: t`Among any $13$ people, must two share a birth month?`,
        hints: ['How many birth months are there?', 'Apply pigeonhole.'],
        solutionLatex: t`There are $12$ months and $13$ people, so by the pigeonhole principle two people share a birth month.`,
      },
      {
        promptLatex: t`A knight starts on a white square. After $7$ legal moves, is it on a white or black square?`,
        hints: ['What happens to the colour after one move?', 'After an odd number of moves?'],
        solutionLatex: t`Each knight move changes the colour, so after an odd number of moves the knight is on a black square.`,
      },
    ],
    pitfalls: [
      'A colouring argument that rules out a tiling does not automatically construct one when the counts match.',
      'Do not confuse “at least two” with “exactly two” in a pigeonhole conclusion.',
      'An example is not a proof; use a general argument for an “always” claim.',
    ],
  },
];
