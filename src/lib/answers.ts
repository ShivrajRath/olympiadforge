import type { Question } from '../types/exam';

export const choiceLetters = ['A', 'B', 'C', 'D', 'E'] as const;

export function choiceText(question: Question): string | null {
  if (question.answerType !== 'mcq5' || !question.choices) return null;
  const index = choiceLetters.indexOf(
    question.correctAnswer.trim().toUpperCase() as (typeof choiceLetters)[number],
  );
  return index >= 0 ? (question.choices[index] ?? null) : null;
}

export function correctAnswerLabel(question: Question): string {
  if (question.answerType === 'mcq5') {
    const letter = question.correctAnswer.trim().toUpperCase();
    const text = choiceText(question);
    return text ? `${letter} — ${text}` : letter;
  }
  const unit = question.unitLabel ? ` ${question.unitLabel}` : '';
  return `${question.correctAnswer}${unit}`;
}

export function compactCorrectAnswer(question: Question): string {
  if (question.answerType === 'mcq5') return question.correctAnswer.trim().toUpperCase();
  return `${question.correctAnswer}${question.unitLabel ? ` ${question.unitLabel}` : ''}`;
}

export function responseLabel(question: Question, response: string): string {
  if (!response.trim()) return 'Blank';
  if (question.answerType === 'mcq5') {
    const letter = response.trim().toUpperCase();
    const index = choiceLetters.indexOf(letter as (typeof choiceLetters)[number]);
    const text = index >= 0 ? question.choices?.[index] : undefined;
    return text ? `${letter} — ${text}` : letter;
  }
  return response;
}
