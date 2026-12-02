export type OlympiadId =
  | 'moems'
  | 'math-kangaroo'
  | 'noetic'
  | 'amc'
  | 'purple-comet'
  | 'imc'
  | 'forge';

export type GradeBand = 'g1-2' | 'g3-4' | 'g5-6' | 'g7-8' | 'g9-12';

export type TopicId =
  | 'number-theory'
  | 'combinatorics'
  | 'geometry'
  | 'algebra'
  | 'logic';

export type AnswerType = 'mcq5' | 'integer' | 'fraction' | 'decimal' | 'text';

export type Difficulty = 1 | 2 | 3 | 4 | 5;

export interface DiagramSpec {
  type:
    | 'grid_shaded'
    | 'polygon_angles'
    | 'circles_tangent'
    | 'number_line'
    | 'venn_2'
    | 'venn_3'
    | 'clock_face'
    | 'bar_chart'
    | 'cube_net'
    | 'coordinate_plane'
    | 'balance_scale';
  params: Record<string, unknown>; // Deterministic SVG renderer parameters
  caption?: string;
}

export interface Question {
  id: string;
  number: number;
  points: number;
  difficulty: Difficulty;
  topic: TopicId;
  subtopic: string;
  stemLatex: string; // Supports inline $...$ and display $$...$$
  diagram?: DiagramSpec;
  answerType: AnswerType;
  choices?: [string, string, string, string, string]; // For mcq5: A, B, C, D, E
  correctAnswer: string; // Canonical answer (e.g., "B", "42", "3/7")
  acceptedAliases?: string[]; // Equivalent forms (e.g., ["0.75", "3/4"])
  unitLabel?: string; // For Noetic/MOEMS (e.g., "cm²", "marbles")
  solutionLatex: string; // Step-by-step pedagogical solution
  olympiadTrick?: string; // Short "Key Insight / Shortcut" callout
}

export type ScoringRule =
  | { kind: 'points'; perQuestion: number }
  | { kind: 'amc'; correct: number; blank: number; wrong: number }
  | { kind: 'kangaroo'; wrong: number; blank: number; startingBonus: number };

export interface ExamPaper {
  id: string;
  olympiadId: OlympiadId;
  gradeId: string;
  paperNumber: number;
  title: string;
  divisionLabel: string;
  gradeLabel: string;
  timeLimitMinutes: number;
  totalPoints: number;
  difficulty: Difficulty;
  seed: string;
  answerFormat: 'mcq5' | 'short';
  scoring: ScoringRule;
  instructions: string[];
  questions: Question[];
}

export interface PaperSummary {
  id: string;
  number: number;
  title: string;
  difficulty: Difficulty;
  totalPoints: number;
  questionCount: number;
  estimatedMinutes: number;
  topicCounts: Record<TopicId, number>;
}

export interface DivisionSummary {
  id: string;
  label: string;
  grades: string;
  bands: GradeBand[];
  questionCount: number;
  timeLimitMinutes: number;
  totalPoints: number;
  answerFormat: 'mcq5' | 'short';
  paperCount: number;
  papers: PaperSummary[];
}

export interface OlympiadSummary {
  id: OlympiadId;
  name: string;
  shortName: string;
  divisions: DivisionSummary[];
}

export interface TheoryModuleSummary {
  id: string;
  topic: TopicId;
  title: string;
  tagline: string;
  readingMinutes: number;
  formulaCount: number;
  exampleCount: number;
  practiceCount: number;
}

export interface TheoryBandSummary {
  id: GradeBand;
  label: string;
  grades: string;
  modules: TheoryModuleSummary[];
}

export interface PracticeSummary {
  gradeBand: GradeBand;
  topic: TopicId;
  count: number;
  file: string;
}

export interface DataManifest {
  site: string;
  version: string;
  edition: string;
  generatedAt: string;
  counts: {
    olympiads: number;
    divisions: number;
    papers: number;
    questions: number;
    theoryModules: number;
    practiceProblems: number;
  };
  olympiads: OlympiadSummary[];
  theory: {
    gradeBands: TheoryBandSummary[];
  };
  practice: PracticeSummary[];
}

export interface TheorySection {
  heading: string;
  body: string[];
}

export interface FormulaEntry {
  label: string;
  latex: string;
  note?: string;
}

export interface WorkedExample {
  promptLatex: string;
  hints: [string, string];
  solutionLatex: string;
  trick?: string;
}

export interface TheoryModule {
  id: string;
  gradeBand: GradeBand;
  topic: TopicId;
  title: string;
  tagline: string;
  readingMinutes: number;
  overview: string;
  sections: TheorySection[];
  formulas: FormulaEntry[];
  examples: WorkedExample[];
  pitfalls: string[];
}

export interface PracticeBank {
  gradeBand: GradeBand;
  topic: TopicId;
  problems: Question[];
}

export interface AttemptItem {
  questionId: string;
  response: string;
  correct: boolean;
}

export interface TopicResult {
  correct: number;
  total: number;
}

export interface UserAttempt {
  id: string;
  paperId: string;
  olympiadId: OlympiadId;
  gradeId: string;
  paperNumber: number;
  paperTitle: string;
  completedAt: string;
  score: number;
  maxScore: number;
  correctCount: number;
  wrongCount: number;
  blankCount: number;
  totalQuestions: number;
  elapsedSeconds?: number;
  byTopic: Record<TopicId, TopicResult>;
  responses: AttemptItem[];
}

export interface ProgressExport {
  app: string;
  version: 1;
  exportedAt: string;
  attempts: UserAttempt[];
  scratchpads: Record<string, string>;
  drills: Record<string, { attempted: number; correct: number; bestStreak: number }>;
}
