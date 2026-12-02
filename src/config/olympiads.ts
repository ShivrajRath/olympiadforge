import type {
  Difficulty,
  GradeBand,
  OlympiadId,
  ScoringRule,
  TopicId,
} from '../types/exam';

export interface TierConfig {
  label: string;
  points: number;
  count: number;
}

export interface DivisionConfig {
  id: string;
  code: string;
  label: string;
  shortLabel: string;
  grades: string;
  bands: GradeBand[];
  questionCount: number;
  timeLimitMinutes: number;
  answerFormat: 'mcq5' | 'short';
  scoring: ScoringRule;
  tiers?: TierConfig[];
  difficultyBase: number;
  topicWeights: Record<TopicId, number>;
  printLayout: string;
}

export interface OlympiadConfig {
  id: OlympiadId;
  name: string;
  shortName: string;
  monogram: string;
  index: string;
  organizer: string;
  tagline: string;
  summary: string;
  about: string;
  formatLine: string;
  gradeLine: string;
  timeLine: string;
  scoringLine: string;
  rules: string[];
  instructions: string[];
  divisions: DivisionConfig[];
  printLayout: string;
  paperCode: string;
}

const BALANCED_TOPICS: Record<TopicId, number> = {
  'number-theory': 0.2,
  combinatorics: 0.2,
  geometry: 0.2,
  algebra: 0.2,
  logic: 0.2,
};

function topics(
  overrides: Partial<Record<TopicId, number>>,
): Record<TopicId, number> {
  return { ...BALANCED_TOPICS, ...overrides };
}

const MOEMS_INSTRUCTIONS = [
  'Calculators and reference materials are not permitted.',
  'Each problem is worth 1 point. There is no penalty for an incorrect answer.',
  'Answers may be integers, reduced fractions, or terminating decimals unless a problem states otherwise.',
  'Write only the final answer in the answer box. Work in the space provided beneath each problem.',
];

const KANGAROO_INSTRUCTIONS = [
  'You have 75 minutes to complete this paper. Calculators are not permitted.',
  'Each problem has exactly one correct choice among (A)–(E).',
  'Every student begins with a bonus equal to the number of problems on the paper.',
  'A correct answer earns 3, 4, or 5 points depending on the section; a wrong answer loses 1/4 point; a blank answer scores 0.',
];

const NOETIC_INSTRUCTIONS = [
  'You have 45 minutes. Calculators are not permitted.',
  'Each problem is worth 5 points; there is no penalty for an incorrect answer.',
  'Give an exact answer. Where a unit is printed after the blank, include the numerical value only.',
  'Show organized work in the space beside each problem; only the answer is graded.',
];

const AMC_INSTRUCTIONS = [
  'Calculators, phones, and reference materials are not permitted.',
  'Each problem has exactly one correct choice among (A)–(E).',
  'Mark your answers on the answer sheet. Do not leave stray marks on the bubble grid.',
  'For AMC 10/12 scoring, unanswered questions earn 1.5 points; wrong answers earn 0. AMC 8 scoring gives 1 point for a correct answer.',
];

const PURPLE_COMET_INSTRUCTIONS = [
  'This is a team paper. One answer sheet is submitted for the team.',
  'Give exact answers: integers, reduced fractions, or simplified radical expressions.',
  'Only the final answer is graded; no partial credit is awarded.',
  'Calculators, computers, and internet access are not permitted.',
];

const IMC_INSTRUCTIONS = [
  'You have 30 minutes. Calculators are not permitted.',
  'Problems are arranged in increasing order of difficulty.',
  'Each problem is worth 5 points; there is no penalty for an incorrect answer.',
  'Answers must be exact. Fractions should be reduced and radicals simplified.',
];

export const olympiadConfigs: OlympiadConfig[] = [
  {
    id: 'moems',
    name: 'Math Olympiads for Elementary & Middle Schools',
    shortName: 'MOEMS',
    monogram: 'M',
    index: '01',
    organizer: 'MOEMS-style practice',
    tagline: 'Five problems. Thirty minutes. Pure reasoning.',
    summary:
      'Short-answer olympiad sets in the classic MOEMS mould: five carefully layered problems, generous scratch space, and answers written in a right-hand column of boxes.',
    about:
      'MOEMS contests reward a clear written solution rather than test-taking tricks. Division E is aimed at grades 4–6 and Division M at grades 6–8; each five-problem set moves from an inviting opener to a problem that asks students to organize cases or work backwards.',
    formatLine: '5 short-answer problems',
    gradeLine: 'Grades 4–6 · Grades 6–8',
    timeLine: '30 minutes',
    scoringLine: '1 point each · 5 points maximum',
    rules: [
      'No calculators, notes, or reference sheets.',
      'Every problem is worth one point; nothing is deducted for a wrong answer.',
      'Acceptable answers are integers, reduced fractions, or terminating decimals.',
      'The final answer must be written in the answer box to be graded.',
    ],
    instructions: MOEMS_INSTRUCTIONS,
    divisions: [
      {
        id: 'div-e',
        code: 'E',
        label: 'Division E',
        shortLabel: 'Div E',
        grades: 'Grades 4–6',
        bands: ['g3-4', 'g5-6'],
        questionCount: 5,
        timeLimitMinutes: 30,
        answerFormat: 'short',
        scoring: { kind: 'points', perQuestion: 1 },
        difficultyBase: 1.9,
        topicWeights: topics({}),
        printLayout: 'moems',
      },
      {
        id: 'div-m',
        code: 'M',
        label: 'Division M',
        shortLabel: 'Div M',
        grades: 'Grades 6–8',
        bands: ['g5-6', 'g7-8'],
        questionCount: 5,
        timeLimitMinutes: 30,
        answerFormat: 'short',
        scoring: { kind: 'points', perQuestion: 1 },
        difficultyBase: 2.8,
        topicWeights: topics({}),
        printLayout: 'moems',
      },
    ],
    printLayout: 'moems',
    paperCode: 'MOEMS',
  },
  {
    id: 'math-kangaroo',
    name: 'Math Kangaroo',
    shortName: 'Math Kangaroo',
    monogram: 'K',
    index: '02',
    organizer: 'Kangaroo-style practice',
    tagline: 'Three tiers, five choices, one friendly challenge.',
    summary:
      'Six grade divisions with the familiar 3-, 4-, and 5-point sections, compact five-choice options, and diagrams printed inline with the problems.',
    about:
      'Math Kangaroo is built for broad participation: accessible opening problems, a middle section that rewards careful reading, and a final section where a clever invariant or a clean diagram saves minutes. Grades 1–4 answer 24 problems; grades 5–12 answer 30.',
    formatLine: '24 or 30 five-choice problems',
    gradeLine: 'Grades 1–12 · six divisions',
    timeLine: '75 minutes',
    scoringLine: '3 / 4 / 5 points by section · bonus equal to question count · −¼ for a wrong answer',
    rules: [
      'Every paper has exactly one correct choice per problem.',
      'A correct answer earns 3, 4, or 5 points depending on its section.',
      'A wrong answer costs 1/4 point; a blank answer costs nothing.',
      'Each student starts with a bonus equal to the number of problems on the paper.',
    ],
    instructions: KANGAROO_INSTRUCTIONS,
    divisions: [
      {
        id: 'grade-1-2',
        code: 'G12',
        label: 'Grades 1–2',
        shortLabel: 'Gr 1–2',
        grades: 'Grades 1–2',
        bands: ['g1-2'],
        questionCount: 24,
        timeLimitMinutes: 75,
        answerFormat: 'mcq5',
        scoring: { kind: 'kangaroo', wrong: -0.25, blank: 0, startingBonus: 24 },
        tiers: [
          { label: '3-Point Problems', points: 3, count: 8 },
          { label: '4-Point Problems', points: 4, count: 8 },
          { label: '5-Point Problems', points: 5, count: 8 },
        ],
        difficultyBase: 1.1,
        topicWeights: topics({ geometry: 0.25, logic: 0.15, 'number-theory': 0.2 }),
        printLayout: 'kangaroo',
      },
      {
        id: 'grade-3-4',
        code: 'G34',
        label: 'Grades 3–4',
        shortLabel: 'Gr 3–4',
        grades: 'Grades 3–4',
        bands: ['g3-4'],
        questionCount: 24,
        timeLimitMinutes: 75,
        answerFormat: 'mcq5',
        scoring: { kind: 'kangaroo', wrong: -0.25, blank: 0, startingBonus: 24 },
        tiers: [
          { label: '3-Point Problems', points: 3, count: 8 },
          { label: '4-Point Problems', points: 4, count: 8 },
          { label: '5-Point Problems', points: 5, count: 8 },
        ],
        difficultyBase: 1.8,
        topicWeights: topics({ geometry: 0.25, logic: 0.15, 'number-theory': 0.2 }),
        printLayout: 'kangaroo',
      },
      {
        id: 'grade-5-6',
        code: 'G56',
        label: 'Grades 5–6',
        shortLabel: 'Gr 5–6',
        grades: 'Grades 5–6',
        bands: ['g5-6'],
        questionCount: 30,
        timeLimitMinutes: 75,
        answerFormat: 'mcq5',
        scoring: { kind: 'kangaroo', wrong: -0.25, blank: 0, startingBonus: 30 },
        tiers: [
          { label: '3-Point Problems', points: 3, count: 10 },
          { label: '4-Point Problems', points: 4, count: 10 },
          { label: '5-Point Problems', points: 5, count: 10 },
        ],
        difficultyBase: 2.3,
        topicWeights: topics({ geometry: 0.25, logic: 0.15, 'number-theory': 0.2 }),
        printLayout: 'kangaroo',
      },
      {
        id: 'grade-7-8',
        code: 'G78',
        label: 'Grades 7–8',
        shortLabel: 'Gr 7–8',
        grades: 'Grades 7–8',
        bands: ['g7-8'],
        questionCount: 30,
        timeLimitMinutes: 75,
        answerFormat: 'mcq5',
        scoring: { kind: 'kangaroo', wrong: -0.25, blank: 0, startingBonus: 30 },
        tiers: [
          { label: '3-Point Problems', points: 3, count: 10 },
          { label: '4-Point Problems', points: 4, count: 10 },
          { label: '5-Point Problems', points: 5, count: 10 },
        ],
        difficultyBase: 2.8,
        topicWeights: topics({ geometry: 0.25, logic: 0.15, 'number-theory': 0.2 }),
        printLayout: 'kangaroo',
      },
      {
        id: 'grade-9-10',
        code: 'G910',
        label: 'Grades 9–10',
        shortLabel: 'Gr 9–10',
        grades: 'Grades 9–10',
        bands: ['g9-12'],
        questionCount: 30,
        timeLimitMinutes: 75,
        answerFormat: 'mcq5',
        scoring: { kind: 'kangaroo', wrong: -0.25, blank: 0, startingBonus: 30 },
        tiers: [
          { label: '3-Point Problems', points: 3, count: 10 },
          { label: '4-Point Problems', points: 4, count: 10 },
          { label: '5-Point Problems', points: 5, count: 10 },
        ],
        difficultyBase: 3.3,
        topicWeights: topics({ geometry: 0.25, logic: 0.15, 'number-theory': 0.2 }),
        printLayout: 'kangaroo',
      },
      {
        id: 'grade-11-12',
        code: 'G1112',
        label: 'Grades 11–12',
        shortLabel: 'Gr 11–12',
        grades: 'Grades 11–12',
        bands: ['g9-12'],
        questionCount: 30,
        timeLimitMinutes: 75,
        answerFormat: 'mcq5',
        scoring: { kind: 'kangaroo', wrong: -0.25, blank: 0, startingBonus: 30 },
        tiers: [
          { label: '3-Point Problems', points: 3, count: 10 },
          { label: '4-Point Problems', points: 4, count: 10 },
          { label: '5-Point Problems', points: 5, count: 10 },
        ],
        difficultyBase: 3.9,
        topicWeights: topics({ geometry: 0.25, logic: 0.15, 'number-theory': 0.2 }),
        printLayout: 'kangaroo',
      },
    ],
    printLayout: 'kangaroo',
    paperCode: 'KANGAROO',
  },
  {
    id: 'noetic',
    name: 'Noetic Learning Math Contest',
    shortName: 'Noetic',
    monogram: 'N',
    index: '03',
    organizer: 'Noetic-style practice',
    tagline: 'Twenty problems, explicit units, elegant arithmetic.',
    summary:
      'Seven grade-level papers with five-point problems, formal student/team headers, and underlined answer blanks that name the unit.',
    about:
      'The Noetic Learning Math Contest emphasizes careful arithmetic and clear communication. Papers are organised by individual grade, and each answer blank is followed by the requested unit, so a student must both compute and interpret the result.',
    formatLine: '20 short-answer problems',
    gradeLine: 'Grades 2–8 · seven papers',
    timeLine: '45 minutes',
    scoringLine: '5 points each · 100 points maximum',
    rules: [
      'No calculators or reference materials.',
      'Each problem is worth five points; wrong answers are not penalised.',
      'Only the numerical value belongs on the blank; the unit is already printed.',
      'Answers should be exact unless a problem asks for an approximation.',
    ],
    instructions: NOETIC_INSTRUCTIONS,
    divisions: [
      {
        id: 'grade-2',
        code: 'G2',
        label: 'Grade 2',
        shortLabel: 'Gr 2',
        grades: 'Grade 2',
        bands: ['g1-2'],
        questionCount: 20,
        timeLimitMinutes: 45,
        answerFormat: 'short',
        scoring: { kind: 'points', perQuestion: 5 },
        difficultyBase: 1.2,
        topicWeights: topics({}),
        printLayout: 'noetic',
      },
      {
        id: 'grade-3',
        code: 'G3',
        label: 'Grade 3',
        shortLabel: 'Gr 3',
        grades: 'Grade 3',
        bands: ['g3-4'],
        questionCount: 20,
        timeLimitMinutes: 45,
        answerFormat: 'short',
        scoring: { kind: 'points', perQuestion: 5 },
        difficultyBase: 1.7,
        topicWeights: topics({}),
        printLayout: 'noetic',
      },
      {
        id: 'grade-4',
        code: 'G4',
        label: 'Grade 4',
        shortLabel: 'Gr 4',
        grades: 'Grade 4',
        bands: ['g3-4'],
        questionCount: 20,
        timeLimitMinutes: 45,
        answerFormat: 'short',
        scoring: { kind: 'points', perQuestion: 5 },
        difficultyBase: 2.1,
        topicWeights: topics({}),
        printLayout: 'noetic',
      },
      {
        id: 'grade-5',
        code: 'G5',
        label: 'Grade 5',
        shortLabel: 'Gr 5',
        grades: 'Grade 5',
        bands: ['g5-6'],
        questionCount: 20,
        timeLimitMinutes: 45,
        answerFormat: 'short',
        scoring: { kind: 'points', perQuestion: 5 },
        difficultyBase: 2.4,
        topicWeights: topics({}),
        printLayout: 'noetic',
      },
      {
        id: 'grade-6',
        code: 'G6',
        label: 'Grade 6',
        shortLabel: 'Gr 6',
        grades: 'Grade 6',
        bands: ['g5-6'],
        questionCount: 20,
        timeLimitMinutes: 45,
        answerFormat: 'short',
        scoring: { kind: 'points', perQuestion: 5 },
        difficultyBase: 2.8,
        topicWeights: topics({}),
        printLayout: 'noetic',
      },
      {
        id: 'grade-7',
        code: 'G7',
        label: 'Grade 7',
        shortLabel: 'Gr 7',
        grades: 'Grade 7',
        bands: ['g7-8'],
        questionCount: 20,
        timeLimitMinutes: 45,
        answerFormat: 'short',
        scoring: { kind: 'points', perQuestion: 5 },
        difficultyBase: 3.1,
        topicWeights: topics({}),
        printLayout: 'noetic',
      },
      {
        id: 'grade-8',
        code: 'G8',
        label: 'Grade 8',
        shortLabel: 'Gr 8',
        grades: 'Grade 8',
        bands: ['g7-8'],
        questionCount: 20,
        timeLimitMinutes: 45,
        answerFormat: 'short',
        scoring: { kind: 'points', perQuestion: 5 },
        difficultyBase: 3.4,
        topicWeights: topics({}),
        printLayout: 'noetic',
      },
    ],
    printLayout: 'noetic',
    paperCode: 'NOETIC',
  },
  {
    id: 'amc',
    name: 'AMC 8 / 10 / 12',
    shortName: 'AMC',
    monogram: 'A',
    index: '04',
    organizer: 'MAA-style practice',
    tagline: 'The classic twenty-five-problem ladder.',
    summary:
      'The familiar MAA two-column booklet: a formal cover rules box, twenty-five escalating problems, five-choice answers, and an optional OMR bubble sheet.',
    about:
      'The AMC family is the benchmark American mathematics competition. AMC 8 is a forty-minute, one-point paper for grade 8 and below; AMC 10 and AMC 12 are seventy-five-minute papers scored 6 points correct, 1.5 blank, 0 wrong.',
    formatLine: '25 five-choice problems',
    gradeLine: 'AMC 8 · AMC 10 · AMC 12',
    timeLine: '40 minutes (AMC 8) · 75 minutes (AMC 10/12)',
    scoringLine: 'AMC 8: 1 point correct · AMC 10/12: 6 correct, 1.5 blank, 0 wrong',
    rules: [
      'No calculators, phones, or reference materials.',
      'Every problem has exactly one correct five-choice answer.',
      'On AMC 10/12, a blank answer earns 1.5 points and a wrong answer earns 0.',
      'On AMC 8, only correct answers earn points.',
    ],
    instructions: AMC_INSTRUCTIONS,
    divisions: [
      {
        id: 'amc-8',
        code: '8',
        label: 'AMC 8',
        shortLabel: 'AMC 8',
        grades: 'Grade 8 & below',
        bands: ['g5-6', 'g7-8'],
        questionCount: 25,
        timeLimitMinutes: 40,
        answerFormat: 'mcq5',
        scoring: { kind: 'amc', correct: 1, blank: 0, wrong: 0 },
        difficultyBase: 2,
        topicWeights: topics({
          'number-theory': 0.2,
          combinatorics: 0.2,
          geometry: 0.28,
          algebra: 0.2,
          logic: 0.12,
        }),
        printLayout: 'amc',
      },
      {
        id: 'amc-10',
        code: '10',
        label: 'AMC 10',
        shortLabel: 'AMC 10',
        grades: 'Grades 9–10',
        bands: ['g7-8', 'g9-12'],
        questionCount: 25,
        timeLimitMinutes: 75,
        answerFormat: 'mcq5',
        scoring: { kind: 'amc', correct: 6, blank: 1.5, wrong: 0 },
        difficultyBase: 3.1,
        topicWeights: topics({
          'number-theory': 0.2,
          combinatorics: 0.2,
          geometry: 0.28,
          algebra: 0.2,
          logic: 0.12,
        }),
        printLayout: 'amc',
      },
      {
        id: 'amc-12',
        code: '12',
        label: 'AMC 12',
        shortLabel: 'AMC 12',
        grades: 'Grades 11–12',
        bands: ['g9-12'],
        questionCount: 25,
        timeLimitMinutes: 75,
        answerFormat: 'mcq5',
        scoring: { kind: 'amc', correct: 6, blank: 1.5, wrong: 0 },
        difficultyBase: 3.8,
        topicWeights: topics({
          'number-theory': 0.2,
          combinatorics: 0.2,
          geometry: 0.28,
          algebra: 0.2,
          logic: 0.12,
        }),
        printLayout: 'amc',
      },
    ],
    printLayout: 'amc',
    paperCode: 'AMC',
  },
  {
    id: 'purple-comet',
    name: 'Purple Comet! Math Meet',
    shortName: 'Purple Comet',
    monogram: 'P',
    index: '05',
    organizer: 'Purple Comet-style practice',
    tagline: 'A team paper with exact answers and no partial credit.',
    summary:
      'Team-style papers with a formal masthead for team name, coach, and school, a crisp numbered problem list, and a separate summary answer grid.',
    about:
      'Purple Comet is a team competition: middle-school teams answer twenty problems in sixty minutes, high-school teams answer thirty in ninety. Answers are exact integers, fractions, or simplified radicals, and a single summary grid is submitted.',
    formatLine: '20 (MS) or 30 (HS) short-answer problems',
    gradeLine: 'Middle School · High School',
    timeLine: '60 minutes (MS) · 90 minutes (HS)',
    scoringLine: '5 points each · 100 (MS) / 150 (HS) points maximum',
    rules: [
      'Teams may divide the problems but submit one answer grid.',
      'Answers must be exact and fully simplified.',
      'No partial credit is awarded for incomplete reasoning.',
      'Calculators, computers, and internet access are not permitted.',
    ],
    instructions: PURPLE_COMET_INSTRUCTIONS,
    divisions: [
      {
        id: 'ms',
        code: 'MS',
        label: 'Middle School',
        shortLabel: 'MS',
        grades: 'Grades 6–8',
        bands: ['g5-6', 'g7-8'],
        questionCount: 20,
        timeLimitMinutes: 60,
        answerFormat: 'short',
        scoring: { kind: 'points', perQuestion: 5 },
        difficultyBase: 3,
        topicWeights: topics({}),
        printLayout: 'purple-comet',
      },
      {
        id: 'hs',
        code: 'HS',
        label: 'High School',
        shortLabel: 'HS',
        grades: 'Grades 9–12',
        bands: ['g9-12'],
        questionCount: 30,
        timeLimitMinutes: 90,
        answerFormat: 'short',
        scoring: { kind: 'points', perQuestion: 5 },
        difficultyBase: 3.9,
        topicWeights: topics({}),
        printLayout: 'purple-comet',
      },
    ],
    printLayout: 'purple-comet',
    paperCode: 'PURPLE',
  },
  {
    id: 'imc',
    name: 'International Math Contest',
    shortName: 'IMC',
    monogram: 'I',
    index: '06',
    organizer: 'IMC-style practice',
    tagline: 'Twenty problems, nine grades, one brisk half hour.',
    summary:
      'Nine grade-level papers with a boxed grade badge, right-aligned answer boxes, and clear progressive tier markers.',
    about:
      'The International Math Contest offers a short, focused paper for each grade from 3 to 11. Twenty problems in thirty minutes rewards fluency: number sense, mental geometry, and the confidence to move on when a problem resists.',
    formatLine: '20 short-answer problems',
    gradeLine: 'Grades 3–11 · nine papers',
    timeLine: '30 minutes',
    scoringLine: '5 points each · 100 points maximum',
    rules: [
      'No calculators or reference materials.',
      'Each problem is worth five points; nothing is subtracted for an error.',
      'Answers must be exact; fractions should be reduced.',
      'Problems are ordered by increasing difficulty.',
    ],
    instructions: IMC_INSTRUCTIONS,
    divisions: [
      {
        id: 'grade-3',
        code: 'G3',
        label: 'Grade 3',
        shortLabel: 'Gr 3',
        grades: 'Grade 3',
        bands: ['g3-4'],
        questionCount: 20,
        timeLimitMinutes: 30,
        answerFormat: 'short',
        scoring: { kind: 'points', perQuestion: 5 },
        difficultyBase: 1.6,
        topicWeights: topics({}),
        printLayout: 'imc',
      },
      {
        id: 'grade-4',
        code: 'G4',
        label: 'Grade 4',
        shortLabel: 'Gr 4',
        grades: 'Grade 4',
        bands: ['g3-4'],
        questionCount: 20,
        timeLimitMinutes: 30,
        answerFormat: 'short',
        scoring: { kind: 'points', perQuestion: 5 },
        difficultyBase: 2,
        topicWeights: topics({}),
        printLayout: 'imc',
      },
      {
        id: 'grade-5',
        code: 'G5',
        label: 'Grade 5',
        shortLabel: 'Gr 5',
        grades: 'Grade 5',
        bands: ['g5-6'],
        questionCount: 20,
        timeLimitMinutes: 30,
        answerFormat: 'short',
        scoring: { kind: 'points', perQuestion: 5 },
        difficultyBase: 2.3,
        topicWeights: topics({}),
        printLayout: 'imc',
      },
      {
        id: 'grade-6',
        code: 'G6',
        label: 'Grade 6',
        shortLabel: 'Gr 6',
        grades: 'Grade 6',
        bands: ['g5-6'],
        questionCount: 20,
        timeLimitMinutes: 30,
        answerFormat: 'short',
        scoring: { kind: 'points', perQuestion: 5 },
        difficultyBase: 2.7,
        topicWeights: topics({}),
        printLayout: 'imc',
      },
      {
        id: 'grade-7',
        code: 'G7',
        label: 'Grade 7',
        shortLabel: 'Gr 7',
        grades: 'Grade 7',
        bands: ['g7-8'],
        questionCount: 20,
        timeLimitMinutes: 30,
        answerFormat: 'short',
        scoring: { kind: 'points', perQuestion: 5 },
        difficultyBase: 3,
        topicWeights: topics({}),
        printLayout: 'imc',
      },
      {
        id: 'grade-8',
        code: 'G8',
        label: 'Grade 8',
        shortLabel: 'Gr 8',
        grades: 'Grade 8',
        bands: ['g7-8'],
        questionCount: 20,
        timeLimitMinutes: 30,
        answerFormat: 'short',
        scoring: { kind: 'points', perQuestion: 5 },
        difficultyBase: 3.3,
        topicWeights: topics({}),
        printLayout: 'imc',
      },
      {
        id: 'grade-9',
        code: 'G9',
        label: 'Grade 9',
        shortLabel: 'Gr 9',
        grades: 'Grade 9',
        bands: ['g9-12'],
        questionCount: 20,
        timeLimitMinutes: 30,
        answerFormat: 'short',
        scoring: { kind: 'points', perQuestion: 5 },
        difficultyBase: 3.5,
        topicWeights: topics({}),
        printLayout: 'imc',
      },
      {
        id: 'grade-10',
        code: 'G10',
        label: 'Grade 10',
        shortLabel: 'Gr 10',
        grades: 'Grade 10',
        bands: ['g9-12'],
        questionCount: 20,
        timeLimitMinutes: 30,
        answerFormat: 'short',
        scoring: { kind: 'points', perQuestion: 5 },
        difficultyBase: 3.8,
        topicWeights: topics({}),
        printLayout: 'imc',
      },
      {
        id: 'grade-11',
        code: 'G11',
        label: 'Grade 11',
        shortLabel: 'Gr 11',
        grades: 'Grade 11',
        bands: ['g9-12'],
        questionCount: 20,
        timeLimitMinutes: 30,
        answerFormat: 'short',
        scoring: { kind: 'points', perQuestion: 5 },
        difficultyBase: 4.1,
        topicWeights: topics({}),
        printLayout: 'imc',
      },
    ],
    printLayout: 'imc',
    paperCode: 'IMC',
  },
];

export const olympiadById = new Map<OlympiadId, OlympiadConfig>(
  olympiadConfigs.map((o) => [o.id, o]),
);

export function getOlympiad(id: string): OlympiadConfig | undefined {
  return olympiadById.get(id as OlympiadId);
}

export function getDivision(
  olympiad: OlympiadConfig,
  divisionId: string,
): DivisionConfig | undefined {
  return olympiad.divisions.find((d) => d.id === divisionId);
}

export function divisionQuestionPoints(division: DivisionConfig): number[] {
  if (division.tiers) {
    return division.tiers.flatMap((t) => Array<number>(t.count).fill(t.points));
  }
  const per =
    division.scoring.kind === 'points'
      ? division.scoring.perQuestion
      : division.scoring.kind === 'amc'
        ? division.scoring.correct
        : 1;
  return Array<number>(division.questionCount).fill(per);
}

export function divisionScoreMaximum(division: DivisionConfig): number {
  const points = divisionQuestionPoints(division).reduce((a, b) => a + b, 0);
  const bonus = division.scoring.kind === 'kangaroo' ? division.scoring.startingBonus : 0;
  return points + bonus;
}

export function allDivisionEntries(): {
  olympiad: OlympiadConfig;
  division: DivisionConfig;
}[] {
  return olympiadConfigs.flatMap((olympiad) =>
    olympiad.divisions.map((division) => ({ olympiad, division })),
  );
}

export const gradeBands: {
  id: GradeBand;
  label: string;
  grades: string;
  short: string;
}[] = [
  { id: 'g1-2', label: 'Grades 1–2', grades: 'Early elementary', short: '1–2' },
  { id: 'g3-4', label: 'Grades 3–4', grades: 'Upper elementary', short: '3–4' },
  { id: 'g5-6', label: 'Grades 5–6', grades: 'Middle school', short: '5–6' },
  { id: 'g7-8', label: 'Grades 7–8', grades: 'Junior high', short: '7–8' },
  { id: 'g9-12', label: 'Grades 9–12', grades: 'High school', short: '9–12' },
];

export const topicIds = [
  'number-theory',
  'combinatorics',
  'geometry',
  'algebra',
  'logic',
] as const;

export const topicMeta: Record<
  TopicId,
  { label: string; short: string; blurb: string }
> = {
  'number-theory': {
    label: 'Number Theory',
    short: 'Number Theory',
    blurb: 'Divisibility, primes, gcd and lcm, remainders, and digit patterns.',
  },
  combinatorics: {
    label: 'Combinatorics & Probability',
    short: 'Combinatorics',
    blurb: 'Counting principles, casework, Venn diagrams, and careful probability.',
  },
  geometry: {
    label: 'Geometry & Spatial Reasoning',
    short: 'Geometry',
    blurb: 'Area, angle chasing, Pythagoras, circles, coordinates, and solids.',
  },
  algebra: {
    label: 'Algebra & Patterns',
    short: 'Algebra',
    blurb: 'Sequences, equations, ratios, percent, rates, and algebraic structure.',
  },
  logic: {
    label: 'Logic & Problem Solving',
    short: 'Logic',
    blurb: 'Parity, invariants, working backwards, deduction, and the pigeonhole principle.',
  },
};

export const difficultyLabels: Record<Difficulty, string> = {
  1: 'Gentle',
  2: 'Approachable',
  3: 'Balanced',
  4: 'Demanding',
  5: 'Olympiad',
};
