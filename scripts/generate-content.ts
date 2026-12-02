import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import katex from 'katex';
import type {
  AnswerType,
  DataManifest,
  Difficulty,
  ExamPaper,
  GradeBand,
  PaperSummary,
  PracticeBank,
  Question,
  TheoryModule,
  TheoryModuleSummary,
  TopicId,
} from '../src/types/exam';
import type { DivisionConfig, OlympiadConfig } from '../src/config/olympiads';
import {
  divisionQuestionPoints,
  divisionScoreMaximum,
  gradeBands,
  olympiadConfigs,
  topicIds,
} from '../src/config/olympiads';
import { site } from '../src/config/site';
import { seededRng } from '../src/lib/rng';
import type { RNG } from '../src/lib/rng';
import { splitMath } from '../src/lib/latexSegments';
import { allFamilies } from './generators';
import { validateCryptarithmText } from './generators/cryptarithm';
import type { Family, GenQuestion } from './generators';
import { theoryModules } from './content/theory';

const DATA_DIR = join(process.cwd(), 'public', 'data');
const GENERATOR_VERSION = '1.0.0';
const PRACTICE_SIZE = 30;
const DIAGRAM_TYPES = new Set([
  'grid_shaded',
  'polygon_angles',
  'circles_tangent',
  'number_line',
  'venn_2',
  'venn_3',
  'clock_face',
  'bar_chart',
  'cube_net',
  'coordinate_plane',
  'balance_scale',
]);

type ChoiceTuple = [string, string, string, string, string];

interface Slot {
  points: number;
  targetDifficulty: Difficulty;
  topic: TopicId;
  indexInTier: number;
  tierCount: number;
}

const errors: string[] = [];
const warnings: string[] = [];

function fail(message: string): void {
  errors.push(message);
}

function warn(message: string): void {
  warnings.push(message);
}

function clampDifficulty(value: number): Difficulty {
  return Math.min(5, Math.max(1, Math.round(value))) as Difficulty;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function validateMixedLatex(label: string, text: string): void {
  const segments = splitMath(text);
  if (segments.length === 0) {
    fail(`${label}: empty text`);
    return;
  }
  for (const segment of segments) {
    if (segment.type === 'text') continue;
    try {
      katex.renderToString(segment.value, {
        displayMode: segment.type === 'display',
        throwOnError: true,
        strict: false,
        trust: false,
      });
    } catch (error) {
      fail(`${label}: invalid KaTeX in ${segment.type} math — ${String(error).slice(0, 160)}`);
    }
  }
}

function validateRawLatex(label: string, latex: string): void {
  if (!latex.trim()) {
    fail(`${label}: empty formula`);
    return;
  }
  try {
    katex.renderToString(latex, {
      displayMode: true,
      throwOnError: true,
      strict: false,
      trust: false,
    });
  } catch (error) {
    fail(`${label}: invalid formula — ${String(error).slice(0, 160)}`);
  }
}

function isValidAnswer(type: AnswerType, value: string): boolean {
  if (!value.trim()) return false;
  if (type === 'integer') return /^-?\d+$/.test(value);
  if (type === 'fraction') {
    const match = value.match(/^(-?\d+)\/(\d+)$/);
    if (!match) return false;
    const n = Number(match[1]);
    const d = Number(match[2]);
    if (d <= 0 || !Number.isInteger(n)) return false;
    let a = Math.abs(n);
    let b = d;
    while (b !== 0) {
      [a, b] = [b, a % b];
    }
    return a === 1;
  }
  if (type === 'decimal') return /^-?\d+(?:\.\d+)?$/.test(value);
  return value.trim().length > 0;
}

function parseRational(value: string): number | null {
  const text = value.trim().replace(/\s+/g, '');
  const fraction = text.match(/^(-?\d+)\/(\d+)$/);
  if (fraction) {
    const n = Number(fraction[1]);
    const d = Number(fraction[2]);
    return d === 0 ? null : n / d;
  }
  if (/^-?\d+(?:\.\d+)?$/.test(text)) return Number(text);
  return null;
}

function addChoice(values: string[], seen: Set<string>, raw: unknown): void {
  if (raw === undefined || raw === null) return;
  const value = String(raw).trim();
  if (!value) return;
  const key = value.toLowerCase().replace(/\s+/g, '').replace(/π/g, 'pi');
  if (seen.has(key)) return;
  seen.add(key);
  values.push(value);
}

function buildChoices(
  question: GenQuestion,
  rng: RNG,
): { choices: ChoiceTuple; correctAnswer: string } | null {
  const answer = question.answer.trim();
  const values: string[] = [];
  const seen = new Set<string>();
  addChoice(values, seen, answer);
  for (const wrong of question.wrongs ?? []) addChoice(values, seen, wrong);

  const pi = answer.match(/^(-?\d+)π$/);
  if (pi) {
    const coefficient = Number(pi[1]);
    for (const value of [coefficient + 1, coefficient - 1, coefficient + 2, coefficient * 2, coefficient / 2]) {
      if (Number.isFinite(value) && value > 0) addChoice(values, seen, `${value}π`);
    }
  } else {
    const fraction = answer.match(/^(-?\d+)\/(\d+)$/);
    if (fraction) {
      const n = Number(fraction[1]);
      const d = Number(fraction[2]);
      for (const value of [`${n + 1}/${d}`, `${n - 1}/${d}`, `${n}/${d + 1}`, `${n * 2}/${d}`, `${n}/${Math.max(1, d - 1)}`]) {
        addChoice(values, seen, value);
      }
    } else {
      const numeric = parseRational(answer);
      if (numeric !== null) {
        for (const value of [
          numeric + 1,
          numeric - 1,
          numeric + 2,
          numeric * 2,
          numeric / 2,
          numeric + 10,
        ]) {
          if (Number.isFinite(value)) {
            addChoice(values, seen, Number.isInteger(value) ? String(value) : String(Number(value.toFixed(3))));
          }
        }
      }
    }
  }

  // Prefer genuine numerical/structural distractors. Generic options are a
  // last resort only when a text answer cannot supply four plausible wrong
  // values; a five-choice paper should test the mathematics, not test-taking
  // vocabulary.
  const realDistractors = values.filter((value) => value !== answer);
  if (realDistractors.length < 4) {
    for (const filler of ['None of these', 'Cannot be determined', 'All of these', 'Not enough information']) {
      addChoice(values, seen, filler);
      if (values.filter((value) => value !== answer).length >= 4) break;
    }
  }

  const distractors = values.filter((value) => value !== answer);
  if (distractors.length < 4) return null;
  const selected = [answer, ...rng.sample(distractors, 4)];
  const shuffled = rng.shuffle(selected);
  const correctIndex = shuffled.indexOf(answer);
  if (correctIndex < 0) return null;
  const letters = ['A', 'B', 'C', 'D', 'E'];
  return {
    choices: shuffled as ChoiceTuple,
    correctAnswer: letters[correctIndex] as string,
  };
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
  const ordered = [...quotas].sort((a, b) => b.remainder - a.remainder || a.topic.localeCompare(b.topic));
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
  return rng.shuffle(list);
}

function buildSlots(division: DivisionConfig, rng: RNG): Slot[] {
  const points = divisionQuestionPoints(division);
  const topics = allocateTopics(division.topicWeights, division.questionCount, rng);
  const tierCounters = new Map<number, number>();
  return points.map((pointValue, index) => {
    const tier = division.tiers?.find((item) => item.points === pointValue);
    const within = tierCounters.get(pointValue) ?? 0;
    tierCounters.set(pointValue, within + 1);
    let target: number;
    if (tier) {
      const span = Math.max(1, tier.count - 1);
      target = division.difficultyBase + (pointValue - 4) * 0.9 + (within / span) * 0.7;
    } else {
      const span = Math.max(1, division.questionCount - 1);
      target = division.difficultyBase + ((index / span) - 0.35) * 1.7;
    }
    return {
      points: pointValue,
      targetDifficulty: clampDifficulty(target),
      topic: topics[index] as TopicId,
      indexInTier: within,
      tierCount: tier?.count ?? division.questionCount,
    };
  });
}

const bandDifficulty: Record<GradeBand, number> = {
  'g1-2': 1,
  'g3-4': 2,
  'g5-6': 2.7,
  'g7-8': 3.4,
  'g9-12': 4.2,
};

function candidateBands(family: Family, division: DivisionConfig, target: number): GradeBand[] {
  return family.bands
    .filter((band) => division.bands.includes(band))
    .sort((a, b) => Math.abs(bandDifficulty[a] - target) - Math.abs(bandDifficulty[b] - target));
}

function familyMatchesDifficulty(family: Family, target: number): boolean {
  const [low, high] = family.difficulty;
  return target >= low - 1 && target <= high + 1;
}

function generateInto(
  families: Family[],
  band: GradeBand,
  target: number,
  rng: RNG,
): GenQuestion | null {
  const matching = families.filter((family) => familyMatchesDifficulty(family, target));
  const pool = matching.length > 0 ? matching : families;
  const family = rng.pick(pool);
  try {
    return family.generate(rng, band, target);
  } catch (error) {
    warn(`family ${family.id} threw: ${String(error).slice(0, 180)}`);
    return null;
  }
}

function inferNoeticUnit(generated: GenQuestion): string | undefined {
  if (generated.unitLabel) return generated.unitLabel;
  const numericText = /^-?\d+(?:\.\d+)?(?:π|sqrt\d+|°)?$/.test(generated.answer.trim());
  if (generated.answerType === 'text' && !numericText) return undefined;
  const stem = generated.stemLatex.toLowerCase();
  const asks = stem.match(/\bhow many\s+([a-z]+)/)?.[1];
  if (asks) {
    if (/^hours?$/.test(asks)) return 'hours';
    if (/^minutes?$/.test(asks)) return 'minutes';
    if (/^seconds?$/.test(asks)) return 'seconds';
    if (/^days?$/.test(asks)) return 'days';
    if (/^kilomet(?:er|re)s?$|^km$/.test(asks)) return 'km';
    if (/^centimet(?:er|re)s?$|^cm$/.test(asks)) return 'cm';
    if (/^met(?:er|re)s?$|^m$/.test(asks)) return 'm';
    if (/^degrees?$/.test(asks)) return 'degrees';
    if (/^ways?$|^outfits?$|^orders?$|^arrangements?$|^committees?$|^paths?$/.test(asks)) return 'ways';
    if (/^divisors?$/.test(asks)) return 'divisors';
    if (/^factors?$/.test(asks)) return 'factors';
    if (/^primes?$/.test(asks)) return 'primes';
    if (/^integers?$/.test(asks)) return 'integers';
    if (/^students?$|^children$|^people$/.test(asks)) return 'students';
    if (/^apples?$|^oranges?$|^cards?$|^marbles?$|^stickers?$|^pencils?$|^books?$|^coins?$|^buttons?$|^shells?$|^erasers?$/.test(asks)) {
      return asks.endsWith('s') ? asks : `${asks}s`;
    }
  }
  if (/\bhow long\b/.test(stem) && /\bhours?\b/.test(stem)) return 'hours';
  if (/\bin\s+square\s+(?:centimet(?:er|re)s?|cm)\b/.test(stem)) return 'cm²';
  if (/\bin\s+(?:centimet(?:er|re)s?|cm)\b/.test(stem)) return 'cm';
  if (/\bin\s+(?:kilomet(?:er|re)s?|km)\b/.test(stem)) return 'km';
  if (/\bin\s+(?:square units?|unit squares?)\b/.test(stem)) return 'square units';
  if (/\barea\b|\bsquare units?\b|\bunit squares?\b/.test(stem)) {
    return /\bcm\b|centimet/.test(stem) ? 'cm²' : 'square units';
  }
  if (/\bvolume\b|\bcubic\b/.test(stem)) return 'cubic units';
  if (/\bperimeter\b|\blength\b|\bwidth\b|\bheight\b|\bradius\b|\bdiameter\b/.test(stem)) {
    return /\bcentimet|\bcm\b/.test(stem) ? 'cm' : 'units';
  }
  if (/\bdollars?\b|\bcost\b|\bprice\b/.test(stem)) return 'dollars';
  if (/\bcents?\b/.test(stem)) return 'cents';
  if (/\bdegrees?\b|\bangle\b/.test(stem)) return 'degrees';
  if (/\bways?\b|\boutfits?\b|\borders?\b|\barrangements?\b|\bcommittees?\b|\bpaths?\b/.test(stem)) return 'ways';
  if (/\bdivisors?\b/.test(stem)) return 'divisors';
  if (/\bfactors?\b/.test(stem)) return 'factors';
  if (/\bprimes?\b/.test(stem)) return 'primes';
  if (/\bintegers?\b/.test(stem)) return 'integers';
  if (/\bremainder\b/.test(stem)) return 'remainder';
  if (/\bsum\b/.test(stem)) return 'sum';
  if (/\bproduct\b/.test(stem)) return 'product';
  if (/\bstudents?\b|\bchildren\b|\bpeople\b/.test(stem)) return 'students';
  if (/\bapples?\b|\boranges?\b|\bcand(?:y|ies)\b|\bcards?\b|\bmarbles?\b|\bstickers?\b|\bpencils?\b|\bbooks?\b|\bcoins?\b|\bbuttons?\b|\bshells?\b|\berasers?\b/.test(stem)) {
    const noun = stem.match(/\b(apples?|oranges?|cand(?:y|ies)|cards?|marbles?|stickers?|pencils?|books?|coins?|buttons?|shells?|erasers?)\b/)?.[0];
    if (noun) return noun.endsWith('s') ? noun : `${noun}s`;
  }
  if (/\bhow many\b/.test(stem)) return 'units';
  return undefined;
}

function makePaper(
  olympiad: OlympiadConfig,
  division: DivisionConfig,
  paperNumber: number,
  reservedStems: ReadonlySet<string> = new Set(),
  reservedCryptStems: ReadonlySet<string> = new Set(),
): ExamPaper {
  const seed = `${olympiad.paperCode}-${division.code}-${pad2(paperNumber)}`;
  const rng = seededRng(site.name, GENERATOR_VERSION, olympiad.id, division.id, paperNumber, 'paper');
  const slots = buildSlots(division, rng);
  const seenStems = new Set([...reservedStems, ...reservedCryptStems]);
  const questions: Question[] = [];
  const paperId = `${olympiad.id}-${division.id}-paper-${pad2(paperNumber)}`;
  // A contest family marked requiredIn appears exactly once per paper. Put it
  // last, then reuse the slot of its matching topic so topic quotas stay intact.
  const requiredFamily = allFamilies.find(
    (family) =>
      family.requiredIn?.includes(olympiad.id) &&
      (!family.olympiads || family.olympiads.includes(olympiad.id)) &&
      family.bands.some((band) => division.bands.includes(band)),
  );
  let forcedSlotIndex = -1;
  if (requiredFamily) {
    const sourceIndex = slots.findIndex((slot) => slot.topic === requiredFamily.topic);
    if (sourceIndex < 0) {
      throw new Error(
        `Required family ${requiredFamily.id} needs a ${requiredFamily.topic} slot in ${olympiad.id}/${division.id}.`,
      );
    }
    const lastIndex = slots.length - 1;
    if (sourceIndex !== lastIndex) {
      // Move only the topic: a slot's target difficulty belongs to its
      // position in the paper, so the final problem must keep the final
      // (hardest) target rather than inheriting the logic slot's target.
      const sourceSlot = slots[sourceIndex] as Slot;
      const lastSlot = slots[lastIndex] as Slot;
      const sourceTopic = sourceSlot.topic;
      sourceSlot.topic = lastSlot.topic;
      lastSlot.topic = sourceTopic;
    }
    forcedSlotIndex = lastIndex;
  }

  for (let index = 0; index < slots.length; index += 1) {
    const slot = slots[index] as Slot;
    const forceFamily = index === forcedSlotIndex ? requiredFamily : undefined;
    const topicFamilies = allFamilies.filter(
      (family) =>
        (!family.olympiads || family.olympiads.includes(olympiad.id)) &&
        (!forceFamily || family.id === forceFamily.id) &&
        family.topic === slot.topic &&
        family.bands.some((band) => division.bands.includes(band)),
    );
    let produced: Question | null = null;
    let attempts = 0;
    while (!produced && attempts < 140) {
      attempts += 1;
      const difficultyMatched = topicFamilies.filter((f) => familyMatchesDifficulty(f, slot.targetDifficulty));
      const family = rng.pick(difficultyMatched.length > 0 ? difficultyMatched : topicFamilies);
      const bands = candidateBands(family, division, slot.targetDifficulty);
      if (bands.length === 0) continue;
      const band = bands[Math.min(bands.length - 1, rng.int(0, Math.min(1, bands.length - 1)))] as GradeBand;
      const generated = generateInto([family], band, slot.targetDifficulty, rng);
      if (!generated) continue;
      const stemKey = generated.stemLatex.replace(/\s+/g, ' ').trim();
      if (seenStems.has(stemKey)) continue;
      const unitLabel = generated.unitLabel ??
        (olympiad.id === 'noetic' && division.answerFormat !== 'mcq5'
          ? inferNoeticUnit(generated)
          : undefined);
      if (division.answerFormat === 'mcq5') {
        const built = buildChoices(generated, rng);
        if (!built) continue;
        produced = {
          id: `${paperId}-q${pad2(index + 1)}`,
          number: index + 1,
          points: slot.points,
          difficulty: slot.targetDifficulty,
          topic: forceFamily?.topic ?? slot.topic,
          subtopic: generated.subtopic,
          stemLatex: generated.stemLatex,
          diagram: generated.diagram,
          answerType: 'mcq5',
          choices: built.choices,
          correctAnswer: built.correctAnswer,
          solutionLatex: generated.solutionLatex,
          olympiadTrick: generated.trick,
        };
      } else {
        const answerType = generated.answerType;
        if (!isValidAnswer(answerType, generated.answer)) continue;
        produced = {
          id: `${paperId}-q${pad2(index + 1)}`,
          number: index + 1,
          points: slot.points,
          difficulty: slot.targetDifficulty,
          topic: forceFamily?.topic ?? slot.topic,
          subtopic: generated.subtopic,
          stemLatex: generated.stemLatex,
          diagram: generated.diagram,
          answerType,
          correctAnswer: generated.answer,
          acceptedAliases: generated.aliases,
          unitLabel,
          solutionLatex: generated.solutionLatex,
          olympiadTrick: generated.trick,
        };
      }
      seenStems.add(stemKey);
    }

    if (!produced) {
      throw new Error(
        `Could not generate ${division.answerFormat === 'mcq5' ? 'MCQ' : 'short-answer'} question ${index + 1} for ${paperId} (${slot.topic}, difficulty ${slot.targetDifficulty}).`,
      );
    }
    questions.push(produced);
  }

  const totalPoints = questions.reduce((sum, question) => sum + question.points, 0);
  const averageDifficulty = clampDifficulty(
    questions.reduce((sum, question) => sum + question.difficulty, 0) / questions.length,
  );

  return {
    id: paperId,
    olympiadId: olympiad.id,
    gradeId: division.id,
    paperNumber,
    title: `Mock Paper ${pad2(paperNumber)}`,
    divisionLabel: division.label,
    gradeLabel: division.grades,
    timeLimitMinutes: division.timeLimitMinutes,
    totalPoints,
    difficulty: averageDifficulty,
    seed,
    answerFormat: division.answerFormat,
    scoring: division.scoring,
    instructions: olympiad.instructions,
    questions,
  };
}

function answerValue(question: Question): string {
  if (question.answerType === 'mcq5') {
    const index = question.correctAnswer.charCodeAt(0) - 65;
    return question.choices?.[index]?.trim() ?? '';
  }
  return question.correctAnswer.trim();
}

function validateSemanticConsistency(label: string, question: Question): void {
  const value = answerValue(question);
  const heightChain = question.stemLatex.match(
    /^([A-Za-z]+) is taller than ([A-Za-z]+)\. \2 is taller than ([A-Za-z]+)\. Who is the tallest\?$/,
  );
  if (heightChain && value !== heightChain[1]) {
    fail(`${label}: height-chain answer ${value} does not match the tallest person ${heightChain[1]}`);
  }
  const parity = question.stemLatex.match(
    /sum of \$(\d+)\$ odd numbers is added to the even number \$(\d+)\$/,
  );
  if (parity) {
    const expected = Number(parity[1]) % 2 === 1 ? 'odd' : 'even';
    if (value.toLowerCase() !== expected) {
      fail(`${label}: parity answer ${value} does not match ${parity[1]} odd terms (${expected})`);
    }
  }
  for (const error of validateCryptarithmText(question.stemLatex, question.solutionLatex, value)) {
    fail(`${label}: cryptarithm ${error}`);
  }
  const reversed = question.stemLatex.match(
    /digit sum \$(\d+)\$\. Reversing its digits decreases the number by \$(\d+)\$/,
  );
  if (reversed) {
    const digitSum = Number(reversed[1]);
    const decrease = Number(reversed[2]);
    const number = Number(value);
    if (!/^\d+$/.test(value) || !Number.isInteger(number)) {
      fail(`${label}: reversed-digit answer ${value} is not a whole number`);
    } else {
      const back = Number(String(number).split('').reverse().join(''));
      if (number - back !== decrease) fail(`${label}: reversed-digit decrease does not match ${value}`);
      if (String(number).split('').reduce((sum, digit) => sum + Number(digit), 0) !== digitSum) {
        fail(`${label}: reversed-digit answer ${value} does not have digit sum ${digitSum}`);
      }
    }
  }
}

function validateQuestion(
  label: string,
  question: Question,
  expectedPoints: number,
): void {
  if (!Number.isInteger(question.number) || question.number < 1) fail(`${label}: bad number`);
  if (question.points !== expectedPoints) fail(`${label}: expected ${expectedPoints} points, got ${question.points}`);
  if (!question.stemLatex.trim()) fail(`${label}: empty stem`);
  if (!question.solutionLatex.trim()) fail(`${label}: empty solution`);
  if (!question.subtopic.trim()) fail(`${label}: empty subtopic`);
  if (question.topic !== 'number-theory' && question.topic !== 'combinatorics' && question.topic !== 'geometry' && question.topic !== 'algebra' && question.topic !== 'logic') {
    fail(`${label}: invalid topic ${question.topic}`);
  }
  validateMixedLatex(`${label} stem`, question.stemLatex);
  validateMixedLatex(`${label} solution`, question.solutionLatex);
  if (question.olympiadTrick) validateMixedLatex(`${label} trick`, question.olympiadTrick);

  if (question.diagram) {
    if (!DIAGRAM_TYPES.has(question.diagram.type)) fail(`${label}: unknown diagram type ${question.diagram.type}`);
    if (!question.diagram.params || typeof question.diagram.params !== 'object') fail(`${label}: diagram params missing`);
    if (question.diagram.caption) validateMixedLatex(`${label} caption`, question.diagram.caption);
  }

  if (question.answerType === 'mcq5') {
    if (!question.choices || question.choices.length !== 5) {
      fail(`${label}: MCQ needs exactly five choices`);
      return;
    }
    const normalized = question.choices.map((choice) => choice.trim().toLowerCase());
    if (new Set(normalized).size !== 5) fail(`${label}: duplicate MCQ choices`);
    if (!/^[A-E]$/.test(question.correctAnswer)) fail(`${label}: MCQ answer must be A–E`);
    const index = question.correctAnswer.charCodeAt(0) - 65;
    if (!question.choices[index]) fail(`${label}: MCQ answer ${question.correctAnswer} is out of range`);
    for (const choice of question.choices) {
      if (!choice.trim()) fail(`${label}: blank MCQ choice`);
      if (choice.includes('$')) validateMixedLatex(`${label} choice`, choice);
    }
    if (question.unitLabel) fail(`${label}: MCQ should not carry a unit label`);
  } else {
    if (question.choices) fail(`${label}: short-answer question has choices`);
    if (!isValidAnswer(question.answerType, question.correctAnswer)) {
      fail(`${label}: answer “${question.correctAnswer}” is not a valid ${question.answerType}`);
    }
    for (const alias of question.acceptedAliases ?? []) {
      if (!alias.trim()) fail(`${label}: blank accepted alias`);
    }
  }
  validateSemanticConsistency(label, question);
}

function validatePaper(paper: ExamPaper, division: DivisionConfig): void {
  const label = paper.id;
  if (paper.questions.length !== division.questionCount) {
    fail(`${label}: expected ${division.questionCount} questions, got ${paper.questions.length}`);
  }
  const expectedPoints = divisionQuestionPoints(division);
  const expectedTotal = expectedPoints.reduce((sum, value) => sum + value, 0);
  if (paper.totalPoints !== expectedTotal) {
    fail(`${label}: expected point total ${expectedTotal}, got ${paper.totalPoints}`);
  }
  const stemSet = new Set<string>();
  paper.questions.forEach((question, index) => {
    validateQuestion(`${label} q${index + 1}`, question, expectedPoints[index] as number);
    if (question.number !== index + 1) fail(`${label}: question numbers are not sequential`);
    if (stemSet.has(question.stemLatex)) fail(`${label}: duplicate stem at q${index + 1}`);
    stemSet.add(question.stemLatex);
  });
  if (paper.answerFormat === 'mcq5') {
    if (paper.questions.some((question) => question.answerType !== 'mcq5')) {
      fail(`${label}: mixed answer formats in an MCQ paper`);
    }
  } else if (paper.questions.some((question) => question.answerType === 'mcq5')) {
    fail(`${label}: MCQ question in a short-answer paper`);
  }
  if (paper.olympiadId === 'moems') {
    const cryptarithms = paper.questions.filter((question) => question.subtopic === 'Cryptarithms');
    if (cryptarithms.length !== 1) {
      fail(`${label}: expected exactly one cryptarithm, found ${cryptarithms.length}`);
    } else {
      const crypt = cryptarithms[0] as Question;
      if (crypt.number !== paper.questions.length) {
        fail(`${label}: cryptarithm must be the final question`);
      }
      if (!crypt.stemLatex.includes('What is the value of')) {
        fail(`${label}: cryptarithm must ask for a value`);
      }
    }
  }
  if (paper.scoring.kind === 'kangaroo' && division.tiers) {
    const tierCounts = new Map<number, number>();
    for (const question of paper.questions) tierCounts.set(question.points, (tierCounts.get(question.points) ?? 0) + 1);
    for (const tier of division.tiers) {
      if (tierCounts.get(tier.points) !== tier.count) {
        fail(`${label}: tier ${tier.points} has ${tierCounts.get(tier.points) ?? 0} problems, expected ${tier.count}`);
      }
    }
  }
}

function makePaperSummary(paper: ExamPaper): PaperSummary {
  const topicCounts = Object.fromEntries(topicIds.map((topic) => [topic, 0])) as Record<TopicId, number>;
  for (const question of paper.questions) topicCounts[question.topic] += 1;
  return {
    id: paper.id,
    number: paper.paperNumber,
    title: paper.title,
    difficulty: paper.difficulty,
    totalPoints: paper.totalPoints,
    questionCount: paper.questions.length,
    estimatedMinutes: paper.timeLimitMinutes,
    topicCounts,
  };
}

function makePracticeBank(band: GradeBand, topic: TopicId): PracticeBank {
  const rng = seededRng(site.name, GENERATOR_VERSION, 'practice', band, topic);
  const families = allFamilies.filter(
    (family) =>
      family.topic === topic &&
      family.bands.includes(band) &&
      family.practice !== false,
  );
  if (families.length === 0) throw new Error(`No families for practice ${band}/${topic}`);
  const problems: Question[] = [];
  const seen = new Set<string>();
  const prefix = `practice-${band}-${topic}`;

  const makeOne = (wantsMcq: boolean, index: number): Question => {
    let attempts = 0;
    while (attempts < 260) {
      attempts += 1;
      const family = rng.pick(families);
      const bandForFamily = family.bands.includes(band) ? band : family.bands[0] as GradeBand;
      const generated = generateInto([family], bandForFamily, bandDifficulty[band], rng);
      if (!generated) continue;
      const stemKey = generated.stemLatex.replace(/\s+/g, ' ').trim();
      if (seen.has(stemKey)) continue;
      if (!isValidAnswer(generated.answerType, generated.answer)) continue;
      if (wantsMcq) {
        const built = buildChoices(generated, rng);
        if (!built) continue;
        seen.add(stemKey);
        return {
          id: `${prefix}-q${pad2(index + 1)}`,
          number: index + 1,
          points: 1,
          difficulty: generated.difficulty,
          topic,
          subtopic: generated.subtopic,
          stemLatex: generated.stemLatex,
          diagram: generated.diagram,
          answerType: 'mcq5',
          choices: built.choices,
          correctAnswer: built.correctAnswer,
          solutionLatex: generated.solutionLatex,
          olympiadTrick: generated.trick,
        };
      }
      seen.add(stemKey);
      return {
        id: `${prefix}-q${pad2(index + 1)}`,
        number: index + 1,
        points: 1,
        difficulty: generated.difficulty,
        topic,
        subtopic: generated.subtopic,
        stemLatex: generated.stemLatex,
        diagram: generated.diagram,
        answerType: generated.answerType,
        correctAnswer: generated.answer,
        acceptedAliases: generated.aliases,
        unitLabel: generated.unitLabel,
        solutionLatex: generated.solutionLatex,
        olympiadTrick: generated.trick,
      };
    }
    throw new Error(`Practice ${band}/${topic}: could not create unique ${wantsMcq ? 'MCQ' : 'short'} problem ${index + 1}`);
  };

  for (let i = 0; i < PRACTICE_SIZE / 2; i += 1) problems.push(makeOne(false, problems.length));
  for (let i = 0; i < PRACTICE_SIZE / 2; i += 1) problems.push(makeOne(true, problems.length));

  return { gradeBand: band, topic, problems };
}

function validatePracticeBank(bank: PracticeBank): void {
  const label = `practice ${bank.gradeBand}/${bank.topic}`;
  if (bank.problems.length < 30) fail(`${label}: only ${bank.problems.length} problems`);
  const stems = new Set<string>();
  for (const [index, problem] of bank.problems.entries()) {
    validateQuestion(`${label} q${index + 1}`, problem, 1);
    if (stems.has(problem.stemLatex)) fail(`${label}: duplicate stem at q${index + 1}`);
    stems.add(problem.stemLatex);
    if (problem.number !== index + 1) fail(`${label}: numbering is not sequential`);
  }
  if (!bank.problems.some((problem) => problem.answerType === 'mcq5')) fail(`${label}: no MCQ problems`);
  if (!bank.problems.some((problem) => problem.answerType !== 'mcq5')) fail(`${label}: no short-answer problems`);
}

function validateTheory(module: TheoryModule): void {
  const label = `theory ${module.gradeBand}/${module.topic}`;
  if (!module.title.trim()) fail(`${label}: empty title`);
  if (!module.tagline.trim()) fail(`${label}: empty tagline`);
  if (!module.overview.trim()) fail(`${label}: empty overview`);
  validateMixedLatex(`${label} overview`, module.overview);
  if (module.sections.length < 2) fail(`${label}: fewer than two sections`);
  module.sections.forEach((section, index) => {
    if (!section.heading.trim()) fail(`${label}: section ${index + 1} has no heading`);
    if (section.body.length === 0) fail(`${label}: section ${index + 1} has no body`);
    section.body.forEach((paragraph, pIndex) => validateMixedLatex(`${label} s${index + 1}p${pIndex + 1}`, paragraph));
  });
  if (module.formulas.length < 4) fail(`${label}: fewer than four formulas`);
  module.formulas.forEach((formula, index) => {
    if (!formula.label.trim()) fail(`${label}: formula ${index + 1} has no label`);
    validateRawLatex(`${label} formula ${index + 1}`, formula.latex);
    if (formula.note) validateMixedLatex(`${label} formula note ${index + 1}`, formula.note);
  });
  if (module.examples.length < 3) fail(`${label}: fewer than three worked examples`);
  module.examples.forEach((example, index) => {
    validateMixedLatex(`${label} example ${index + 1} prompt`, example.promptLatex);
    if (example.hints.length !== 2) fail(`${label}: example ${index + 1} needs two hints`);
    example.hints.forEach((hint, hintIndex) => validateMixedLatex(`${label} example ${index + 1} hint ${hintIndex + 1}`, hint));
    validateMixedLatex(`${label} example ${index + 1} solution`, example.solutionLatex);
    if (example.trick) validateMixedLatex(`${label} example ${index + 1} trick`, example.trick);
  });
  if (module.pitfalls.length < 2) fail(`${label}: fewer than two pitfalls`);
  module.pitfalls.forEach((pitfall, index) => validateMixedLatex(`${label} pitfall ${index + 1}`, pitfall));
}

function writeJson(relativePath: string, value: unknown): void {
  const path = join(DATA_DIR, relativePath);
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

function main(): void {
  console.log(`\n${site.name} content forge · generator ${GENERATOR_VERSION}\n`);
  // Overwrite in place rather than deleting the watched data directory: a running
  // Vite server can otherwise keep serving 404s for the recreated public files.
  mkdirSync(DATA_DIR, { recursive: true });

  const olympiadSummaries: DataManifest['olympiads'] = [];
  let paperCount = 0;
  let questionCount = 0;

  for (const olympiad of olympiadConfigs) {
    const divisionSummaries: DataManifest['olympiads'][number]['divisions'] = [];
    const olympiadCryptStems = new Set<string>();
    for (const division of olympiad.divisions) {
      const divisionPapers: PaperSummary[] = [];
      const divisionStems = new Set<string>();
      for (let paperNumber = 1; paperNumber <= 10; paperNumber += 1) {
        let paper: ExamPaper | null = null;
        try {
          paper = makePaper(olympiad, division, paperNumber, divisionStems, olympiadCryptStems);
        } catch {
          try {
            paper = makePaper(olympiad, division, paperNumber, new Set(), olympiadCryptStems);
            warn(
              `${olympiad.id}/${division.id}/paper-${pad2(paperNumber)}: unique stem pool exhausted; allowing repeats within the division`,
            );
          } catch (error) {
            fail(`${olympiad.id}/${division.id}/paper-${pad2(paperNumber)}: ${String(error).slice(0, 260)}`);
          }
        }
        if (!paper) continue;
        for (const question of paper.questions) {
          const stemKey = question.stemLatex.replace(/\s+/g, ' ').trim();
          divisionStems.add(stemKey);
          if (question.subtopic === 'Cryptarithms') {
            if (olympiadCryptStems.has(stemKey)) {
              fail(`${paper.id}: duplicate cryptarithm stem across divisions`);
            }
            olympiadCryptStems.add(stemKey);
          }
        }
        validatePaper(paper, division);
        writeJson(join('papers', olympiad.id, division.id, `paper-${pad2(paperNumber)}.json`), paper);
        const summary = makePaperSummary(paper);
        divisionPapers.push(summary);
        paperCount += 1;
        questionCount += paper.questions.length;
      }
      divisionSummaries.push({
        id: division.id,
        label: division.label,
        grades: division.grades,
        bands: division.bands,
        questionCount: division.questionCount,
        timeLimitMinutes: division.timeLimitMinutes,
        totalPoints: divisionScoreMaximum(division),
        answerFormat: division.answerFormat,
        paperCount: divisionPapers.length,
        papers: divisionPapers,
      });
      console.log(
        `  ${olympiad.shortName.padEnd(14)} ${division.label.padEnd(16)} ${divisionPapers.length} papers · ${division.questionCount} questions`,
      );
    }
    olympiadSummaries.push({
      id: olympiad.id,
      name: olympiad.name,
      shortName: olympiad.shortName,
      divisions: divisionSummaries,
    });
  }

  const theoryBandSummaries: DataManifest['theory']['gradeBands'] = [];
  for (const band of gradeBands) {
    const moduleSummaries: TheoryModuleSummary[] = [];
    for (const topic of topicIds) {
      const module = theoryModules.find(
        (item) => item.gradeBand === band.id && item.topic === topic,
      );
      if (!module) {
        fail(`Missing theory module for ${band.id}/${topic}`);
        continue;
      }
      validateTheory(module);
      writeJson(join('theory', band.id, `${topic}.json`), module);
      const practice = makePracticeBank(band.id, topic);
      validatePracticeBank(practice);
      writeJson(join('practice-bank', band.id, `${topic}.json`), practice);
      moduleSummaries.push({
        id: module.id,
        topic: module.topic,
        title: module.title,
        tagline: module.tagline,
        readingMinutes: module.readingMinutes,
        formulaCount: module.formulas.length,
        exampleCount: module.examples.length,
        practiceCount: practice.problems.length,
      });
    }
    theoryBandSummaries.push({
      id: band.id,
      label: band.label,
      grades: band.grades,
      modules: moduleSummaries,
    });
    console.log(`  Theory ${band.label.padEnd(14)} ${moduleSummaries.length} modules · ${PRACTICE_SIZE} drill problems each`);
  }

  const practiceSummaries = gradeBands.flatMap((band) =>
    topicIds.map((topic) => ({
      gradeBand: band.id,
      topic,
      count: PRACTICE_SIZE,
      file: `practice-bank/${band.id}/${topic}.json`,
    })),
  );

  const manifest: DataManifest = {
    site: site.name,
    version: site.version,
    edition: site.edition,
    generatedAt: new Date().toISOString(),
    counts: {
      olympiads: olympiadConfigs.length,
      divisions: olympiadConfigs.reduce((sum, olympiad) => sum + olympiad.divisions.length, 0),
      papers: paperCount,
      questions: questionCount,
      theoryModules: theoryBandSummaries.reduce((sum, band) => sum + band.modules.length, 0),
      practiceProblems: practiceSummaries.reduce((sum, entry) => sum + entry.count, 0),
    },
    olympiads: olympiadSummaries,
    theory: { gradeBands: theoryBandSummaries },
    practice: practiceSummaries,
  };

  writeJson('manifest.json', manifest);

  console.log(
    `\nGenerated ${paperCount} papers, ${questionCount.toLocaleString()} paper questions, ${manifest.counts.theoryModules} theory modules and ${manifest.counts.practiceProblems} practice problems.`,
  );

  if (warnings.length > 0) {
    console.log(`\n${warnings.length} generator warning(s):`);
    for (const warning of warnings.slice(0, 20)) console.log(`  ! ${warning}`);
  }

  if (errors.length > 0) {
    console.error(`\nIntegrity audit failed with ${errors.length} error(s):`);
    for (const error of errors.slice(0, 80)) console.error(`  ✗ ${error}`);
    if (errors.length > 80) console.error(`  … and ${errors.length - 80} more.`);
    process.exitCode = 1;
    return;
  }

  console.log('\nIntegrity audit passed: counts, point sums, choices, KaTeX, answers, solutions, diagrams, theory and drills.\n');
}

main();
