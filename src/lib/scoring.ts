import { divisionScoreMaximum } from '../config/olympiads';
import type { DivisionConfig } from '../config/olympiads';
import { formatScore } from './format';

export function maxScore(division: DivisionConfig): number {
  return divisionScoreMaximum(division);
}

export function scoringHeadline(division: DivisionConfig): string {
  const rule = division.scoring;
  if (rule.kind === 'points') {
    return `${formatScore(rule.perQuestion)} pts each · ${divisionScoreMaximum(division)} max`;
  }
  if (rule.kind === 'amc') {
    return `${formatScore(rule.correct)} correct · ${formatScore(rule.blank)} blank · ${formatScore(rule.wrong)} wrong`;
  }
  return `3 / 4 / 5 pts · −${formatScore(Math.abs(rule.wrong))} wrong · +${rule.startingBonus} bonus`;
}

export function scoringLong(division: DivisionConfig): string {
  const rule = division.scoring;
  if (rule.kind === 'points') {
    const perQuestion = formatScore(rule.perQuestion);
    return `Each of the ${division.questionCount} problems is worth ${perQuestion} ${Number(perQuestion) === 1 ? 'point' : 'points'}, for a maximum of ${divisionScoreMaximum(division)}. Wrong or blank answers score 0.`;
  }
  if (rule.kind === 'amc') {
    return `A correct answer is worth ${formatScore(rule.correct)} points, a blank answer ${formatScore(rule.blank)}, and a wrong answer ${formatScore(rule.wrong)}. The maximum score is ${divisionScoreMaximum(division)}.`;
  }
  return `Correct answers earn 3, 4, or 5 points by section. A wrong answer is penalised ${formatScore(Math.abs(rule.wrong))} point, and a blank answer scores 0. Everyone begins with a ${rule.startingBonus}-point bonus, so the maximum is ${divisionScoreMaximum(division)}.`;
}

export function pointBadge(division: DivisionConfig): string {
  return `${divisionScoreMaximum(division)} pts`;
}

export function tierName(index: number, total: number): string {
  const fraction = index / Math.max(total, 1);
  if (fraction < 1 / 3) return 'Tier 1 · Foundation';
  if (fraction < 2 / 3) return 'Tier 2 · Developing';
  return 'Tier 3 · Challenge';
}
