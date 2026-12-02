import type { Family, GenQuestion } from './types';
import { wrongNumeric } from './types';

function triangleVertices(angleA: number, angleB: number): [number, number][] {
  const base = 240;
  const ax = 30;
  const ay = 165;
  const bx = ax + base;
  const by = ay;
  const rad = Math.PI / 180;
  const cotA = 1 / Math.tan(angleA * rad);
  const cotB = 1 / Math.tan(angleB * rad);
  const height = base / (cotA + cotB);
  const cx = ax + height * cotA;
  const cy = ay - height;
  return [
    [ax, ay],
    [bx, by],
    [cx, cy],
  ];
}

const geoShapeSides: Family = {
  id: 'geo-shape-sides',
  topic: 'geometry',
  bands: ['g1-2', 'g3-4'],
  difficulty: [1, 1],
  generate(rng): GenQuestion | null {
    const shapes: [string, number][] = [
      ['triangle', 3],
      ['square', 4],
      ['pentagon', 5],
      ['hexagon', 6],
      ['heptagon', 7],
      ['octagon', 8],
      ['nonagon', 9],
      ['decagon', 10],
    ];
    const [name, sides] = rng.pick(shapes);
    return {
      stemLatex: `How many sides does a ${name} have?`,
      answerType: 'integer',
      answer: String(sides),
      solutionLatex: `The prefix and the shape name identify the number of sides: a ${name} has $${sides}$ sides.`,
      difficulty: 1,
      subtopic: 'Shape names',
      wrongs: wrongNumeric(sides, [sides + 1, sides - 1, sides + 2]),
    };
  },
};

const geoLinesOfSymmetry: Family = {
  id: 'geo-symmetry',
  topic: 'geometry',
  bands: ['g1-2', 'g3-4'],
  difficulty: [1, 2],
  generate(rng): GenQuestion | null {
    const shapes: [string, number][] = [
      ['square', 4],
      ['rectangle (not a square)', 2],
      ['equilateral triangle', 3],
      ['regular pentagon', 5],
      ['regular hexagon', 6],
      ['isosceles triangle (not equilateral)', 1],
    ];
    const [name, count] = rng.pick(shapes);
    return {
      stemLatex: `How many lines of symmetry does a ${name} have?`,
      answerType: 'integer',
      answer: String(count),
      solutionLatex: `Fold the shape so that the two halves match. A ${name} has $${count}$ such fold lines.`,
      difficulty: 2,
      subtopic: 'Symmetry',
      wrongs: wrongNumeric(count, [count + 1, Math.max(1, count - 1), 4]),
    };
  },
};

const geoRectanglePerimeter: Family = {
  id: 'geo-rect-perimeter',
  topic: 'geometry',
  bands: ['g3-4', 'g5-6'],
  difficulty: [1, 2],
  generate(rng): GenQuestion | null {
    const length = rng.int(5, 18);
    const width = rng.int(2, length - 1);
    const perimeter = 2 * (length + width);
    return {
      stemLatex: `A rectangle is $${length}$ cm long and $${width}$ cm wide. What is its perimeter, in centimetres?`,
      answerType: 'integer',
      answer: String(perimeter),
      unitLabel: 'cm',
      solutionLatex: `Perimeter is twice the sum of length and width: $2(${length}+${width}) = ${perimeter}$ cm.`,
      difficulty: 1,
      subtopic: 'Rectangle perimeter',
      wrongs: wrongNumeric(perimeter, [length + width, length * width, perimeter + 2]),
    };
  },
};

const geoRectangleArea: Family = {
  id: 'geo-rect-area',
  topic: 'geometry',
  bands: ['g3-4', 'g5-6', 'g7-8'],
  difficulty: [1, 2],
  generate(rng): GenQuestion | null {
    const length = rng.int(4, 16);
    const width = rng.int(2, 12);
    const area = length * width;
    return {
      stemLatex: `A rectangle has length $${length}$ cm and width $${width}$ cm. What is its area, in square centimetres?`,
      answerType: 'integer',
      answer: String(area),
      unitLabel: 'cm²',
      solutionLatex: `Area of a rectangle is length times width: $${length}\\times ${width} = ${area}$ cm².`,
      difficulty: 1,
      subtopic: 'Rectangle area',
      wrongs: wrongNumeric(area, [2 * (length + width), length + width, area + length]),
    };
  },
};

const geoRectMissingSide: Family = {
  id: 'geo-rect-missing-side',
  topic: 'geometry',
  bands: ['g5-6', 'g7-8'],
  difficulty: [2, 2],
  generate(rng): GenQuestion | null {
    const width = rng.int(3, 9);
    const length = rng.int(4, 12);
    const area = width * length;
    return {
      stemLatex: `A rectangle has area $${area}$ cm² and width $${width}$ cm. What is its length, in centimetres?`,
      answerType: 'integer',
      answer: String(length),
      unitLabel: 'cm',
      solutionLatex: `Since area is length times width, the length is $${area}\\div ${width} = ${length}$ cm.`,
      difficulty: 2,
      subtopic: 'Area and missing sides',
      wrongs: wrongNumeric(length, [area - width, area + width, width]),
    };
  },
};

const geoSquareFromPerimeter: Family = {
  id: 'geo-square-perimeter',
  topic: 'geometry',
  bands: ['g3-4', 'g5-6'],
  difficulty: [2, 2],
  generate(rng): GenQuestion | null {
    const side = rng.int(3, 12);
    const perimeter = 4 * side;
    const area = side * side;
    return {
      stemLatex: `A square has perimeter $${perimeter}$ cm. What is its area, in square centimetres?`,
      answerType: 'integer',
      answer: String(area),
      unitLabel: 'cm²',
      solutionLatex: `Each side is $${perimeter}\\div 4 = ${side}$ cm. The area is $${side}^2 = ${area}$ cm².`,
      difficulty: 2,
      subtopic: 'Squares',
      trick: 'Perimeter gives the side; square the side for the area.',
      wrongs: wrongNumeric(area, [perimeter, side, perimeter * side]),
    };
  },
};

const geoGridArea: Family = {
  id: 'geo-grid-area',
  topic: 'geometry',
  bands: ['g1-2', 'g3-4'],
  difficulty: [1, 2],
  generate(rng): GenQuestion | null {
    const rows = rng.int(3, 6);
    const cols = rng.int(3, 6);
    const shaded: [number, number][] = [];
    const target = rng.int(4, rows * cols - 2);
    while (shaded.length < target) {
      const cell: [number, number] = [rng.int(0, rows - 1), rng.int(0, cols - 1)];
      if (!shaded.some(([r, c]) => r === cell[0] && c === cell[1])) shaded.push(cell);
    }
    return {
      stemLatex: `A grid with $${rows}$ rows and $${cols}$ columns has some unit squares shaded. Each small square has area $1$ square unit. What is the area of the shaded region, in square units?`,
      answerType: 'integer',
      answer: String(target),
      unitLabel: 'square units',
      diagram: {
        type: 'grid_shaded',
        params: { rows, cols, shaded, showLabels: false },
        caption: 'A grid of unit squares with part of the region shaded.',
      },
      solutionLatex: `Count the shaded unit squares. There are $${target}$ of them, so the area is $${target}$ square units.`,
      difficulty: 1,
      subtopic: 'Area on a grid',
      wrongs: wrongNumeric(target, [target + 1, target - 1, rows * cols]),
    };
  },
};

const geoGridPerimeter: Family = {
  id: 'geo-grid-perimeter',
  topic: 'geometry',
  bands: ['g3-4', 'g5-6'],
  difficulty: [2, 2],
  generate(rng): GenQuestion | null {
    const width = rng.int(2, 6);
    const height = rng.int(2, 5);
    const shaded: [number, number][] = [];
    for (let r = 0; r < height; r += 1) {
      for (let c = 0; c < width; c += 1) shaded.push([r, c]);
    }
    const perimeter = 2 * (width + height);
    return {
      stemLatex: `The shaded rectangle is drawn on a grid of unit squares. What is its perimeter, in units?`,
      answerType: 'integer',
      answer: String(perimeter),
      unitLabel: 'units',
      diagram: {
        type: 'grid_shaded',
        params: { rows: height, cols: width, shaded, showLabels: false },
        caption: 'A shaded rectangle on a unit grid.',
      },
      solutionLatex: `The rectangle is $${width}$ units by $${height}$ units. Its perimeter is $2(${width}+${height}) = ${perimeter}$ units.`,
      difficulty: 2,
      subtopic: 'Perimeter on a grid',
      wrongs: wrongNumeric(perimeter, [width * height, width + height, perimeter + 2]),
    };
  },
};

const geoCompositeArea: Family = {
  id: 'geo-composite-area',
  topic: 'geometry',
  bands: ['g5-6', 'g7-8'],
  difficulty: [3, 3],
  generate(rng): GenQuestion | null {
    const side = rng.int(6, 10);
    const cut = rng.int(2, side - 2);
    const answer = side * side - cut * cut;
    const shaded: [number, number][] = [];
    for (let r = 0; r < cut; r += 1) {
      for (let c = 0; c < cut; c += 1) shaded.push([r, c]);
    }
    return {
      stemLatex: `A square of side $${side}$ cm has a square of side $${cut}$ cm cut from one corner. What is the area of the remaining region, in square centimetres?`,
      answerType: 'integer',
      answer: String(answer),
      unitLabel: 'cm²',
      diagram: {
        type: 'grid_shaded',
        params: { rows: side, cols: side, shaded, showLabels: false, cellSize: 20 },
        caption: 'The shaded corner square is removed.',
      },
      solutionLatex: `Large square area: $${side}^2 = ${side * side}$. Cut-out area: $${cut}^2 = ${cut * cut}$. Remaining area: $${side * side} - ${cut * cut} = ${answer}$ cm².`,
      difficulty: 3,
      subtopic: 'Composite area',
      wrongs: wrongNumeric(answer, [side * side + cut * cut, side - cut, side * side]),
    };
  },
};

const geoTriangleArea: Family = {
  id: 'geo-triangle-area',
  topic: 'geometry',
  bands: ['g5-6', 'g7-8'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const height = rng.int(3, 12);
    const base = rng.int(4, 14) * 2;
    const area = (base * height) / 2;
    return {
      stemLatex: `A triangle has base $${base}$ cm and height $${height}$ cm. What is its area, in square centimetres?`,
      answerType: 'integer',
      answer: String(area),
      unitLabel: 'cm²',
      solutionLatex: `Area of a triangle is $\\frac12 bh$: $\\frac12\\cdot ${base}\\cdot ${height} = ${area}$ cm².`,
      difficulty: 2,
      subtopic: 'Triangle area',
      trick: 'A triangle is half of a rectangle with the same base and height.',
      wrongs: wrongNumeric(area, [base * height, base + height, area / 2]),
    };
  },
};

const geoTriangleAngles: Family = {
  id: 'geo-triangle-angles',
  topic: 'geometry',
  bands: ['g5-6', 'g7-8'],
  difficulty: [2, 2],
  generate(rng): GenQuestion | null {
    const a = rng.int(35, 80);
    const b = rng.int(25, Math.min(85, 180 - a - 25));
    const c = 180 - a - b;
    if (c <= 0) return null;
    const vertices = triangleVertices(a, b);
    return {
      stemLatex: `Two angles of a triangle measure $${a}^\\circ$ and $${b}^\\circ$. What is the measure of the third angle, in degrees?`,
      answerType: 'integer',
      answer: String(c),
      unitLabel: '°',
      diagram: {
        type: 'polygon_angles',
        params: { sides: 3, vertices, angleLabels: [`${a}°`, `${b}°`, '?'] },
        caption: 'The angle sum of a triangle is 180°.',
      },
      solutionLatex: `The angles of a triangle sum to $180^\\circ$, so the third angle is $180 - ${a} - ${b} = ${c}^\\circ$.`,
      difficulty: 2,
      subtopic: 'Triangle angle sum',
      wrongs: wrongNumeric(c, [180 - a, a + b, 90]),
    };
  },
};

const geoIsosceles: Family = {
  id: 'geo-isosceles',
  topic: 'geometry',
  bands: ['g5-6', 'g7-8'],
  difficulty: [2, 2],
  generate(rng): GenQuestion | null {
    const apex = rng.int(10, 40) * 2;
    const base = (180 - apex) / 2;
    const vertices = triangleVertices(base, base);
    return {
      stemLatex: `An isosceles triangle has an apex angle of $${apex}^\\circ$. What is the measure of each base angle, in degrees?`,
      answerType: 'integer',
      answer: String(base),
      unitLabel: '°',
      diagram: {
        type: 'polygon_angles',
        params: { sides: 3, vertices, angleLabels: [`${apex}°`, `${base}°`, `${base}°`] },
        caption: 'The two base angles of an isosceles triangle are equal.',
      },
      solutionLatex: `The two base angles are equal, and all three angles sum to $180^\\circ$. Each base angle is $\\frac{180-${apex}}{2} = ${base}^\\circ$.`,
      difficulty: 2,
      subtopic: 'Isosceles triangles',
      wrongs: wrongNumeric(base, [180 - apex, apex, base + 10]),
    };
  },
};

const geoPythagoreanHyp: Family = {
  id: 'geo-pythagoras-hyp',
  topic: 'geometry',
  bands: ['g7-8', 'g9-12'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const triples: [number, number, number][] = [
      [3, 4, 5],
      [5, 12, 13],
      [8, 15, 17],
      [7, 24, 25],
      [20, 21, 29],
    ];
    const k = rng.int(1, 3);
    const [a, b, c] = rng.pick(triples);
    const x = a * k;
    const y = b * k;
    const answer = c * k;
    return {
      stemLatex: `A right triangle has legs of length $${x}$ and $${y}$. What is the length of the hypotenuse?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `By the Pythagorean theorem, $c^2 = ${x}^2 + ${y}^2 = ${x * x} + ${y * y} = ${answer * answer}$, so $c = ${answer}$.`,
      difficulty: 2,
      subtopic: 'Pythagorean theorem',
      trick: 'Recognize the scaled $3$–$4$–$5$ (or $5$–$12$–$13$) triple to skip the square roots.',
      wrongs: wrongNumeric(answer, [x + y, x * y, Math.abs(x - y)]),
    };
  },
};

const geoPythagoreanLeg: Family = {
  id: 'geo-pythagoras-leg',
  topic: 'geometry',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 3],
  generate(rng): GenQuestion | null {
    const triples: [number, number, number][] = [
      [3, 4, 5],
      [5, 12, 13],
      [8, 15, 17],
      [7, 24, 25],
    ];
    const k = rng.int(1, 3);
    const [a, b, c] = rng.pick(triples);
    const hyp = c * k;
    const leg = a * k;
    const answer = b * k;
    return {
      stemLatex: `A right triangle has hypotenuse $${hyp}$ and one leg of length $${leg}$. What is the length of the other leg?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `Let the missing leg be $x$. Then $x^2 = ${hyp}^2 - ${leg}^2 = ${hyp * hyp} - ${leg * leg} = ${answer * answer}$, so $x = ${answer}$.`,
      difficulty: 3,
      subtopic: 'Pythagorean theorem',
      wrongs: wrongNumeric(answer, [hyp - leg, hyp + leg, answer + 1]),
    };
  },
};

const geoCircleCircumference: Family = {
  id: 'geo-circle-circumference',
  topic: 'geometry',
  bands: ['g7-8', 'g9-12'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const radius = rng.int(2, 12);
    const answer = `${2 * radius}π`;
    return {
      stemLatex: `A circle has radius $${radius}$ cm. What is its circumference, in centimetres? Give your answer in terms of $\\pi$.`,
      answerType: 'text',
      answer,
      aliases: [`${2 * radius} pi`],
      solutionLatex: `Circumference is $2\\pi r$: $2\\pi\\cdot ${radius} = ${answer}$ cm.`,
      difficulty: 2,
      subtopic: 'Circumference',
      wrongs: [`${radius}π`, `${4 * radius}π`, `${2 * radius}`, `${radius * radius}π`],
    };
  },
};

const geoCircleArea: Family = {
  id: 'geo-circle-area',
  topic: 'geometry',
  bands: ['g7-8', 'g9-12'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const radius = rng.int(2, 10);
    const coefficient = radius * radius;
    const answer = `${coefficient}π`;
    return {
      stemLatex: `A circle has radius $${radius}$ cm. What is its area, in square centimetres? Give your answer in terms of $\\pi$.`,
      answerType: 'text',
      answer,
      aliases: [`${coefficient} pi`],
      solutionLatex: `Area is $\\pi r^2$: $\\pi\\cdot ${radius}^2 = ${answer}$ cm².`,
      difficulty: 3,
      subtopic: 'Circle area',
      trick: 'Square the radius before multiplying by $\\pi$; circumference uses $2r$, not $r^2$.',
      wrongs: [`${2 * radius}π`, `${radius}π`, `${coefficient * 2}π`, `${coefficient}`],
    };
  },
};

const geoSemicircleArea: Family = {
  id: 'geo-semicircle-area',
  topic: 'geometry',
  bands: ['g9-12'],
  difficulty: [3, 4],
  generate(rng): GenQuestion | null {
    const radius = rng.int(2, 8) * 2;
    const coefficient = (radius * radius) / 2;
    return {
      stemLatex: `A semicircle has radius $${radius}$ cm. What is its area, in square centimetres? Give your answer in terms of $\\pi$.`,
      answerType: 'text',
      answer: `${coefficient}π`,
      aliases: [`${coefficient} pi`],
      solutionLatex: `A full circle has area $\\pi r^2 = ${radius * radius}\\pi$. A semicircle is half of that: $\\frac{${radius * radius}\\pi}{2} = ${coefficient}\\pi$ cm².`,
      difficulty: 3,
      subtopic: 'Semicircles',
      wrongs: [`${radius * radius}π`, `${radius}π`, `${coefficient * 2}π`, `${coefficient}`],
    };
  },
};

const geoTrapezoidArea: Family = {
  id: 'geo-trapezoid-area',
  topic: 'geometry',
  bands: ['g7-8'],
  difficulty: [3, 3],
  generate(rng): GenQuestion | null {
    const base1 = rng.int(3, 10);
    const base2 = base1 + rng.int(2, 8);
    const height = rng.int(2, 8) * 2;
    const area = ((base1 + base2) * height) / 2;
    return {
      stemLatex: `A trapezoid has parallel bases of length $${base1}$ cm and $${base2}$ cm, and height $${height}$ cm. What is its area, in square centimetres?`,
      answerType: 'integer',
      answer: String(area),
      unitLabel: 'cm²',
      solutionLatex: `Area of a trapezoid is $\\frac{b_1+b_2}{2}h = \\frac{${base1}+${base2}}{2}\\cdot ${height} = ${area}$ cm².`,
      difficulty: 3,
      subtopic: 'Trapezoid area',
      trick: 'Average the parallel bases, then multiply by the height.',
      wrongs: wrongNumeric(area, [base1 * height, (base1 + base2) * height, base2 * height]),
    };
  },
};

const geoParallelogramArea: Family = {
  id: 'geo-parallelogram-area',
  topic: 'geometry',
  bands: ['g5-6', 'g7-8'],
  difficulty: [2, 2],
  generate(rng): GenQuestion | null {
    const base = rng.int(4, 14);
    const height = rng.int(2, 9);
    const area = base * height;
    return {
      stemLatex: `A parallelogram has base $${base}$ cm and height $${height}$ cm. What is its area, in square centimetres?`,
      answerType: 'integer',
      answer: String(area),
      unitLabel: 'cm²',
      solutionLatex: `A parallelogram has the same area as a rectangle with the same base and height: $${base}\\times ${height} = ${area}$ cm².`,
      difficulty: 2,
      subtopic: 'Parallelogram area',
      wrongs: wrongNumeric(area, [2 * (base + height), area / 2, base + height]),
    };
  },
};

const geoRhombusArea: Family = {
  id: 'geo-rhombus-area',
  topic: 'geometry',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 3],
  generate(rng): GenQuestion | null {
    const d1 = rng.int(3, 8) * 2;
    const d2 = rng.int(3, 8) * 2;
    const area = (d1 * d2) / 2;
    return {
      stemLatex: `A rhombus has diagonals of length $${d1}$ cm and $${d2}$ cm. What is its area, in square centimetres?`,
      answerType: 'integer',
      answer: String(area),
      unitLabel: 'cm²',
      solutionLatex: `The diagonals of a rhombus are perpendicular, so the area is $\\frac12 d_1d_2 = \\frac12\\cdot ${d1}\\cdot ${d2} = ${area}$ cm².`,
      difficulty: 3,
      subtopic: 'Rhombus area',
      trick: 'A rhombus is four right triangles, giving area $\\frac12 d_1 d_2$.',
      wrongs: wrongNumeric(area, [d1 * d2, d1 + d2, area / 2]),
    };
  },
};

const geoCubeVolume: Family = {
  id: 'geo-cube-volume',
  topic: 'geometry',
  bands: ['g5-6', 'g7-8'],
  difficulty: [2, 2],
  generate(rng): GenQuestion | null {
    const side = rng.int(2, 9);
    const volume = side ** 3;
    return {
      stemLatex: `A cube has edge length $${side}$ cm. What is its volume, in cubic centimetres?`,
      answerType: 'integer',
      answer: String(volume),
      unitLabel: 'cm³',
      solutionLatex: `Volume of a cube is $s^3$: $${side}^3 = ${volume}$ cm³.`,
      difficulty: 2,
      subtopic: 'Cube volume',
      wrongs: wrongNumeric(volume, [6 * side * side, side * side, side * 3]),
    };
  },
};

const geoCubeSurface: Family = {
  id: 'geo-cube-surface',
  topic: 'geometry',
  bands: ['g7-8'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const side = rng.int(2, 9);
    const area = 6 * side * side;
    return {
      stemLatex: `A cube has edge length $${side}$ cm. What is its surface area, in square centimetres?`,
      answerType: 'integer',
      answer: String(area),
      unitLabel: 'cm²',
      solutionLatex: `A cube has $6$ square faces, each of area $${side}^2 = ${side * side}$. Total surface area: $6\\cdot ${side * side} = ${area}$ cm².`,
      difficulty: 2,
      subtopic: 'Cube surface area',
      wrongs: wrongNumeric(area, [side ** 3, side * side, 4 * side * side]),
    };
  },
};

const geoCubeNetSurface: Family = {
  id: 'geo-cube-net-surface',
  topic: 'geometry',
  bands: ['g5-6', 'g7-8'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const side = rng.int(2, 6);
    const area = 6 * side * side;
    return {
      stemLatex: `The diagram shows a net of a cube. Each small square has side length $${side}$ cm. What is the surface area of the cube, in square centimetres?`,
      answerType: 'integer',
      answer: String(area),
      unitLabel: 'cm²',
      diagram: {
        type: 'cube_net',
        params: { labels: ['', '', '', '', '', ''] },
        caption: 'A six-square net folds into a cube.',
      },
      solutionLatex: `The net has $6$ squares, each of area $${side}^2 = ${side * side}$. The cube’s surface area is $6\\cdot ${side * side} = ${area}$ cm².`,
      difficulty: 3,
      subtopic: 'Nets and surface area',
      wrongs: wrongNumeric(area, [side ** 3, 4 * side * side, area / 6]),
    };
  },
};

const geoPrismVolume: Family = {
  id: 'geo-prism-volume',
  topic: 'geometry',
  bands: ['g7-8', 'g9-12'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const length = rng.int(2, 8);
    const width = rng.int(2, 6);
    const height = rng.int(2, 7);
    const volume = length * width * height;
    return {
      stemLatex: `A rectangular prism has length $${length}$ cm, width $${width}$ cm, and height $${height}$ cm. What is its volume, in cubic centimetres?`,
      answerType: 'integer',
      answer: String(volume),
      unitLabel: 'cm³',
      solutionLatex: `Volume of a rectangular prism is $lwh$: $${length}\\cdot ${width}\\cdot ${height} = ${volume}$ cm³.`,
      difficulty: 2,
      subtopic: 'Prism volume',
      wrongs: wrongNumeric(volume, [length + width + height, 2 * (length * width + width * height + height * length), length * width]),
    };
  },
};

const geoCylinderVolume: Family = {
  id: 'geo-cylinder-volume',
  topic: 'geometry',
  bands: ['g9-12'],
  difficulty: [3, 4],
  generate(rng): GenQuestion | null {
    const radius = rng.int(2, 6);
    const height = rng.int(2, 9);
    const coefficient = radius * radius * height;
    return {
      stemLatex: `A cylinder has radius $${radius}$ cm and height $${height}$ cm. What is its volume, in cubic centimetres? Give your answer in terms of $\\pi$.`,
      answerType: 'text',
      answer: `${coefficient}π`,
      aliases: [`${coefficient} pi`],
      solutionLatex: `The volume of a cylinder is $\\pi r^2h$: $\\pi\\cdot ${radius}^2\\cdot ${height} = ${coefficient}\\pi$ cm³.`,
      difficulty: 3,
      subtopic: 'Cylinder volume',
      wrongs: [`${2 * radius * height}π`, `${radius * height}π`, `${coefficient * 2}π`, String(coefficient)],
    };
  },
};

const geoPolygonInterior: Family = {
  id: 'geo-polygon-interior',
  topic: 'geometry',
  bands: ['g7-8'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const options = [3, 4, 5, 6, 8, 9, 10, 12];
    const n = rng.pick(options);
    const total = (n - 2) * 180;
    const each = total / n;
    const askTotal = rng.bool();
    return {
      stemLatex: askTotal
        ? `What is the sum of the interior angles of a polygon with $${n}$ sides, in degrees?`
        : `What is the measure of one interior angle of a regular $${n}$-gon, in degrees?`,
      answerType: 'integer',
      answer: String(askTotal ? total : each),
      unitLabel: '°',
      solutionLatex: `The interior angles of an $n$-gon sum to $(n-2)180^\\circ$. Here that is $((${n})-2)180 = ${total}^\\circ$. ${askTotal ? '' : `Each angle of the regular polygon is $${total}\\div ${n} = ${each}^\\circ$.`}`,
      difficulty: 3,
      subtopic: 'Polygon angles',
      trick: 'The interior-angle sum grows by $180^\\circ$ for each extra side.',
      wrongs: wrongNumeric(askTotal ? total : each, [n * 180, total / n, total]),
    };
  },
};

const geoExteriorAngle: Family = {
  id: 'geo-exterior-angle',
  topic: 'geometry',
  bands: ['g7-8', 'g9-12'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const options = [3, 4, 5, 6, 8, 9, 10, 12, 15];
    const n = rng.pick(options);
    const answer = 360 / n;
    if (!Number.isInteger(answer)) return null;
    return {
      stemLatex: `What is the measure of one exterior angle of a regular $${n}$-gon, in degrees?`,
      answerType: 'integer',
      answer: String(answer),
      unitLabel: '°',
      solutionLatex: `The exterior angles of any convex polygon sum to $360^\\circ$. For a regular $${n}$-gon, each is $360\\div ${n} = ${answer}^\\circ$.`,
      difficulty: 2,
      subtopic: 'Exterior angles',
      wrongs: wrongNumeric(answer, [180 - answer, 360, answer + 10]),
    };
  },
};

const geoSimilarArea: Family = {
  id: 'geo-similar-area',
  topic: 'geometry',
  bands: ['g9-12'],
  difficulty: [4, 4],
  generate(rng): GenQuestion | null {
    const k = rng.int(2, 4);
    const small = rng.int(3, 12);
    const large = small * k * k;
    return {
      stemLatex: `Two triangles are similar. The side lengths of the larger triangle are $${k}$ times those of the smaller triangle. If the smaller triangle has area $${small}$ cm², what is the area of the larger triangle, in square centimetres?`,
      answerType: 'integer',
      answer: String(large),
      unitLabel: 'cm²',
      solutionLatex: `Similar figures with linear scale factor $${k}$ have area scale factor $${k}^2 = ${k * k}$. The larger area is $${small}\\cdot ${k * k} = ${large}$ cm².`,
      difficulty: 4,
      subtopic: 'Similarity and area',
      trick: 'Lengths scale by $k$; areas scale by $k^2$; volumes by $k^3$.',
      wrongs: wrongNumeric(large, [small * k, small + k, small * k ** 3]),
    };
  },
};

const geoCoordinateDistance: Family = {
  id: 'geo-coordinate-distance',
  topic: 'geometry',
  bands: ['g7-8', 'g9-12'],
  difficulty: [3, 3],
  generate(rng): GenQuestion | null {
    const triples: [number, number, number][] = [
      [3, 4, 5],
      [6, 8, 10],
      [5, 12, 13],
    ];
    const [dx, dy, distance] = rng.pick(triples);
    const x1 = rng.int(-3, 3);
    const y1 = rng.int(-3, 3);
    const x2 = x1 + dx;
    const y2 = y1 + dy;
    return {
      stemLatex: `What is the distance between the points $(${x1}, ${y1})$ and $(${x2}, ${y2})$?`,
      answerType: 'integer',
      answer: String(distance),
      diagram: {
        type: 'coordinate_plane',
        params: {
          range: [Math.min(x1, y1, 0) - 1, Math.max(x2, y2, 0) + 1],
          points: [
            { x: x1, y: y1, label: 'A' },
            { x: x2, y: y2, label: 'B' },
          ],
          lines: [{ from: [x1, y1], to: [x2, y2] }],
        },
        caption: 'The segment between the two plotted points.',
      },
      solutionLatex: `The horizontal change is $${dx}$ and the vertical change is $${dy}$. By the distance formula, $\\sqrt{${dx}^2+${dy}^2} = \\sqrt{${dx * dx}+${dy * dy}} = ${distance}$.`,
      difficulty: 3,
      subtopic: 'Distance in the plane',
      wrongs: wrongNumeric(distance, [dx + dy, Math.abs(dx - dy), distance + 2]),
    };
  },
};

const geoMidpoint: Family = {
  id: 'geo-midpoint',
  topic: 'geometry',
  bands: ['g7-8', 'g9-12'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const x1 = rng.int(-6, 2) * 2;
    const y1 = rng.int(-6, 2) * 2;
    const x2 = x1 + rng.int(1, 5) * 2;
    const y2 = y1 + rng.int(1, 5) * 2;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    return {
      stemLatex: `What is the midpoint of the segment joining $(${x1}, ${y1})$ and $(${x2}, ${y2})$?`,
      answerType: 'text',
      answer: `(${mx},${my})`,
      aliases: [`${mx}, ${my}`, `${mx},${my}`],
      diagram: {
        type: 'coordinate_plane',
        params: {
          range: [Math.min(x1, y1) - 1, Math.max(x2, y2) + 1],
          points: [
            { x: x1, y: y1, label: 'A' },
            { x: x2, y: y2, label: 'B' },
            { x: mx, y: my, label: 'M' },
          ],
        },
        caption: 'M is the midpoint of AB.',
      },
      solutionLatex: `Average each coordinate: $\\left(\\frac{${x1}+${x2}}{2}, \\frac{${y1}+${y2}}{2}\\right) = (${mx}, ${my})$.`,
      difficulty: 2,
      subtopic: 'Midpoints',
      wrongs: [`(${x2 - x1},${y2 - y1})`, `(${-mx},${-my})`, `(${mx + 1},${my - 1})`, `(${x1 + x2},${y1 + y2})`],
    };
  },
};

const geoClockAngle: Family = {
  id: 'geo-clock-angle',
  topic: 'geometry',
  bands: ['g3-4', 'g5-6', 'g7-8'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const hour = rng.int(1, 12);
    const minute = rng.pick([0, 30]);
    const hourAngle = (hour % 12) * 30 + minute * 0.5;
    const minuteAngle = minute * 6;
    let diff = Math.abs(hourAngle - minuteAngle);
    if (diff > 180) diff = 360 - diff;
    const answer = diff;
    if (!Number.isInteger(answer) || answer === 0) return null;
    return {
      stemLatex: `What is the smaller angle between the hour and minute hands of a clock at $${hour}:${String(minute).padStart(2, '0')}$?`,
      answerType: 'integer',
      answer: String(answer),
      unitLabel: '°',
      diagram: {
        type: 'clock_face',
        params: { hour, minute },
        caption: `The clock reads ${hour}:${String(minute).padStart(2, '0')}.`,
      },
      solutionLatex: `The minute hand points at $${minute * 6}^\\circ$ from 12. The hour hand is at $${hour}\\cdot 30 + ${minute}\\cdot 0.5 = ${hourAngle}^\\circ$. The smaller difference is $${answer}^\\circ$.`,
      difficulty: 3,
      subtopic: 'Clock angles',
      trick: 'The hour hand moves $0.5^\\circ$ per minute, not just $30^\\circ$ per hour.',
      wrongs: wrongNumeric(answer, [Math.abs(hour * 30 - minute * 6), 180 - answer, 360 - answer]),
    };
  },
};

const geoAngleLine: Family = {
  id: 'geo-angle-line',
  topic: 'geometry',
  bands: ['g5-6', 'g7-8'],
  difficulty: [2, 2],
  generate(rng): GenQuestion | null {
    const angle = rng.int(35, 145);
    const other = 180 - angle;
    return {
      stemLatex: `Two angles lie on a straight line. One angle measures $${angle}^\\circ$. What is the measure of the other angle, in degrees?`,
      answerType: 'integer',
      answer: String(other),
      unitLabel: '°',
      solutionLatex: `Angles on a straight line sum to $180^\\circ$, so the other angle is $180 - ${angle} = ${other}^\\circ$.`,
      difficulty: 2,
      subtopic: 'Angles on a line',
      wrongs: wrongNumeric(other, [angle, 90, 360 - angle]),
    };
  },
};

const geoTriangleInequality: Family = {
  id: 'geo-triangle-inequality',
  topic: 'geometry',
  bands: ['g5-6', 'g7-8'],
  difficulty: [3, 4],
  generate(rng): GenQuestion | null {
    const a = rng.int(3, 12);
    const b = rng.int(3, 12);
    if (a === b) return null;
    const low = Math.abs(a - b);
    const high = a + b;
    const count = high - low - 1;
    return {
      stemLatex: `Two sides of a triangle have lengths $${a}$ cm and $${b}$ cm. How many different integer lengths are possible for the third side?`,
      answerType: 'integer',
      answer: String(count),
      solutionLatex: `The third side $c$ must satisfy $|${a}-${b}| < c < ${a}+${b}$, so $${low} < c < ${high}$. The integer values are $${low + 1}$ through $${high - 1}$, giving $${count}$ possibilities.`,
      difficulty: 4,
      subtopic: 'Triangle inequality',
      trick: 'The third side is strictly between the difference and the sum of the other two sides.',
      wrongs: wrongNumeric(count, [high - low, count + 1, count - 1]),
    };
  },
};

const geoCirclesTangent: Family = {
  id: 'geo-circles-tangent',
  topic: 'geometry',
  bands: ['g9-12'],
  difficulty: [3, 4],
  generate(rng): GenQuestion | null {
    const r1 = rng.int(2, 8);
    const r2 = rng.int(2, 8);
    const coefficient = 2 * (r1 + r2);
    return {
      stemLatex: `Two circles with radii $${r1}$ cm and $${r2}$ cm are externally tangent. What is the sum of their circumferences, in centimetres? Give your answer in terms of $\\pi$.`,
      answerType: 'text',
      answer: `${coefficient}π`,
      aliases: [`${coefficient} pi`],
      diagram: {
        type: 'circles_tangent',
        params: { r1, r2 },
        caption: 'The circles touch at exactly one point.',
      },
      solutionLatex: `The circumferences are $2\\pi(${r1})$ and $2\\pi(${r2})$. Their sum is $2\\pi(${r1}+${r2}) = ${coefficient}\\pi$ cm. The tangency point does not affect the circumferences.`,
      difficulty: 3,
      subtopic: 'Tangent circles',
      wrongs: [`${r1 + r2}π`, `${4 * (r1 + r2)}π`, `${coefficient}`, `${r1 * r2}π`],
    };
  },
};

const geoAreaScale: Family = {
  id: 'geo-area-scale',
  topic: 'geometry',
  bands: ['g7-8', 'g9-12'],
  difficulty: [2, 3],
  generate(rng): GenQuestion | null {
    const k = rng.int(2, 5);
    return {
      stemLatex: `Every side of a rectangle is multiplied by $${k}$. By what factor does the area increase?`,
      answerType: 'integer',
      answer: String(k * k),
      solutionLatex: `Area is a product of two lengths. Multiplying each length by $${k}$ multiplies the area by $${k}\\cdot ${k} = ${k * k}$.`,
      difficulty: 3,
      subtopic: 'Area scaling',
      trick: 'Linear scale factor $k$ multiplies area by $k^2$.',
      wrongs: wrongNumeric(k * k, [k, 2 * k, k ** 3]),
    };
  },
};

const geoRightAngles: Family = {
  id: 'geo-right-angles',
  topic: 'geometry',
  bands: ['g1-2', 'g3-4'],
  difficulty: [1, 1],
  generate(rng): GenQuestion | null {
    const shape = rng.pick(['rectangle', 'square']);
    return {
      stemLatex: `How many right angles does a ${shape} have?`,
      answerType: 'integer',
      answer: String(4),
      solutionLatex: `Every corner of a ${shape} is a right angle. A ${shape} has $4$ corners, so it has $4$ right angles.`,
      difficulty: 1,
      subtopic: 'Right angles',
      wrongs: wrongNumeric(4, [2, 3, 6]),
    };
  },
};

const geoShapeComparison: Family = {
  id: 'geo-shape-comparison',
  topic: 'geometry',
  bands: ['g1-2'],
  difficulty: [1, 1],
  generate(rng): GenQuestion | null {
    const shapes: [string, number][] = [
      ['triangle', 3],
      ['square', 4],
      ['pentagon', 5],
      ['hexagon', 6],
      ['heptagon', 7],
      ['octagon', 8],
    ];
    const [a, aSides] = rng.pick(shapes);
    const others = shapes.filter(([name]) => name !== a);
    const [b, bSides] = rng.pick(others);
    const winner = aSides > bSides ? a : b;
    const loser = winner === a ? b : a;
    const spareShapes = shapes
      .map(([name]) => name)
      .filter((name) => name !== winner && name !== loser)
      .slice(0, 2);
    return {
      stemLatex: `Which shape has more sides: ${a} or ${b}?`,
      answerType: 'text',
      answer: winner,
      solutionLatex: `A ${a} has $${aSides}$ sides and a ${b} has $${bSides}$ sides. The ${winner} has more sides.`,
      difficulty: 1,
      subtopic: 'Comparing shapes',
      wrongs: [loser, ...spareShapes, 'They have the same number of sides'],
    };
  },
};

const geoTileRows: Family = {
  id: 'geo-tile-rows',
  topic: 'geometry',
  bands: ['g1-2'],
  difficulty: [1, 1],
  generate(rng): GenQuestion | null {
    const rows = rng.int(2, 6);
    const cols = rng.int(2, 8);
    const answer = rows * cols;
    return {
      stemLatex: `A rectangular tray is made of $${rows}$ rows, with $${cols}$ unit squares in each row. How many unit squares are in the tray?`,
      answerType: 'integer',
      answer: String(answer),
      solutionLatex: `There are $${rows}$ rows of $${cols}$ squares: $${rows}\\times ${cols} = ${answer}$ unit squares.`,
      difficulty: 1,
      subtopic: 'Arrays and area',
      trick: 'A row-and-column array multiplies the two counts.',
      wrongs: wrongNumeric(answer, [rows + cols, answer + rows, answer - cols]),
    };
  },
};

export const geometryFamilies: Family[] = [
  geoShapeSides,
  geoLinesOfSymmetry,
  geoRightAngles,
  geoRectanglePerimeter,
  geoRectangleArea,
  geoRectMissingSide,
  geoSquareFromPerimeter,
  geoGridArea,
  geoGridPerimeter,
  geoCompositeArea,
  geoTriangleArea,
  geoTriangleAngles,
  geoIsosceles,
  geoPythagoreanHyp,
  geoPythagoreanLeg,
  geoCircleCircumference,
  geoCircleArea,
  geoSemicircleArea,
  geoTrapezoidArea,
  geoParallelogramArea,
  geoRhombusArea,
  geoCubeVolume,
  geoCubeSurface,
  geoCubeNetSurface,
  geoPrismVolume,
  geoCylinderVolume,
  geoPolygonInterior,
  geoExteriorAngle,
  geoSimilarArea,
  geoCoordinateDistance,
  geoMidpoint,
  geoClockAngle,
  geoAngleLine,
  geoTriangleInequality,
  geoCirclesTangent,
  geoAreaScale,
  geoShapeComparison,
  geoTileRows,
];
