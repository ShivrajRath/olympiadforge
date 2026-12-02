import type {
  Difficulty,
  ExamPaper,
  GradeBand,
  OlympiadId,
  PracticeBank,
  Question,
  TopicId,
} from '../types/exam';
import type { DivisionConfig, OlympiadConfig } from '../config/olympiads';
import {
  divisionQuestionPoints,
  getDivision,
  getOlympiad,
  gradeBands,
  olympiadConfigs,
  topicIds,
} from '../config/olympiads';
import { site } from '../config/site';
import { loadPaper, loadPracticeBank } from './data';
import { choiceLetters } from './answers';
import { makeSeed, normalizeSeed, seededRng } from './rng';
import type { RNG } from './rng';

export type ForgeMode = 'official' | 'custom';
export type ForgeFormat = 'mcq5' | 'short' | 'mixed';
export type ForgeVariant = 'mcq5' | 'short';

export interface ForgeRequest {
  mode: ForgeMode;
  seed: string;
  olympiadId: string;
  gradeId: string;
  gradeBand: GradeBand;
  topics: TopicId[];
  difficultyMin: Difficulty;
  difficultyMax: Difficulty;
  count: number;
  format: ForgeFormat;
}

export interface ForgedPaper {
  paper: ExamPaper;
  olympiad: OlympiadConfig;
  division: DivisionConfig;
  request: ForgeRequest;
}

const DEFAULT_TOPICS: TopicId[] = [...topicIds];
const COUNT_MIN = 5;
const COUNT_MAX = 30;
const DIFFICULTY_MIN = 1;
const DIFFICULTY_MAX = 5;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function asDifficulty(value: number): Difficulty {
  return clamp(Math.round(value), DIFFICULTY_MIN, DIFFICULTY_MAX) as Difficulty;
}

function asTopic(value: string): TopicId | null {
  return (topicIds as readonly string[]).includes(value) ? (value as TopicId) : null;
}

function parseTopics(raw: string | null): TopicId[] {
  if (!raw) return DEFAULT_TOPICS;
  const parsed = raw
    .split(',')
    .map((value) => asTopic(value.trim()))
    .filter((value): value is TopicId => value !== null);
  return parsed.length > 0 ? [...new Set(parsed)] : DEFAULT_TOPICS;
}

function defaultOlympiad(): OlympiadConfig {
  return olympiadConfigs[0] as OlympiadConfig;
}

export function defaultForgeRequest(): ForgeRequest {
  const olympiad = defaultOlympiad();
  const division = olympiad.divisions[0] as DivisionConfig;
  return {
    mode: 'official',
    seed: 'FORGE-DEMO',
    olympiadId: olympiad.id,
    gradeId: division.id,
    gradeBand: 'g5-6',
    topics: DEFAULT_TOPICS,
    difficultyMin: 1,
    difficultyMax: 5,
    count: 10,
    format: 'mixed',
  };
}

export function parseForgeParams(params: URLSearchParams): ForgeRequest {
  const mode: ForgeMode = params.get('mode') === 'custom' ? 'custom' : 'official';
  const rawSeed = params.get('seed')?.trim() ?? '';
  const seed = rawSeed ? normalizeSeed(rawSeed) : 'FORGE-DEMO';

  const requestedOlympiad = getOlympiad(params.get('olympiad') ?? '');
  const olympiad = requestedOlympiad ?? defaultOlympiad();
  const requestedDivision = getDivision(olympiad, params.get('grade') ?? '');
  const division = requestedDivision ?? (olympiad.divisions[0] as DivisionConfig);

  const rawBand = params.get('band') ?? '';
  const band = gradeBands.some((item) => item.id === rawBand)
    ? (rawBand as GradeBand)
    : 'g5-6';

  const rawMin = Number(params.get('min') ?? '1');
  const rawMax = Number(params.get('max') ?? '5');
  const difficultyMin = asDifficulty(Number.isFinite(rawMin) ? rawMin : 1);
  const difficultyMax = asDifficulty(Number.isFinite(rawMax) ? rawMax : 5);

  const rawCount = Number(params.get('count') ?? '10');
  const count = clamp(Number.isFinite(rawCount) ? Math.round(rawCount) : 10, COUNT_MIN, COUNT_MAX);

  const rawFormat = params.get('format');
  const format: ForgeFormat =
    rawFormat === 'mcq5' || rawFormat === 'short' ? rawFormat : 'mixed';

  return {
    mode,
    seed,
    olympiadId: olympiad.id,
    gradeId: division.id,
    gradeBand: band,
    topics: parseTopics(params.get('topics')),
    difficultyMin: Math.min(difficultyMin, difficultyMax) as Difficulty,
    difficultyMax: Math.max(difficultyMin, difficultyMax) as Difficulty,
    count,
    format,
  };
}

export function forgeSearchParams(request: ForgeRequest): URLSearchParams {
  const params = new URLSearchParams();
  params.set('mode', request.mode);
  params.set('seed', request.seed);
  if (request.mode === 'official') {
    params.set('olympiad', request.olympiadId);
    params.set('grade', request.gradeId);
  } else {
    params.set('band', request.gradeBand);
    params.set('topics', request.topics.join(','));
    params.set('min', String(request.difficultyMin));
    params.set('max', String(request.difficultyMax));
    params.set('count', String(request.count));
    params.set('format', request.format);
  }
  return params;
}

export function forgePath(request: ForgeRequest): string {
  return `/generated?${forgeSearchParams(request).toString()}`;
}

export function seedPrefix(request: ForgeRequest): string {
  if (request.mode === 'official') {
    const olympiad = getOlympiad(request.olympiadId) ?? defaultOlympiad();
    const division = getDivision(olympiad, request.gradeId) ?? olympiad.divisions[0];
    const prefix = `${olympiad.paperCode}-${division?.code ?? ''}`
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, '')
      .slice(0, 12);
    return prefix || 'FORGE';
  }
  return 'FORGE';
}

export function freshSeed(request: ForgeRequest): string {
  return makeSeed(seedPrefix(request));
}

function detectAnswerType(answer: string): Question['answerType'] {
  if (/^-?\d+$/.test(answer.trim())) return 'integer';
  if (/^-?\d+\/\d+$/.test(answer.trim())) return 'fraction';
  if (/^-?\d+(?:\.\d+)?$/.test(answer.trim())) return 'decimal';
  return 'text';
}

function cloneQuestion(question: Question): Question {
  return {
    ...question,
    choices: question.choices ? ([...question.choices] as Question['choices']) : undefined,
    acceptedAliases: question.acceptedAliases ? [...question.acceptedAliases] : undefined,
  };
}

/** Turn a multiple-choice item into a short-answer item using its correct choice. */
function asShort(question: Question): Question | null {
  if (question.answerType !== 'mcq5') {
    const copy = cloneQuestion(question);
    copy.choices = undefined;
    return copy;
  }
  if (!question.choices) return null;
  const index = choiceLetters.indexOf(
    question.correctAnswer.trim().toUpperCase() as (typeof choiceLetters)[number],
  );
  const answer = index >= 0 ? question.choices[index] : undefined;
  if (!answer) return null;
  const copy = cloneQuestion(question);
  copy.answerType = detectAnswerType(answer);
  copy.choices = undefined;
  copy.correctAnswer = answer.trim();
  copy.acceptedAliases = undefined;
  copy.unitLabel = undefined;
  return copy;
}

function numericDistractors(value: number): string[] {
  return [value + 1, value - 1, value + 2, value * 2, value / 2, value + 10]
    .filter((item) => Number.isFinite(item) && item !== value)
    .map((item) => (Number.isInteger(item) ? String(item) : String(Number(item.toFixed(3)))));
}

function piDistractors(answer: string): string[] {
  const match = answer.match(/^(-?\d+(?:\.\d+)?)π$/);
  if (!match) return [];
  const coefficient = Number(match[1]);
  return [coefficient + 1, coefficient - 1, coefficient * 2, coefficient / 2, coefficient + 3]
    .filter((item) => Number.isFinite(item) && item !== coefficient && item > 0)
    .map((item) => `${Number(item.toFixed(3))}π`);
}

function fractionDistractors(answer: string): string[] {
  const match = answer.match(/^(-?\d+)\/(\d+)$/);
  if (!match) return [];
  const numerator = Number(match[1]);
  const denominator = Number(match[2]);
  return [
    `${numerator + 1}/${denominator}`,
    `${numerator - 1}/${denominator}`,
    `${numerator}/${denominator + 1}`,
    `${numerator * 2}/${denominator}`,
    `${numerator}/${Math.max(1, denominator - 1)}`,
  ];
}

function radicalDistractors(answer: string): string[] {
  const match = answer.match(/^(-?\d+(?:\.\d+)?)(?:sqrt|√)(\d+)$/i);
  if (!match) return [];
  const coefficient = Number(match[1]);
  const radicand = match[2];
  return [coefficient + 1, coefficient - 1, coefficient * 2, coefficient + 2]
    .filter((item) => Number.isFinite(item) && item !== coefficient)
    .map((item) => `${Number(item.toFixed(3))}sqrt${radicand}`);
}

function textDistractorVocabulary(answer: string): string[] {
  const normalized = answer.trim().toLowerCase();
  if (normalized === 'odd' || normalized === 'even') {
    return ['odd', 'even', 'Both', 'Neither'];
  }
  if (normalized === 'white' || normalized === 'black') {
    return ['white', 'black', 'It depends on the route', 'Neither colour'];
  }
  return [];
}

function isNumericLike(value: string): boolean {
  return (
    Number.isFinite(Number(value)) ||
    /^-?\d+\/\d+$/.test(value) ||
    /^-?\d+(?:\.\d+)?π$/.test(value) ||
    /^-?\d+(?:\.\d+)?(?:sqrt|√)\d+$/i.test(value)
  );
}

/** Turn a short-answer item into a five-choice item when the answer supports it. */
function asMcq(question: Question, answerPool: string[] = []): Question | null {
  if (question.answerType === 'mcq5' && question.choices) {
    const copy = cloneQuestion(question);
    return copy;
  }
  const answer = question.correctAnswer.trim();
  if (!answer) return null;
  const numericAnswer = isNumericLike(answer);
  const extras = numericAnswer
    ? [
        ...piDistractors(answer),
        ...fractionDistractors(answer),
        ...radicalDistractors(answer),
        ...numericDistractors(Number(answer)),
      ]
    : [...textDistractorVocabulary(answer), ...answerPool.filter((item) => !isNumericLike(item))];
  const candidates = [...new Set([answer, ...extras])].filter(
    (item) => item.length > 0 && item !== 'NaN',
  );
  if (!numericAnswer && candidates.length < 5) {
    for (const fallback of [
      'Cannot be determined',
      'None of these',
      'Not enough information',
      'All of these',
    ]) {
      if (!candidates.includes(fallback)) candidates.push(fallback);
    }
  }
  if (candidates.length < 5) return null;
  const rng = seededRng(question.id, 'mcq-choices');
  const distractors = rng.sample(candidates.filter((item) => item !== answer), 4);
  const choices = rng.shuffle([answer, ...distractors]);
  const correctIndex = choices.indexOf(answer);
  if (correctIndex < 0) return null;
  const copy = cloneQuestion(question);
  copy.answerType = 'mcq5';
  copy.choices = choices as [string, string, string, string, string];
  copy.correctAnswer = choiceLetters[correctIndex] as string;
  copy.acceptedAliases = undefined;
  copy.unitLabel = undefined;
  return copy;
}

interface PoolItem {
  key: string;
  topic: TopicId;
  difficulty: Difficulty;
  short: Question | null;
  mcq: Question | null;
}

function buildPoolItem(bankQuestion: Question, source: string, answerPool: string[]): PoolItem {
  return {
    key: `${source}:${bankQuestion.id}`,
    topic: bankQuestion.topic,
    difficulty: bankQuestion.difficulty,
    short: asShort(bankQuestion),
    mcq: asMcq(bankQuestion, answerPool),
  };
}

type VariantPools = Record<ForgeVariant, Map<TopicId, PoolItem[]>>;

function removeFromPools(pools: VariantPools, key: string): void {
  for (const variant of ['short', 'mcq5'] as const) {
    const byTopic = pools[variant];
    for (const topic of topicIds) {
      const list = byTopic.get(topic);
      if (!list) continue;
      const index = list.findIndex((item) => item.key === key);
      if (index >= 0) list.splice(index, 1);
    }
  }
}

function pickForSlot(
  pools: VariantPools,
  variant: ForgeVariant,
  topic: TopicId,
  target: number,
  rng: RNG,
  difficultyRange?: [Difficulty, Difficulty],
): PoolItem | null {
  const list = pools[variant].get(topic) ?? [];
  if (list.length === 0) return null;
  let available = list;
  if (difficultyRange) {
    const [low, high] = difficultyRange;
    const inRange = list.filter((item) => item.difficulty >= low && item.difficulty <= high);
    if (inRange.length > 0) available = inRange;
  }
  const ordered = [...available].sort(
    (a, b) => Math.abs(a.difficulty - target) - Math.abs(b.difficulty - target),
  );
  const near = ordered.slice(0, Math.min(4, ordered.length));
  const chosen = rng.pick(near);
  removeFromPools(pools, chosen.key);
  return chosen;
}

function allocateTopics(
  weights: Record<TopicId, number>,
  count: number,
  rng: RNG,
): TopicId[] {
  const exact = topicIds.map((topic) => ({
    topic,
    value: Math.max(0, weights[topic] ?? 0) * count,
  }));
  const quotas = exact.map((entry) => ({
    topic: entry.topic,
    value: Math.floor(entry.value),
    remainder: entry.value - Math.floor(entry.value),
  }));
  let assigned = quotas.reduce((sum, entry) => sum + entry.value, 0);
  const ordered = [...quotas].sort(
    (a, b) => b.remainder - a.remainder || a.topic.localeCompare(b.topic),
  );
  let cursor = 0;
  while (assigned < count) {
    const entry = ordered[cursor % ordered.length];
    if (entry) {
      entry.value += 1;
      assigned += 1;
    }
    cursor += 1;
  }
  const list = quotas.flatMap((entry) => Array<TopicId>(entry.value).fill(entry.topic));
  while (list.length < count) list.push(rng.pick(topicIds));
  return rng.shuffle(list.slice(0, count));
}

function paperIdFor(request: ForgeRequest): string {
  return `forge-${request.seed.toLowerCase()}`;
}

function finalizeQuestion(
  template: Question,
  paperId: string,
  number: number,
  points: number,
  topic: TopicId,
): Question {
  const copy = cloneQuestion(template);
  copy.id = `${paperId}-q${String(number).padStart(2, '0')}`;
  copy.number = number;
  copy.points = points;
  copy.topic = topic;
  return copy;
}

function averageDifficulty(questions: Question[]): Difficulty {
  if (questions.length === 0) return 1;
  const value = questions.reduce((sum, question) => sum + question.difficulty, 0) / questions.length;
  return asDifficulty(value);
}

async function loadBanks(bands: GradeBand[], topics: TopicId[]): Promise<PracticeBank[]> {
  const keys = new Map<string, Promise<PracticeBank>>();
  for (const band of bands) {
    for (const topic of topics) {
      const key = `${band}:${topic}`;
      if (!keys.has(key)) keys.set(key, loadPracticeBank(band, topic));
    }
  }
  return Promise.all([...keys.values()]);
}

function preparePoolsFromQuestions(entries: { question: Question; source: string }[]): VariantPools {
  const pools: VariantPools = {
    short: new Map(topicIds.map((topic) => [topic, []])),
    mcq5: new Map(topicIds.map((topic) => [topic, []])),
  };
  const answerPools = new Map<string, string[]>();
  for (const { question } of entries) {
    if (question.answerType === 'mcq5') continue;
    const key = `${question.topic}:${question.subtopic}`;
    const list = answerPools.get(key) ?? [];
    if (!list.includes(question.correctAnswer)) list.push(question.correctAnswer);
    answerPools.set(key, list);
  }
  const seenStems = new Set<string>();
  for (const { question, source } of entries) {
    const stem = question.stemLatex.replace(/\s+/g, ' ').trim();
    if (seenStems.has(stem)) continue;
    seenStems.add(stem);
    const key = `${question.topic}:${question.subtopic}`;
    const item = buildPoolItem(question, source, answerPools.get(key) ?? []);
    if (item.short) pools.short.get(item.topic)?.push(item);
    if (item.mcq) pools.mcq5.get(item.topic)?.push(item);
  }
  return pools;
}

function preparePools(banks: PracticeBank[]): VariantPools {
  return preparePoolsFromQuestions(
    banks.flatMap((bank) =>
      bank.problems.map((question) => ({ question, source: `practice:${bank.gradeBand}` })),
    ),
  );
}

async function loadOfficialPools(
  olympiad: OlympiadConfig,
  division: DivisionConfig,
): Promise<VariantPools> {
  const paperNumbers = Array.from({ length: 10 }, (_, index) => index + 1);
  const [papers, banks] = await Promise.all([
    Promise.all(paperNumbers.map((number) => loadPaper(olympiad.id, division.id, number))),
    loadBanks(division.bands, [...topicIds]),
  ]);
  return preparePoolsFromQuestions([
    ...papers.flatMap((paper) =>
      paper.questions.map((question) => ({ question, source: `paper:${paper.id}` })),
    ),
    ...banks.flatMap((bank) =>
      bank.problems.map((question) => ({ question, source: `practice:${bank.gradeBand}` })),
    ),
  ]);
}

function customContext(request: ForgeRequest): {
  olympiad: OlympiadConfig;
  division: DivisionConfig;
} {
  const band = gradeBands.find((item) => item.id === request.gradeBand) ?? gradeBands[2];
  const weights = Object.fromEntries(
    topicIds.map((topic) => [topic, request.topics.includes(topic) ? 1 / request.topics.length : 0]),
  ) as Record<TopicId, number>;
  const answerFormat = request.format === 'mcq5' ? 'mcq5' : 'short';
  const division: DivisionConfig = {
    id: 'custom',
    code: 'F',
    label: `${band.label} · Custom`,
    shortLabel: 'Custom',
    grades: band.label,
    bands: [band.id],
    questionCount: request.count,
    timeLimitMinutes: Math.max(20, request.count * 2),
    answerFormat,
    scoring: { kind: 'points', perQuestion: 1 },
    difficultyBase: (request.difficultyMin + request.difficultyMax) / 2,
    topicWeights: weights,
    printLayout: answerFormat === 'mcq5' ? 'amc' : 'noetic',
  };
  const olympiad: OlympiadConfig = {
    id: 'forge' as OlympiadId,
    name: 'Exam Forge',
    shortName: 'Forge',
    monogram: 'F',
    index: '07',
    organizer: site.name,
    tagline: 'A deterministic worksheet built from a shareable seed.',
    summary:
      `Custom worksheets assembled from the ${site.name} practice banks. The seed, topics, difficulty range, question count, and answer format are encoded in the URL, so the same link always reproduces the same paper.`,
    about: 'A custom worksheet for focused practice.',
    formatLine: `${request.count} custom problems`,
    gradeLine: band.label,
    timeLine: `${Math.max(20, request.count * 2)} minutes suggested`,
    scoringLine: '1 point per problem',
    rules: [
      'Answers are graded exactly; fractions should be reduced.',
      'For multiple-choice problems, exactly one choice is correct.',
      'This is an original practice worksheet, not an official contest paper.',
    ],
    instructions: [
      'Answer each problem in the space provided.',
      'Give exact answers unless the problem asks for an approximation.',
      'The seed printed on the cover reproduces this exact paper.',
    ],
    divisions: [division],
    printLayout: division.printLayout,
    paperCode: 'FORGE',
  };
  return { olympiad, division };
}

function officialContext(request: ForgeRequest): {
  olympiad: OlympiadConfig;
  division: DivisionConfig;
} {
  const olympiad = getOlympiad(request.olympiadId) ?? defaultOlympiad();
  const division = getDivision(olympiad, request.gradeId) ?? (olympiad.divisions[0] as DivisionConfig);
  return { olympiad, division };
}

function buildOfficialPaper(
  request: ForgeRequest,
  olympiad: OlympiadConfig,
  division: DivisionConfig,
  pools: VariantPools,
): ExamPaper {
  const rng = seededRng(request.seed, 'official', olympiad.id, division.id);
  const points = divisionQuestionPoints(division);
  const topics = allocateTopics(division.topicWeights, points.length, rng);
  const variant: ForgeVariant = division.answerFormat === 'mcq5' ? 'mcq5' : 'short';
  const paperId = paperIdFor(request);
  const questions: Question[] = [];

  for (let index = 0; index < points.length; index += 1) {
    const span = Math.max(1, points.length - 1);
    const target = division.difficultyBase + (index / span - 0.35) * 1.7;
    const topic = topics[index] as TopicId;
    const item = pickForSlot(pools, variant, topic, target, rng);
    if (!item) {
      throw new Error(
        `The seed ${request.seed} could not fill problem ${index + 1} (${topic}) from the available banks.`,
      );
    }
    const template = variant === 'mcq5' ? item.mcq : item.short;
    if (!template) {
      throw new Error(`The seed ${request.seed} found no ${variant} template for ${topic}.`);
    }
    questions.push(finalizeQuestion(template, paperId, index + 1, points[index] as number, topic));
  }

  return {
    id: paperId,
    olympiadId: olympiad.id,
    gradeId: division.id,
    paperNumber: 0,
    title: `${olympiad.shortName} · Seeded Paper`,
    divisionLabel: division.label,
    gradeLabel: division.grades,
    timeLimitMinutes: division.timeLimitMinutes,
    totalPoints: questions.reduce((sum, question) => sum + question.points, 0),
    difficulty: averageDifficulty(questions),
    seed: request.seed,
    answerFormat: division.answerFormat,
    scoring: division.scoring,
    instructions: olympiad.instructions,
    questions,
  };
}

function buildCustomPaper(
  request: ForgeRequest,
  olympiad: OlympiadConfig,
  division: DivisionConfig,
  pools: VariantPools,
): ExamPaper {
  const rng = seededRng(request.seed, 'custom', request.gradeBand, request.topics.join(','));
  const paperId = paperIdFor(request);
  const questions: Question[] = [];
  const sequence = rng.shuffle(
    Array.from({ length: request.count }, (_, index) => request.topics[index % request.topics.length] as TopicId),
  );
  const range: [Difficulty, Difficulty] = [request.difficultyMin, request.difficultyMax];

  for (let index = 0; index < sequence.length; index += 1) {
    const topic = sequence[index] as TopicId;
    const variant: ForgeVariant =
      request.format === 'mixed' ? (index % 2 === 0 ? 'short' : 'mcq5') : request.format;
    const target = rng.int(request.difficultyMin, request.difficultyMax);
    const item = pickForSlot(pools, variant, topic, target, rng, range);
    if (!item) {
      throw new Error(
        `The seed ${request.seed} could not fill problem ${index + 1} (${topic}, ${variant}). Try another seed or fewer questions.`,
      );
    }
    const template = variant === 'mcq5' ? item.mcq : item.short;
    if (!template) {
      throw new Error(`The seed ${request.seed} found no ${variant} template for ${topic}.`);
    }
    questions.push(finalizeQuestion(template, paperId, index + 1, 1, topic));
  }

  return {
    id: paperId,
    olympiadId: 'forge',
    gradeId: 'custom',
    paperNumber: 0,
    title: 'Custom Worksheet',
    divisionLabel: division.label,
    gradeLabel: division.grades,
    timeLimitMinutes: division.timeLimitMinutes,
    totalPoints: questions.length,
    difficulty: averageDifficulty(questions),
    seed: request.seed,
    answerFormat: division.answerFormat,
    scoring: division.scoring,
    instructions: olympiad.instructions,
    questions,
  };
}

export async function loadForgedPaper(request: ForgeRequest): Promise<ForgedPaper> {
  const { olympiad, division } =
    request.mode === 'custom' ? customContext(request) : officialContext(request);
  const bands = request.mode === 'custom' ? [request.gradeBand] : division.bands;
  const topics = request.mode === 'custom' ? request.topics : [...topicIds];
  const pools =
    request.mode === 'custom'
      ? preparePools(await loadBanks(bands, topics))
      : await loadOfficialPools(olympiad, division);

  const paper =
    request.mode === 'custom'
      ? buildCustomPaper(request, olympiad, division, pools)
      : buildOfficialPaper(request, olympiad, division, pools);

  return { paper, olympiad, division, request };
}

export function formatForgeChoice(value: ForgeFormat): string {
  if (value === 'mcq5') return 'Multiple choice (A–E)';
  if (value === 'short') return 'Short answer';
  return 'Mixed';
}
