import type { TheoryModule } from '../../src/types/exam';

const t = String.raw;

export const g34Theory: TheoryModule[] = [
  {
    id: 'g3-4-number-theory',
    gradeBand: 'g3-4',
    topic: 'number-theory',
    title: 'Factors, Multiples & Divisibility',
    tagline: 'See the building blocks inside a number.',
    readingMinutes: 7,
    overview:
      'Multiplication facts are the doorway to number theory. Factors divide a number exactly; multiples are its times-table family; primes are the atoms from which every whole number is built.',
    sections: [
      {
        heading: 'Factors and multiples',
        body: [
          t`The factors of $24$ are the whole numbers that divide it without remainder: $1,2,3,4,6,8,12,24$. They pair up: $1\cdot24$, $2\cdot12$, $3\cdot8$, $4\cdot6$.`,
          t`The multiples of $6$ are $6,12,18,24,\ldots$. Every multiple of $6$ is also a multiple of $3$, because $6$ is a multiple of $3$.`,
        ],
      },
      {
        heading: 'Divisibility rules',
        body: [
          'A number is divisible by 2 when its last digit is even; by 5 when it ends in 0 or 5; by 10 when it ends in 0.',
          'A number is divisible by 3 when its digit sum is divisible by 3, and by 9 when its digit sum is divisible by 9. These rules work because 10 leaves remainder 1 when divided by 3 or 9.',
          'A number is divisible by 4 when its last two digits form a multiple of 4.',
        ],
      },
      {
        heading: 'Primes',
        body: [
          'A prime has exactly two positive factors: 1 and itself. The primes begin $2,3,5,7,11,13,\ldots$. The number 1 is not prime, and 2 is the only even prime.',
          'To test whether a number is prime, check divisibility only by primes up to its square root. For 97, it is enough to test 2, 3, 5, and 7.',
        ],
      },
    ],
    formulas: [
      { label: 'Divisibility by 3 or 9', latex: t`n\equiv \text{digit sum of }n \pmod 9` },
      { label: 'Divisibility by 4', latex: t`\text{last two digits divisible by }4` },
      { label: 'Factor pairs', latex: t`n=a\cdot b \iff a,b\text{ are factors of }n` },
      { label: 'Prime test', latex: t`\text{test prime divisors }p\le\sqrt n` },
      { label: 'Number of factors of a square', latex: t`\text{factors pair up except the square root}` },
    ],
    examples: [
      {
        promptLatex: t`What is the smallest digit that can replace $\square$ so that $4\,7\,\square\,2$ is divisible by $9$?`,
        hints: ['Add the known digits: $4+7+2=13$.', t`The digit sum must be a multiple of $9$.`],
        solutionLatex: t`The digit sum is $13+\square$. The next multiple of $9$ after $13$ is $18$, so $\square=5$. Indeed $4752$ has digit sum $18$ and is divisible by $9$.`,
        trick: 'For 9, test the digit sum, not the last digit.',
      },
      {
        promptLatex: t`List all factors of $36$.`,
        hints: ['Start with $1\times36$ and work upward.', 'Stop when the factor pairs meet at the square root.'],
        solutionLatex: t`The factor pairs are $1\cdot36$, $2\cdot18$, $3\cdot12$, $4\cdot9$, and $6\cdot6$. The factors are $1,2,3,4,6,9,12,18,36$.`,
      },
      {
        promptLatex: t`Is $91$ prime?`,
        hints: ['Which primes are at most $\sqrt{91}$?', t`$\sqrt{91}$ is between $9$ and $10$, so test $2,3,5,7$.`],
        solutionLatex: t`Testing $2,3,5,7$: $91$ is odd, its digit sum is $10$ (not divisible by 3), it does not end in 0 or 5, and $91=7\times13$. Therefore $91$ is not prime.`,
      },
    ],
    pitfalls: [
      '1 is not prime; a prime must have exactly two positive factors.',
      'The digit-sum rule works for 3 and 9, not for 4 or 8.',
      'A number can have an odd number of factors only when it is a perfect square, because all other factor pairs are distinct.',
    ],
  },
  {
    id: 'g3-4-combinatorics',
    gradeBand: 'g3-4',
    topic: 'combinatorics',
    title: 'Systematic Counting & Chance',
    tagline: 'Every possibility, exactly once.',
    readingMinutes: 7,
    overview:
      'Counting becomes reliable when it is organized. Use the multiplication principle for independent choices, casework for restrictions, and a sample space for probability.',
    sections: [
      {
        heading: 'The multiplication principle',
        body: [
          'If a task has stages with $a$ and $b$ choices, the number of complete outcomes is $ab$. A meal with 4 sandwiches and 3 drinks gives $4\times3=12$ orders.',
          'This principle assumes the number of choices at each later stage does not depend on which earlier choice was made. If choices are removed, multiply the shrinking counts instead.',
        ],
      },
      {
        heading: 'Casework and restrictions',
        body: [
          'When a restriction breaks symmetry, split into cases. To count two-digit numbers using 1, 2, 3, 4 with no repeats, fix the tens digit: 4 choices, then 3 choices for the ones digit, giving 12 numbers.',
          'If a digit cannot be zero in the leading position, count the leading position separately.',
        ],
      },
      {
        heading: 'Probability as a fraction',
        body: [
          'When outcomes are equally likely, the probability of an event is the number of favorable outcomes divided by the total number of outcomes.',
          'A bag with 3 red and 5 blue marbles has 8 equally likely draws. The probability of red is $\\frac{3}{8}$; of blue is $\\frac{5}{8}$. The two probabilities add to 1.',
        ],
      },
    ],
    formulas: [
      { label: 'Multiplication principle', latex: t`\#\text{outcomes}=a\cdot b\cdot c` },
      { label: 'Probability', latex: t`P(E)=\frac{\#\text{favorable}}{\#\text{total}}` },
      { label: 'Complement', latex: t`P(\text{not }E)=1-P(E)` },
      { label: 'Two-set union', latex: t`|A\cup B|=|A|+|B|-|A\cap B|` },
      { label: 'Handshakes among n people', latex: t`\frac{n(n-1)}{2}` },
    ],
    examples: [
      {
        promptLatex: t`A lock uses a letter from A, B, C, D followed by a digit from 1, 2, 3. How many different codes are possible?`,
        hints: ['How many letter choices?', 'How many digit choices?'],
        solutionLatex: t`There are $4$ letters and $3$ digits, so $4\times3=12$ codes.`,
      },
      {
        promptLatex: t`A bag has $4$ red and $6$ green marbles. One marble is drawn. What is the probability it is green?`,
        hints: ['How many marbles are in the bag altogether?', 'Favorable outcomes over total outcomes.'],
        solutionLatex: t`There are $10$ marbles total and $6$ are green, so $P(\text{green})=\frac{6}{10}=\frac{3}{5}$.`,
        trick: 'Reduce the probability fraction just as you reduce any fraction.',
      },
      {
        promptLatex: t`In a class of $6$ students, every pair shakes hands once. How many handshakes occur?`,
        hints: ['Each student shakes 5 hands.', 'Each handshake is counted twice.'],
        solutionLatex: t`There are $6\times5=30$ ordered handshakes, but each pair is counted twice, so there are $30\div2=15$ handshakes.`,
      },
    ],
    pitfalls: [
      'Adding choices is only valid when the cases cannot happen together; independent stages multiply.',
      'When order does not matter, divide by the number of orderings you have overcounted.',
      'Probabilities must lie between 0 and 1; an answer like $\\frac{6}{5}$ signals an error.',
    ],
  },
  {
    id: 'g3-4-geometry',
    gradeBand: 'g3-4',
    topic: 'geometry',
    title: 'Perimeter, Area & Angles',
    tagline: 'Measure the boundary and the surface.',
    readingMinutes: 7,
    overview:
      'Perimeter and area are different measurements of the same shape. Angles describe turning, and the right angle is the benchmark against which other angles are classified.',
    sections: [
      {
        heading: 'Perimeter',
        body: [
          'Perimeter is the total length of the boundary. For a rectangle, opposite sides are equal, so $P=2(\\ell+w)$. A square has four equal sides, so $P=4s$.',
          'For an L-shaped figure, add every outer edge, including the two short inner edges that form the notch.',
        ],
      },
      {
        heading: 'Area',
        body: [
          'Area counts square units. A rectangle $7$ cm by $4$ cm contains $7\times4=28$ unit squares, so its area is $28$ cm².',
          'A square’s area is $s^2$. If a shape can be split into rectangles without overlap, add the rectangles’ areas.',
        ],
      },
      {
        heading: 'Angles and turns',
        body: [
          'A right angle is $90^\\circ$, a straight angle is $180^\\circ$, and a full turn is $360^\\circ$. An acute angle is less than $90^\\circ$; an obtuse angle is between $90^\\circ$ and $180^\\circ$.',
          'The clock face is a circle divided into 12 equal hours, so each hour represents $30^\\circ$. The minute hand moves $6^\\circ$ per minute.',
        ],
      },
    ],
    formulas: [
      { label: 'Rectangle perimeter', latex: t`P=2(\ell+w)` },
      { label: 'Rectangle area', latex: t`A=\ell w` },
      { label: 'Square perimeter and area', latex: t`P=4s,\quad A=s^2` },
      { label: 'Clock angles', latex: t`30^\circ\text{ per hour},\quad 6^\circ\text{ per minute}` },
      { label: 'Right angle', latex: t`90^\circ` },
    ],
    examples: [
      {
        promptLatex: t`A square has perimeter $28$ cm. What is its area?`,
        hints: ['Find the side length first.', 'Divide the perimeter by 4.'],
        solutionLatex: t`Side $=28\div4=7$ cm, so area $=7^2=49$ cm².`,
      },
      {
        promptLatex: t`A rectangle has area $48$ cm² and width $6$ cm. What is its length?`,
        hints: ['Area is length times width.', 'Divide the area by the width.'],
        solutionLatex: t`Length $=48\div6=8$ cm.`,
        trick: 'Area and one side determine the other side.',
      },
      {
        promptLatex: t`What is the smaller angle between the clock hands at $4{:}00$?`,
        hints: ['How many degrees does one hour mark represent?', 'The hour hand points at 4; the minute hand points at 12.'],
        solutionLatex: t`From 12 to 4 is $4$ hour marks, each $30^\circ$, so the angle is $4\times30=120^\circ$.`,
      },
    ],
    pitfalls: [
      'Perimeter and area use different units: cm versus cm².',
      'For a rectangle, doubling both length and width multiplies the area by 4, not by 2.',
      'The hour hand moves during the hour, so at 4:30 it is halfway between 4 and 5, not exactly on 4.',
    ],
  },
  {
    id: 'g3-4-algebra',
    gradeBand: 'g3-4',
    topic: 'algebra',
    title: 'Sequences, Equations & Fractions',
    tagline: 'Undo operations and keep both sides equal.',
    readingMinutes: 7,
    overview:
      'A sequence is a rule in disguise; an equation is a balance. Fraction-of-a-quantity problems connect division to multiplication and prepare the way for ratios and percent.',
    sections: [
      {
        heading: 'Sequences',
        body: [
          t`In $5,9,13,17,\ldots$ the difference is $4$, so the next term is $21$. In $2,6,18,54,\ldots$ each term is multiplied by $3$.`,
          'Compare consecutive terms: a constant difference signals an arithmetic pattern; a constant ratio signals a geometric one.',
        ],
      },
      {
        heading: 'Equations as balances',
        body: [
          t`To solve $3x=27$, divide both sides by $3$: $x=9$. To solve $x+8=15$, subtract $8$: $x=7$.`,
          'Perform the inverse operation on both sides. Check the solution by substituting it back into the original equation.',
        ],
      },
      {
        heading: 'Fractions of a quantity',
        body: [
          t`To find $\frac{2}{3}$ of $18$, divide into $3$ equal groups: $18\div3=6$ per group, then take $2$ groups: $2\times6=12$.`,
          'The denominator tells how many equal groups; the numerator tells how many groups to take.',
        ],
      },
    ],
    formulas: [
      { label: 'One-step equation', latex: t`ax=b \Rightarrow x=\frac{b}{a}` },
      { label: 'Balance equation', latex: t`x+b=c \Rightarrow x=c-b` },
      { label: 'Fraction of a quantity', latex: t`\frac{a}{b}\text{ of }N = N\div b\times a` },
      { label: 'Arithmetic sequence', latex: t`a,\ a+d,\ a+2d,\ldots` },
      { label: 'Decimal place value', latex: t`0.7=\frac{7}{10},\quad 0.25=\frac{25}{100}` },
    ],
    examples: [
      {
        promptLatex: t`Solve $4x=32$.`,
        hints: ['What operation undoes multiplication by 4?', 'Divide both sides by 4.'],
        solutionLatex: t`$x=32\div4=8$. Check: $4\times8=32$.`,
      },
      {
        promptLatex: t`What is $\frac{3}{5}$ of $40$?`,
        hints: ['Divide 40 into 5 equal groups.', 'Then take 3 of those groups.'],
        solutionLatex: t`$40\div5=8$ per group, and $3\times8=24$. So $\frac{3}{5}$ of $40$ is $24$.`,
      },
      {
        promptLatex: t`A pattern begins $7,12,17,22,\ldots$. What is the next term?`,
        hints: ['Find the difference between consecutive terms.', t`$12-7=5$.`],
        solutionLatex: t`The pattern adds $5$ each time, so the next term is $22+5=27$.`,
      },
    ],
    pitfalls: [
      'Do not add the numerator and denominator when taking a fraction of a quantity; divide by the denominator first.',
      'An equation stays balanced only if the same operation is applied to both sides.',
      'A sequence with only two terms can fit many rules; prefer the simplest rule supported by the data.',
    ],
  },
  {
    id: 'g3-4-logic',
    gradeBand: 'g3-4',
    topic: 'logic',
    title: 'Parity, Clues & Working Backwards',
    tagline: 'A small invariant can settle a large question.',
    readingMinutes: 7,
    overview:
      'Logic problems are solved by organizing information. Parity rules eliminate possibilities, ordering clues create a chain, and working backwards recovers an unknown starting point.',
    sections: [
      {
        heading: 'Parity',
        body: [
          'Even numbers can be paired; odd numbers leave one over. The sum of an odd number of odd integers is odd; the sum of an even number of odd integers is even.',
          'Parity is preserved by some operations and flipped by others. Doubling any integer gives an even number; adding 1 flips parity.',
        ],
      },
      {
        heading: 'Clue chains',
        body: [
          'Write each clue as a relation, then join the relations. “A is before B” and “B is before C” give A < B < C in a race.',
          'If two clues conflict, one assumption must be wrong. That is often the key to a truth-teller puzzle.',
        ],
      },
      {
        heading: 'Working backwards',
        body: [
          'Undo operations in reverse order. If “multiply by 3, then subtract 2” gives 16, first add 2 to get 18, then divide by 3 to get 6.',
          'Always check by running the original process forward.',
        ],
      },
    ],
    formulas: [
      { label: 'Parity of a sum', latex: t`\text{odd}+\text{odd}=\text{even}` },
      { label: 'Parity of an odd count', latex: t`\underbrace{\text{odd}+\cdots+\text{odd}}_{k\text{ terms}}\text{ is odd if }k\text{ is odd}` },
      { label: 'Reverse a machine', latex: t`x\mapsto ax+b \quad\text{undo with}\quad x=\frac{y-b}{a}` },
      { label: 'Ordering chain', latex: t`A<B,\ B<C \Rightarrow A<B<C` },
    ],
    examples: [
      {
        promptLatex: t`A number is multiplied by $3$, then $2$ is subtracted. The result is $16$. What was the number?`,
        hints: ['Undo the subtraction first.', t`$16+2=18$, then divide by $3$.`],
        solutionLatex: t`Add 2: $18$. Divide by 3: $6$. Check: $3\times6-2=16$.`,
      },
      {
        promptLatex: t`The sum of $5$ odd numbers is added to $10$. Is the result even or odd?`,
        hints: ['What is the parity of a sum of 5 odd numbers?', 'Adding an even number does not change parity.'],
        solutionLatex: t`Five odd numbers sum to an odd number. Adding $10$, which is even, leaves the result odd.`,
        trick: 'Count the odd terms, not their values.',
      },
      {
        promptLatex: t`Four friends finish a race. Dee finished before Ana. Ana finished before Bo. Bo finished before Cy. Who finished first?`,
        hints: ['Chain the clues into one order.', 'Dee < Ana < Bo < Cy.'],
        solutionLatex: t`The chain is Dee, Ana, Bo, Cy, so Dee finished first.`,
      },
    ],
    pitfalls: [
      'A single counterexample disproves an “always” claim, but one example does not prove it.',
      'When undoing operations, reverse the order as well as each operation.',
      'Do not ignore a clue because it seems redundant; check that the remaining clues still determine a unique answer.',
    ],
  },
];
