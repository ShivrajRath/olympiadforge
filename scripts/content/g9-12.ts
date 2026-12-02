import type { TheoryModule } from '../../src/types/exam';

const t = String.raw;

export const g912Theory: TheoryModule[] = [
  {
    id: 'g9-12-number-theory',
    gradeBand: 'g9-12',
    topic: 'number-theory',
    title: 'Congruences, Inverses & Number Functions',
    tagline: 'Finite arithmetic with infinite consequences.',
    readingMinutes: 10,
    overview:
      'At the high-school level, number theory becomes structural: modular inverses, the Chinese remainder theorem, Fermat’s little theorem, and multiplicative functions. These tools turn huge computations into small ones.',
    sections: [
      {
        heading: 'Inverses and linear congruences',
        body: [
          t`An inverse of $a$ modulo $m$ is a number $x$ with $ax\equiv1\pmod m$. It exists exactly when $\gcd(a,m)=1$, and it is unique modulo $m$.`,
          t`To solve $ax\equiv b\pmod m$, multiply by the inverse of $a$. For example, $3x\equiv1\pmod7$ has $x\equiv5$ because $3\cdot5=15\equiv1$.`,
        ],
      },
      {
        heading: 'Fermat and Euler',
        body: [
          t`If $p$ is prime and $p\nmid a$, then $a^{p-1}\equiv1\pmod p$. More generally, Euler’s theorem gives $a^{\varphi(m)}\equiv1\pmod m$ when $\gcd(a,m)=1$.`,
          'These theorems reduce enormous exponents. Reduce the exponent modulo p−1 (or φ(m)), not modulo p.',
        ],
      },
      {
        heading: 'CRT and multiplicative functions',
        body: [
          'The Chinese remainder theorem combines congruences with coprime moduli into one congruence modulo their product.',
          'Divisor counting and divisor sums are multiplicative: factor n into prime powers, compute the contribution of each prime power, and multiply.',
        ],
      },
    ],
    formulas: [
      { label: 'Fermat’s little theorem', latex: t`a^{p-1}\equiv1\pmod p\quad(p\nmid a)` },
      { label: 'Euler’s theorem', latex: t`a^{\varphi(m)}\equiv1\pmod m\quad(\gcd(a,m)=1)` },
      { label: 'Chinese remainder theorem', latex: t`x\equiv a\pmod m,\ x\equiv b\pmod n\Rightarrow x\equiv c\pmod{mn}\quad(\gcd(m,n)=1)` },
      { label: 'Divisor count', latex: t`d(n)=\prod(a_i+1)` },
      { label: 'Divisor sum', latex: t`\sigma(n)=\prod\frac{p_i^{a_i+1}-1}{p_i-1}` },
      { label: 'Euler phi for a prime power', latex: t`\varphi(p^k)=p^k-p^{k-1}` },
    ],
    examples: [
      {
        promptLatex: t`Find the inverse of $3$ modulo $7$.`,
        hints: ['Test multiples of 3 modulo 7.', t`$3\cdot5=15\equiv1\pmod7$.`],
        solutionLatex: t`Since $3\cdot5=15=2\cdot7+1$, the inverse is $5$ modulo $7$.`,
      },
      {
        promptLatex: t`What is $2^{100}\bmod 13$?`,
        hints: ['Fermat gives $2^{12}\equiv1\pmod{13}$.', 'Reduce 100 modulo 12.'],
        solutionLatex: t`$100\equiv4\pmod{12}$, so $2^{100}\equiv2^4=16\equiv3\pmod{13}$.`,
        trick: 'Reduce the exponent modulo $p-1$, not modulo $p$.',
      },
      {
        promptLatex: t`Solve the system $x\equiv2\pmod3$, $x\equiv3\pmod5$.`,
        hints: ['Candidates are $3k+2$.', 'Which candidate is 3 modulo 5?'],
        solutionLatex: t`Testing $2,5,8,11,\ldots$, the first value congruent to $3\pmod5$ is $8$. The solution is $x\equiv8\pmod{15}$.`,
      },
    ],
    pitfalls: [
      'A modular inverse exists only for a unit; if gcd(a,m)>1, division is not allowed.',
      'Fermat’s theorem requires a prime modulus and a base not divisible by that prime.',
      'The CRT requires coprime moduli; without coprimality, the system may have no solution or multiple classes.',
    ],
  },
  {
    id: 'g9-12-combinatorics',
    gradeBand: 'g9-12',
    topic: 'combinatorics',
    title: 'Bijections, Inclusion–Exclusion & Expectation',
    tagline: 'Count smarter, not harder.',
    readingMinutes: 10,
    overview:
      'Advanced counting is about choosing the right representation. Stars and bars turns solutions into arrangements; inclusion–exclusion repairs overcounts; linearity of expectation turns a random sum into a sum of expectations.',
    sections: [
      {
        heading: 'Stars and bars and bijections',
        body: [
          t`Nonnegative solutions of $x_1+\cdots+x_k=n$ are in bijection with arrangements of $n$ stars and $k-1$ bars: $\binom{n+k-1}{k-1}$.`,
          'For positive solutions, set $y_i=x_i-1$; then $y_1+\\cdots+y_k=n-k$ is nonnegative, giving $\\binom{n-1}{k-1}$.',
        ],
      },
      {
        heading: 'Inclusion–exclusion',
        body: [
          'For events, add individual counts, subtract pairwise overlaps, add triple overlaps, and continue alternating. The pattern corrects each element by the number of sets containing it.',
          t`For three sets, $|A\cup B\cup C|=\sum|A|-\sum|A\cap B|+|A\cap B\cap C|$.`,
        ],
      },
      {
        heading: 'Probability and expectation',
        body: [
          'Probability is favorable over total when outcomes are equally likely. The complement is often the fastest route for “at least one.”',
          'Expectation is linear: $E[X+Y]=E[X]+E[Y]$ even when X and Y are dependent. This is why the expected sum of two dice is 7 without listing all 36 outcomes.',
        ],
      },
    ],
    formulas: [
      { label: 'Combinations', latex: t`\binom{n}{k}=\frac{n!}{k!(n-k)!}` },
      { label: 'Stars and bars', latex: t`x_1+\cdots+x_k=n\Rightarrow\binom{n+k-1}{k-1}` },
      { label: 'Positive solutions', latex: t`x_i\ge1\Rightarrow\binom{n-1}{k-1}` },
      { label: 'Complement', latex: t`P(\text{at least one})=1-P(\text{none})` },
      { label: 'Linearity of expectation', latex: t`E[X+Y]=E[X]+E[Y]` },
      { label: 'Circular arrangements', latex: t`(n-1)!` },
    ],
    examples: [
      {
        promptLatex: t`How many nonnegative integer solutions does $x+y+z=10$ have?`,
        hints: ['Use 10 stars and 2 bars.', t`$\binom{10+3-1}{3-1}$.`],
        solutionLatex: t`$\binom{12}{2}=66$ solutions.`,
      },
      {
        promptLatex: t`A fair coin is flipped $4$ times. What is the probability of at least one head?`,
        hints: ['Use the complement.', 'The only way to have no heads is TTTT.'],
        solutionLatex: t`$P(\text{no heads})=\frac{1}{16}$, so $P(\text{at least one head})=1-\frac{1}{16}=\frac{15}{16}$.`,
      },
      {
        promptLatex: t`What is the expected sum when two fair dice are rolled?`,
        hints: ['Find the expected value of one die.', 'Expectation is additive.'],
        solutionLatex: t`One die has expected value $\frac{1+2+3+4+5+6}{6}=3.5$, so two dice have expected sum $7$.`,
        trick: 'You do not need the 36-outcome distribution to use linearity of expectation.',
      },
    ],
    pitfalls: [
      'Stars and bars counts nonnegative solutions; adding “at least one” restrictions requires a shift first.',
      'In inclusion–exclusion, the signs alternate; a common error is to subtract the triple intersection.',
      'Linearity of expectation does not require independence, but computing a product expectation does.',
    ],
  },
  {
    id: 'g9-12-geometry',
    gradeBand: 'g9-12',
    topic: 'geometry',
    title: 'Circles, Coordinates & Solid Geometry',
    tagline: 'Exact lengths, exact areas, exact answers.',
    readingMinutes: 10,
    overview:
      'High-school geometry combines algebraic distance with circle and solid formulas. The key is choosing an exact representation: leave π in the answer, use coordinates to avoid auxiliary lines, and scale areas and volumes correctly.',
    sections: [
      {
        heading: 'Circles and sectors',
        body: [
          'A full circle has area $\\pi r^2$ and circumference $2\\pi r$. A sector with central angle θ (in degrees) is the fraction $\\frac{\\theta}{360}$ of the circle.',
          'Two circles are externally tangent when the distance between their centres equals the sum of their radii. Internally tangent, the distance is the difference.',
        ],
      },
      {
        heading: 'Coordinates and distance',
        body: [
          'Distance comes from Pythagoras: $d=\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$. The midpoint averages coordinates, and slopes encode direction.',
          'A line tangent to a circle is perpendicular to the radius at the point of tangency. This turns many circle problems into right-triangle problems.',
        ],
      },
      {
        heading: 'Solids',
        body: [
          'Volume is measured in cubic units. A cylinder has volume $\\pi r^2h$; a cone has one third of the corresponding cylinder; a sphere has volume $\\frac43\\pi r^3$.',
          'Surface area is measured in square units. For similar solids with linear scale factor k, areas scale by $k^2$ and volumes by $k^3$.',
        ],
      },
    ],
    formulas: [
      { label: 'Circle area and circumference', latex: t`A=\pi r^2,\quad C=2\pi r` },
      { label: 'Sector area', latex: t`A=\frac{\theta}{360}\pi r^2` },
      { label: 'Arc length', latex: t`s=\frac{\theta}{360}2\pi r` },
      { label: 'Distance formula', latex: t`d=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}` },
      { label: 'Cylinder volume', latex: t`V=\pi r^2h` },
      { label: 'Cone volume', latex: t`V=\frac13\pi r^2h` },
      { label: 'Sphere volume', latex: t`V=\frac43\pi r^3` },
    ],
    examples: [
      {
        promptLatex: t`A sector has radius $6$ cm and central angle $60^\circ$. What is its area, in terms of $\pi$?`,
        hints: ['A $60^\circ$ sector is what fraction of the circle?', 'Multiply the circle area by that fraction.'],
        solutionLatex: t`The sector is $\frac{60}{360}=\frac16$ of the circle. The circle area is $36\pi$, so the sector area is $6\pi$ cm².`,
      },
      {
        promptLatex: t`Two circles of radii $4$ cm and $7$ cm are externally tangent. What is the distance between their centres?`,
        hints: ['Externally tangent means the circles touch outside each other.', 'The centres and the tangency point are collinear.'],
        solutionLatex: t`The distance is the sum of the radii: $4+7=11$ cm.`,
      },
      {
        promptLatex: t`A cylinder has radius $3$ cm and height $5$ cm. What is its volume, in terms of $\pi$?`,
        hints: ['Use $V=\pi r^2h$.', 'Square the radius first.'],
        solutionLatex: t`$V=\pi\cdot3^2\cdot5=45\pi$ cm³.`,
        trick: 'Cylinder volume is the base area times the height.',
      },
    ],
    pitfalls: [
      'A sector’s angle fraction uses 360, not 180; a semicircle is half, not a full sector.',
      'For tangent circles, add radii for external tangency and subtract for internal tangency.',
      'Doubling a solid’s dimensions multiplies volume by 8, not 2.',
    ],
  },
  {
    id: 'g9-12-algebra',
    gradeBand: 'g9-12',
    topic: 'algebra',
    title: 'Functions, Polynomials & Series',
    tagline: 'Recognize the form and the work collapses.',
    readingMinutes: 10,
    overview:
      'Algebra at the top of the school ladder is about structure: the quadratic formula and Vieta, exponent and logarithm laws, and series that telescope or pair. Recognition is worth more than computation.',
    sections: [
      {
        heading: 'Quadratics and Vieta',
        body: [
          t`For $ax^2+bx+c=0$, the roots are $\frac{-b\pm\sqrt{b^2-4ac}}{2a}$. The discriminant $b^2-4ac$ determines whether there are two, one, or no real roots.`,
          'Vieta’s formulas give the sum and product of roots directly: $r_1+r_2=-b/a$, $r_1r_2=c/a$. They are often faster than solving.',
        ],
      },
      {
        heading: 'Exponents and logarithms',
        body: [
          'Logarithms undo exponentials: $\\log_b(b^x)=x$ and $b^{\\log_b x}=x$. The laws $\\log(xy)=\\log x+\\log y$ and $\\log(x^r)=r\\log x$ turn products into sums.',
          'When bases match, exponential equations reduce to equations of exponents. When they do not, logarithms or a common base can help.',
        ],
      },
      {
        heading: 'Series and telescoping',
        body: [
          'An arithmetic series pairs terms; a geometric series has a constant ratio. The finite geometric sum is $a\\frac{1-r^n}{1-r}$ for $r\\ne1$.',
          t`A telescoping sum cancels because each term splits into a difference: $\frac{1}{k(k+1)}=\frac1k-\frac1{k+1}$.`,
        ],
      },
    ],
    formulas: [
      { label: 'Quadratic formula', latex: t`x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}` },
      { label: 'Discriminant', latex: t`\Delta=b^2-4ac` },
      { label: 'Vieta', latex: t`r_1+r_2=-\frac ba,\quad r_1r_2=\frac ca` },
      { label: 'Logarithm laws', latex: t`\log(xy)=\log x+\log y,\quad \log(x^r)=r\log x` },
      { label: 'Geometric sum', latex: t`S_n=a\frac{1-r^n}{1-r}\quad(r\ne1)` },
      { label: 'Telescoping', latex: t`\frac{1}{k(k+1)}=\frac1k-\frac1{k+1}` },
    ],
    examples: [
      {
        promptLatex: t`What are the sum and product of the roots of $2x^2-7x+3=0$?`,
        hints: ['Identify a, b, c.', 'Use Vieta’s formulas.'],
        solutionLatex: t`Here $a=2$, $b=-7$, $c=3$. The sum is $-b/a=7/2$ and the product is $c/a=3/2$.`,
      },
      {
        promptLatex: t`Solve $2^x=32$.`,
        hints: ['Write 32 as a power of 2.', t`$32=2^5$.`],
        solutionLatex: t`$2^x=2^5$, so $x=5$.`,
      },
      {
        promptLatex: t`Compute $\displaystyle\sum_{k=1}^{9}\frac{1}{k(k+1)}$.`,
        hints: ['Split each term into a difference.', 'Write out the first few terms and notice the cancellation.'],
        solutionLatex: t`The sum telescopes to $1-\frac{1}{10}=\frac{9}{10}$.`,
        trick: 'Partial fractions turn a sum of fractions into a difference of two lists.',
      },
    ],
    pitfalls: [
      'The discriminant tells you the number of real roots, not the roots themselves.',
      'The sum of roots is $-b/a$; forgetting the negative sign is a classic error.',
      'Logarithm laws do not distribute over addition: $\\log(x+y)\\ne\\log x+\\log y$.',
    ],
  },
  {
    id: 'g9-12-logic',
    gradeBand: 'g9-12',
    topic: 'logic',
    title: 'Invariants, Pigeonhole & Proof Strategies',
    tagline: 'The shortest proof is the one that finds the right invariant.',
    readingMinutes: 10,
    overview:
      'Mathematical proof is a craft. Contradiction, parity and colouring invariants, pigeonhole, and extremal arguments cover most olympiad existence and impossibility questions.',
    sections: [
      {
        heading: 'Contradiction and construction',
        body: [
          'To prove a statement, assume its negation and derive an impossibility. To prove existence, provide an explicit construction or a counting argument that guarantees one.',
          'A proof by contradiction is not a guess: every step must follow logically from the assumption.',
        ],
      },
      {
        heading: 'Pigeonhole and averaging',
        body: [
          'If more than n objects go into n boxes, a box has at least two. More generally, some box contains at least the average number of objects.',
          'The averaging form is useful when the total is fixed: some group must be at least as large as the mean.',
        ],
      },
      {
        heading: 'Invariants and extremal arguments',
        body: [
          'An invariant is preserved by every legal move. If the start and end have different invariants, the target is unreachable.',
          'The extremal principle selects the largest or smallest object. If a construction can always be improved, the assumed extremum was not extremal.',
        ],
      },
    ],
    formulas: [
      { label: 'Pigeonhole', latex: t`n+1\text{ objects in }n\text{ boxes}\Rightarrow\text{collision}` },
      { label: 'Generalized pigeonhole', latex: t`N\text{ objects in }k\text{ boxes}\Rightarrow\text{some box has }\left\lceil N/k\right\rceil` },
      { label: 'Chessboard parity', latex: t`\text{domino covers one black and one white square}` },
      { label: 'Colour invariant', latex: t`\text{count colours before and after each move}` },
      { label: 'Extremal principle', latex: t`\text{choose the largest or smallest object}` },
    ],
    examples: [
      {
        promptLatex: t`Five points are placed inside a unit square. Show that two of them are within distance $\frac{\sqrt2}{2}$.`,
        hints: ['Divide the square into four smaller squares of side $1/2$.', 'Apply pigeonhole to the five points and four small squares.'],
        solutionLatex: t`Divide the unit square into four squares of side $\frac12$. Two of the five points lie in the same small square. The farthest two points in such a square are opposite corners, at distance $\frac{\sqrt2}{2}$, so the two points are within that distance.`,
      },
      {
        promptLatex: t`Can the numbers $1,2,\ldots,10$ be split into two groups with equal sums?`,
        hints: ['What is the total sum?', 'An equal split would require an even total.'],
        solutionLatex: t`The total is $\frac{10\cdot11}{2}=55$, which is odd. Two equal integer sums would add to an even number, so no such split exists.`,
        trick: 'The sum’s parity is an invariant of any split.',
      },
      {
        promptLatex: t`What is the maximum number of regions formed by $6$ lines in general position?`,
        hints: ['How many new regions does the nth line add?', 'The nth line is cut into n pieces.'],
        solutionLatex: t`The nth line adds n regions. Starting from 1, the total is $1+(1+2+\cdots+6)=1+21=22$.`,
      },
    ],
    pitfalls: [
      'A colour count that matches is necessary but not sufficient for a tiling; you still need a construction.',
      'Pigeonhole proves that a collision exists, not which objects collide.',
      'An extremal argument must justify that the chosen object exists and is truly extreme.',
    ],
  },
];
