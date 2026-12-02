import type {
  ExamPaper,
  Question,
  TopicId,
  TopicResult,
} from '../types/exam';
import { topicIds } from '../config/olympiads';

export interface GradedItem {
  question: Question;
  response: string;
  correct: boolean;
  status: 'correct' | 'wrong' | 'blank';
}

export interface GradedPaper {
  score: number;
  maxScore: number;
  correctCount: number;
  wrongCount: number;
  blankCount: number;
  totalQuestions: number;
  byTopic: Record<TopicId, TopicResult>;
  items: GradedItem[];
}

export interface Rational {
  n: number;
  d: number;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x || 1;
}

export function reduceFraction(n: number, d: number): Rational {
  if (d === 0) return { n: 0, d: 1 };
  const sign = d < 0 ? -1 : 1;
  const g = gcd(n, d);
  return { n: (sign * n) / g, d: (sign * d) / g };
}

/** Parse integers, decimals, fractions, and mixed numbers exactly. */
export function parseRational(raw: string): Rational | null {
  let text = raw.trim().replace(/−/g, '-');
  if (text.length === 0) return null;
  const mixed = text.match(/^(-?)(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) {
    const sign = mixed[1] === '-' ? -1 : 1;
    const whole = Number(mixed[2]);
    const num = Number(mixed[3]);
    const den = Number(mixed[4]);
    if (den === 0) return null;
    return reduceFraction(sign * (whole * den + num), den);
  }
  text = text.replace(/[,\s]/g, '').replace(/^\+/, '');
  const fraction = text.match(/^(-?\d+)\/(-?\d+)$/);
  if (fraction) {
    const n = Number(fraction[1]);
    const d = Number(fraction[2]);
    if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) return null;
    return reduceFraction(n, d);
  }
  if (/^-?(?:\d+\.?\d*|\.\d+)$/.test(text)) {
    const value = Number(text);
    if (!Number.isFinite(value)) return null;
    const decimals = text.includes('.') ? text.split('.')[1].length : 0;
    return reduceFraction(Math.round(value * 10 ** decimals), 10 ** decimals);
  }
  return null;
}

export function normalizeTextAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[−–—]/g, '-')
    .replace(/π/g, 'pi')
    .replace(/√/g, 'sqrt')
    .replace(/×/g, 'x')
    .replace(/÷/g, '/')
    .replace(/\s+/g, '')
    .replace(/,/g, '')
    .replace(/\.$/, '');
}

function stripUnit(raw: string, unitLabel?: string): string {
  let text = raw.trim();
  if (!unitLabel) return text;
  const unit = unitLabel.trim();
  if (!unit) return text;
  const escaped = unit.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  text = text.replace(new RegExp(`\\s*${escaped}\\s*$`, 'i'), '');
  return text;
}

export function isResponseCorrect(question: Question, rawResponse: string): boolean {
  const response = rawResponse.trim();
  if (response.length === 0) return false;

  if (question.answerType === 'mcq5') {
    return response.toUpperCase() === question.correctAnswer.trim().toUpperCase();
  }

  const canonical = question.correctAnswer;
  const candidates = [canonical, ...(question.acceptedAliases ?? [])];

  const cleaned = stripUnit(response, question.unitLabel);
  const normalizedResponse = normalizeTextAnswer(cleaned);

  for (const candidate of candidates) {
    if (normalizeTextAnswer(stripUnit(candidate, question.unitLabel)) === normalizedResponse) {
      return true;
    }
  }

  const numericResponse = parseRational(cleaned);
  if (numericResponse) {
    for (const candidate of candidates) {
      const numericCandidate = parseRational(stripUnit(candidate, question.unitLabel));
      if (
        numericCandidate &&
        numericCandidate.n === numericResponse.n &&
        numericCandidate.d === numericResponse.d
      ) {
        return true;
      }
    }
  }

  // Accept exact radical / pi forms written without the multiplication dot or
  // with a different radical order, e.g. `2sqrt3` vs `2*sqrt(3)`.
  const loose = (value: string) =>
    normalizeTextAnswer(value)
      .replace(/\*/g, '')
      .replace(/sqrt\((\d+)\)/g, 'sqrt$1')
      .replace(/[()]/g, '');
  const looseResponse = loose(cleaned);
  return candidates.some((candidate) => loose(candidate) === looseResponse);
}

export function roundScore(value: number): number {
  return Math.round(value * 100) / 100;
}

export function gradePaper(
  paper: ExamPaper,
  responses: Record<string, string>,
): GradedPaper {
  const byTopic = Object.fromEntries(
    topicIds.map((topic) => [topic, { correct: 0, total: 0 }]),
  ) as Record<TopicId, TopicResult>;

  const items: GradedItem[] = paper.questions.map((question) => {
    const response = (responses[question.id] ?? '').trim();
    const blank = response.length === 0;
    const correct = !blank && isResponseCorrect(question, response);
    byTopic[question.topic].total += 1;
    if (correct) byTopic[question.topic].correct += 1;
    return {
      question,
      response,
      correct,
      status: blank ? 'blank' : correct ? 'correct' : 'wrong',
    };
  });

  const correctCount = items.filter((i) => i.correct).length;
  const blankCount = items.filter((i) => i.status === 'blank').length;
  const wrongCount = items.length - correctCount - blankCount;

  let score = 0;
  let maxScore = 0;
  if (paper.scoring.kind === 'points') {
    score = items.reduce((sum, item) => sum + (item.correct ? item.question.points : 0), 0);
    maxScore = paper.questions.reduce((sum, q) => sum + q.points, 0);
  } else if (paper.scoring.kind === 'amc') {
    score =
      correctCount * paper.scoring.correct +
      blankCount * paper.scoring.blank +
      wrongCount * paper.scoring.wrong;
    maxScore = paper.questions.length * paper.scoring.correct;
  } else {
    const rule = paper.scoring;
    score =
      rule.startingBonus +
      items.reduce((sum, item) => {
        if (item.correct) return sum + item.question.points;
        if (item.status === 'blank') return sum + rule.blank;
        return sum + rule.wrong;
      }, 0);
    maxScore =
      paper.questions.reduce((sum, q) => sum + q.points, 0) +
      rule.startingBonus;
  }

  return {
    score: roundScore(score),
    maxScore: roundScore(maxScore),
    correctCount,
    wrongCount,
    blankCount,
    totalQuestions: paper.questions.length,
    byTopic,
    items,
  };
}

export function scoreBand(percent: number): {
  label: string;
  tone: 'emerald' | 'cobalt' | 'amber' | 'crimson';
} {
  if (percent >= 0.85) return { label: 'Outstanding', tone: 'emerald' };
  if (percent >= 0.65) return { label: 'Strong', tone: 'cobalt' };
  if (percent >= 0.4) return { label: 'Developing', tone: 'amber' };
  return { label: 'Needs review', tone: 'crimson' };
}
