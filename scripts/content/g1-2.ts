import type { TheoryModule } from '../../src/types/exam';

const t = String.raw;

export const g12Theory: TheoryModule[] = [
  {
    id: 'g1-2-number-theory',
    gradeBand: 'g1-2',
    topic: 'number-theory',
    title: 'Counting, Place Value & Parity',
    tagline: 'Build number sense before the tricks arrive.',
    readingMinutes: 6,
    overview:
      'Early olympiad problems reward flexible counting: breaking numbers into tens and ones, noticing even and odd patterns, and choosing an addition strategy that avoids carrying mistakes.',
    sections: [
      {
        heading: 'Place value is a promise',
        body: [
          t`In a two-digit number, the left digit counts tens and the right digit counts ones. In $47$, the $4$ means four tens, or $40$, and the $7$ means seven ones.`,
          t`This is why $47 + 20$ changes only the tens digit: $47 + 20 = 67$. Adding $3$ changes only the ones digit until it passes $9$, at which point ten ones are exchanged for one ten.`,
        ],
      },
      {
        heading: 'Even and odd',
        body: [
          'An even number can be split into two equal whole groups; an odd number leaves one left over. The ones digit decides: 0, 2, 4, 6, 8 are even, while 1, 3, 5, 7, 9 are odd.',
          'Adding two even numbers gives an even number. Adding two odd numbers also gives an even number, because the two leftovers pair up. Adding one even and one odd leaves an unpaired leftover, so the sum is odd.',
        ],
      },
      {
        heading: 'Make ten first',
        body: [
          t`For $8+7$, split $7$ into $2+5$. Then $8+2=10$ and $10+5=15$. The same idea works for $9+6$: $9+1=10$, then $10+5=15$.`,
          'When a problem has several small additions, look for pairs that make ten. This reduces the number of facts you must hold in your head.',
        ],
      },
    ],
    formulas: [
      { label: 'Two-digit place value', latex: t`\overline{ab} = 10a + b`, note: 'The digits a and b each stand for 0 through 9.' },
      { label: 'Even number', latex: t`2k`, note: 'Twice any whole number is even.' },
      { label: 'Odd number', latex: t`2k+1`, note: 'One more than an even number is odd.' },
      { label: 'Make-ten split', latex: t`8+7 = (8+2)+5 = 15` },
      { label: 'Sum of an odd and an even', latex: t`\text{odd} + \text{even} = \text{odd}` },
    ],
    examples: [
      {
        promptLatex: t`In the number $362$, what is the value of the digit $6$?`,
        hints: [
          'Which place is the 6 in — ones, tens, or hundreds?',
          t`The 6 is in the tens place, so it counts groups of $10$.`,
        ],
        solutionLatex: t`The digit $6$ is in the tens place, so its value is $6\times 10 = 60$.`,
        trick: 'Read a three-digit number as hundreds + tens + ones.',
      },
      {
        promptLatex: t`Is the sum $17+24$ even or odd?`,
        hints: [
          'You do not need the exact sum to answer. Look at the ones digits.',
          t`$17$ is odd and $24$ is even.`,
        ],
        solutionLatex: t`An odd number plus an even number is odd. Indeed, $17+24=41$, which is odd.`,
        trick: 'Parity only depends on the ones digits.',
      },
      {
        promptLatex: t`A jar has $8$ red marbles and $7$ blue marbles. How many marbles are in the jar?`,
        hints: [
          'Split the 7 into 2 and 5 to make a ten.',
          t`$8+2=10$, and then add the remaining $5$.`,
        ],
        solutionLatex: t`Make ten: $8+7 = 8+2+5 = 10+5 = 15$. There are $15$ marbles.`,
      },
    ],
    pitfalls: [
      'Do not confuse the digit in a place with its value: the 6 in 362 is worth 60, not 6.',
      'A sum of two odd numbers is even, not odd — the two leftovers pair up.',
      'When counting a collection, touch or cross out each object once so nothing is counted twice.',
    ],
  },
  {
    id: 'g1-2-combinatorics',
    gradeBand: 'g1-2',
    topic: 'combinatorics',
    title: 'Counting by Listing',
    tagline: 'A short list beats a long guess.',
    readingMinutes: 6,
    overview:
      'Combinatorics at this age is organized counting. A tree diagram, a table, or a list in alphabetical order makes every possibility visible and proves that none was missed.',
    sections: [
      {
        heading: 'One choice at a time',
        body: [
          'If a choice has two independent parts, count the options for each part and multiply. Three shirts and two pairs of trousers give $3\times 2=6$ outfits: for each shirt there are two trouser choices.',
          'A tree diagram draws this: first branches for shirts, then branches for trousers. The number of endpoints is the number of outfits.',
        ],
      },
      {
        heading: 'Lists need an order',
        body: [
          t`To list all two-digit numbers using $1$, $2$, and $3$ without repeating a digit, fix the tens digit first: $12,13,21,23,31,32$. Fixing one position prevents omissions and repeats.`,
          'If order does not matter — choosing two toppings for a pizza — then $12$ and $21$ describe the same pair and should be counted once.',
        ],
      },
      {
        heading: 'Always, sometimes, never',
        body: [
          'A single example proves “sometimes true.” It cannot prove “always true.” To show a statement is always true, the reasoning must cover every case; to show it is never true, one counterexample is enough.',
        ],
      },
    ],
    formulas: [
      { label: 'Product rule', latex: t`\text{choices} = a\times b`, note: 'Use when the two choices are independent.' },
      { label: 'Pairs from two lists', latex: t`m\cdot n` },
      { label: 'Three independent stages', latex: t`a\cdot b\cdot c` },
      { label: 'Ordered two-digit numbers', latex: t`\text{tens choices}\times\text{ones choices}` },
    ],
    examples: [
      {
        promptLatex: t`Mia has $3$ shirts and $4$ hats. How many shirt-and-hat combinations can she wear?`,
        hints: ['For each shirt, how many hats are possible?', t`Multiply $3$ by $4$.`],
        solutionLatex: t`Each of the $3$ shirts can be paired with any of the $4$ hats, so there are $3\times 4=12$ combinations.`,
        trick: 'Independent choices multiply.',
      },
      {
        promptLatex: t`How many two-digit numbers can be made from the digits $1,2,3$ if no digit is repeated?`,
        hints: ['Fix the tens digit first.', 'For each tens digit, how many ones digits remain?'],
        solutionLatex: t`There are $3$ choices for the tens digit and then $2$ remaining choices for the ones digit: $3\times 2=6$. They are $12,13,21,23,31,32$.`,
      },
      {
        promptLatex: t`Three friends each shake hands with each other exactly once. How many handshakes happen?`,
        hints: ['Name the friends A, B, and C.', 'List the pairs: AB, AC, BC.'],
        solutionLatex: t`The pairs are AB, AC, and BC, so there are $3$ handshakes. Counting $3$ people times $2$ partners would count each handshake twice.`,
        trick: 'For a small group, list the pairs rather than multiplying blindly.',
      },
    ],
    pitfalls: [
      'Do not count AB and BA as different handshakes; a handshake is a pair, not an ordered choice.',
      'A list without a system can miss cases. Fix one position or sort alphabetically.',
      'One example does not prove an “always” statement.',
    ],
  },
  {
    id: 'g1-2-geometry',
    gradeBand: 'g1-2',
    topic: 'geometry',
    title: 'Shapes, Symmetry & Measurement',
    tagline: 'See the structure before you measure it.',
    readingMinutes: 6,
    overview:
      'Geometry begins with noticing: how many sides a shape has, where its fold lines lie, and how many unit squares fit inside. Measurement then attaches numbers to those observations.',
    sections: [
      {
        heading: 'Names and attributes',
        body: [
          'A triangle has 3 sides and 3 corners; a square has 4 equal sides and 4 right angles; a rectangle has 4 right angles but not necessarily equal sides; a pentagon has 5 sides and a hexagon has 6.',
          'A shape’s name is a promise about its attributes. A square is also a rectangle, because it has four right angles, but a rectangle is not always a square.',
        ],
      },
      {
        heading: 'Symmetry',
        body: [
          'A line of symmetry folds a shape onto itself. A square has 4 lines of symmetry; a non-square rectangle has 2; an equilateral triangle has 3; a circle has infinitely many.',
          'Symmetry is useful for checking work: if a picture is symmetric, the two halves must have equal measurements.',
        ],
      },
      {
        heading: 'Perimeter and area',
        body: [
          'Perimeter is the distance around a shape, measured in units. Area is the amount of surface covered, measured in square units. A rectangle $5$ cm by $3$ cm has perimeter $2(5+3)=16$ cm and area $5\times 3=15$ cm².',
          'On a grid, count boundary unit segments for perimeter and unit squares for area. Do not mix the two units.',
        ],
      },
    ],
    formulas: [
      { label: 'Rectangle perimeter', latex: t`P = 2(\ell+w)` },
      { label: 'Rectangle area', latex: t`A = \ell w` },
      { label: 'Square perimeter', latex: t`P=4s` },
      { label: 'Square area', latex: t`A=s^2` },
      { label: 'Sides of common shapes', latex: t`\text{triangle }3,\ \text{square }4,\ \text{pentagon }5,\ \text{hexagon }6` },
    ],
    examples: [
      {
        promptLatex: t`A rectangle is $6$ cm long and $4$ cm wide. What is its perimeter?`,
        hints: ['Perimeter goes all the way around.', t`Add one length and one width, then double.`],
        solutionLatex: t`$P=2(6+4)=2\times 10=20$ cm.`,
      },
      {
        promptLatex: t`How many lines of symmetry does a square have?`,
        hints: ['Try folding through the middle of opposite sides.', 'Also try folding corner to corner.'],
        solutionLatex: t`A square has $4$ lines of symmetry: two through the midpoints of opposite sides and two through opposite corners.`,
      },
      {
        promptLatex: t`A square has perimeter $20$ cm. What is its area?`,
        hints: ['All four sides of a square are equal.', t`Find the side length first.`],
        solutionLatex: t`Each side is $20\div 4=5$ cm, so the area is $5^2=25$ cm².`,
        trick: 'Perimeter gives the side; square the side for the area.',
      },
    ],
    pitfalls: [
      'Perimeter is measured in centimetres; area is measured in square centimetres.',
      'A rectangle with four equal sides is a square, but a square is still a rectangle.',
      'Counting only the top and bottom edges gives half the perimeter, not the whole distance around.',
    ],
  },
  {
    id: 'g1-2-algebra',
    gradeBand: 'g1-2',
    topic: 'algebra',
    title: 'Patterns & Number Machines',
    tagline: 'Find the rule, then use it.',
    readingMinutes: 6,
    overview:
      'Algebra starts as pattern thinking. A sequence has a rule, a number machine has operations, and a balance scale has equal quantities on both sides. Each idea becomes an equation later.',
    sections: [
      {
        heading: 'Growing patterns',
        body: [
          t`The sequence $4,7,10,13,\ldots$ grows by $3$ each time. The next term is $13+3=16$.`,
          'Look at differences between neighbouring terms before guessing. If the differences are constant, the rule is “add the same amount.” If the terms double, the rule is multiplicative.',
        ],
      },
      {
        heading: 'Number machines',
        body: [
          'A machine applies operations in order. “Multiply by 2, then add 1” sends $5$ to $2\times 5+1=11$.',
          'To reverse a machine, undo the last operation first. If the output is $11$, subtract $1$ to get $10$, then divide by $2$ to recover $5$.',
        ],
      },
      {
        heading: 'Balance and missing numbers',
        body: [
          t`An equation such as $\square+6=14$ says two quantities balance. Remove $6$ from both sides to find $\square=8$.`,
          'Whatever you do to one side of a balance, do to the other. This single idea is the foundation of solving equations.',
        ],
      },
    ],
    formulas: [
      { label: 'Constant-difference pattern', latex: t`a,\ a+d,\ a+2d,\ a+3d,\ldots` },
      { label: 'Next term', latex: t`\text{next} = \text{current}+d` },
      { label: 'Number machine', latex: t`x\mapsto ax+b` },
      { label: 'Reverse a machine', latex: t`\text{subtract }b,\ \text{then divide by }a` },
      { label: 'Balance rule', latex: t`x+b=c \iff x=c-b` },
    ],
    examples: [
      {
        promptLatex: t`What number comes next: $2,5,8,11,\ldots$?`,
        hints: ['How much is added each time?', t`$5-2=3$ and $8-5=3$.`],
        solutionLatex: t`The rule is “add $3$,” so the next term is $11+3=14$.`,
      },
      {
        promptLatex: t`A machine doubles its input and then adds $1$. If the input is $6$, what is the output?`,
        hints: ['Double first.', 'Then add one.'],
        solutionLatex: t`Double: $6\times 2=12$. Add: $12+1=13$.`,
      },
      {
        promptLatex: t`Solve $\square+9=16$.`,
        hints: ['What operation undoes adding 9?', 'Subtract 9 from both sides.'],
        solutionLatex: t`Subtract $9$ from both sides: $\square=16-9=7$. Check: $7+9=16$.`,
        trick: 'Undo an addition by subtracting the same amount from both sides.',
      },
    ],
    pitfalls: [
      'Do not assume a pattern is “add 2” after seeing only two terms; three or more terms reveal more.',
      'In a number machine, the order of operations matters: doubling then adding is not the same as adding then doubling.',
      'When balancing an equation, change both sides equally.',
    ],
  },
  {
    id: 'g1-2-logic',
    gradeBand: 'g1-2',
    topic: 'logic',
    title: 'Thinking in Order',
    tagline: 'Use every clue exactly once.',
    readingMinutes: 6,
    overview:
      'Logic problems ask you to combine clues. Draw a picture, order the possibilities, and eliminate what cannot be true. Parity and working backwards are two dependable shortcuts.',
    sections: [
      {
        heading: 'Ordering clues',
        body: [
          'If “Mia is taller than Leo” and “Leo is taller than Ava,” then the order is Mia > Leo > Ava. The tallest is Mia and the shortest is Ava.',
          'Chain comparisons into a single line. A clue that does not attach to the chain yet should be kept aside until another clue connects it.',
        ],
      },
      {
        heading: 'Parity and leftovers',
        body: [
          'Pairing objects is a powerful test. If an odd number of objects must be paired, at least one is left over. If a total is odd, an odd number of odd contributions must be present.',
          'Parity questions rarely need the exact value; track only “even” or “odd.”',
        ],
      },
      {
        heading: 'Work backwards',
        body: [
          'If a sequence of actions leads to a known result, undo the actions in reverse order. “Add 4, then double” is undone by “halve, then subtract 4.”',
          'Check your answer by running the original process forward again.',
        ],
      },
    ],
    formulas: [
      { label: 'Parity of a sum', latex: t`\text{even}+\text{even}=\text{even},\quad \text{odd}+\text{odd}=\text{even}` },
      { label: 'Odd plus even', latex: t`\text{odd}+\text{even}=\text{odd}` },
      { label: 'Undoing operations', latex: t`\text{reverse order, opposite operation}` },
      { label: 'Balance', latex: t`3\text{ apples}=12\text{ stars}\Rightarrow 1\text{ apple}=4\text{ stars}` },
    ],
    examples: [
      {
        promptLatex: t`Ana is taller than Bo. Bo is taller than Cy. Who is the tallest?`,
        hints: ['Write the names in order from tallest to shortest.', 'Ana > Bo > Cy.'],
        solutionLatex: t`The clues give Ana > Bo > Cy, so Ana is the tallest.`,
      },
      {
        promptLatex: t`I think of a number, add $5$, then double the result. The answer is $18$. What was my number?`,
        hints: ['Undo the doubling first.', t`$18\div 2=9$, then subtract $5$.`],
        solutionLatex: t`Work backwards: $18\div 2=9$, then $9-5=4$. Check: $(4+5)\times 2=18$.`,
        trick: 'Reverse the operations in the opposite order.',
      },
      {
        promptLatex: t`Three identical apples balance $12$ identical stars. How many stars balance one apple?`,
        hints: ['Divide the stars equally among the three apples.', t`$12\div 3=4$.`],
        solutionLatex: t`One apple balances $12\div 3=4$ stars.`,
      },
    ],
    pitfalls: [
      'Do not stop at the first clue; use all of them before deciding.',
      '“Taller than” is transitive, but “next to” is not — keep the meaning of each relation straight.',
      'When working backwards, reverse the order of the operations as well as the operations themselves.',
    ],
  },
];
