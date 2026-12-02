import type {
  ProgressExport,
  TopicId,
  UserAttempt,
} from '../types/exam';
import { topicIds } from '../config/olympiads';
import { site } from '../config/site';

const ATTEMPTS_KEY = `${site.slug}.attempts.v1`;
const SCRATCH_KEY = `${site.slug}.scratchpads.v1`;
const DRILL_KEY = `${site.slug}.drills.v1`;

export interface DrillStat {
  attempted: number;
  correct: number;
  bestStreak: number;
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return (parsed as T) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function isAttempt(value: unknown): value is UserAttempt {
  if (!value || typeof value !== 'object') return false;
  const v = value as Partial<UserAttempt>;
  return (
    typeof v.id === 'string' &&
    typeof v.paperId === 'string' &&
    typeof v.score === 'number' &&
    typeof v.maxScore === 'number' &&
    typeof v.completedAt === 'string' &&
    Array.isArray(v.responses)
  );
}

export function getAttempts(): UserAttempt[] {
  const raw = readJson<unknown[]>(ATTEMPTS_KEY, []);
  if (!Array.isArray(raw)) return [];
  return raw.filter(isAttempt).sort((a, b) => b.completedAt.localeCompare(a.completedAt));
}

export function saveAttempt(attempt: UserAttempt): void {
  const attempts = getAttempts().filter((a) => a.id !== attempt.id);
  writeJson(ATTEMPTS_KEY, [attempt, ...attempts].slice(0, 400));
}

export function attemptsForPaper(paperId: string): UserAttempt[] {
  return getAttempts().filter((a) => a.paperId === paperId);
}

export function bestAttemptForPaper(paperId: string): UserAttempt | undefined {
  return attemptsForPaper(paperId).sort(
    (a, b) => b.score / Math.max(b.maxScore, 1) - a.score / Math.max(a.maxScore, 1),
  )[0];
}

export function getScratchpads(): Record<string, string> {
  return readJson<Record<string, string>>(SCRATCH_KEY, {});
}

export function getScratchpad(paperId: string): string {
  return getScratchpads()[paperId] ?? '';
}

export function saveScratchpad(paperId: string, value: string): void {
  const pads = getScratchpads();
  if (value.trim().length === 0) delete pads[paperId];
  else pads[paperId] = value;
  writeJson(SCRATCH_KEY, pads);
}

export function getDrillStats(): Record<string, DrillStat> {
  return readJson<Record<string, DrillStat>>(DRILL_KEY, {});
}

export function recordDrill(key: string, correct: boolean, currentStreak: number): void {
  const all = getDrillStats();
  const prev = all[key] ?? { attempted: 0, correct: 0, bestStreak: 0 };
  all[key] = {
    attempted: prev.attempted + 1,
    correct: prev.correct + (correct ? 1 : 0),
    bestStreak: Math.max(prev.bestStreak, correct ? currentStreak : 0),
  };
  writeJson(DRILL_KEY, all);
}

export function buildProgressExport(): ProgressExport {
  return {
    app: site.name,
    version: 1,
    exportedAt: new Date().toISOString(),
    attempts: getAttempts(),
    scratchpads: getScratchpads(),
    drills: getDrillStats(),
  };
}

export function exportProgressFile(): void {
  const payload = buildProgressExport();
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  anchor.href = url;
  anchor.download = `${site.slug}-progress-${stamp}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export interface ImportResult {
  ok: boolean;
  message: string;
  attempts: number;
}

export function importProgress(text: string): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, message: 'That file is not valid JSON.', attempts: 0 };
  }
  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, message: 'That file does not look like a progress export.', attempts: 0 };
  }
  const payload = parsed as Partial<ProgressExport>;
  if (payload.app !== site.name || !Array.isArray(payload.attempts)) {
    return { ok: false, message: `This is not an ${site.name} progress file.`, attempts: 0 };
  }
  const incoming = payload.attempts.filter(isAttempt);
  if (incoming.length === 0) {
    return { ok: false, message: 'The file contains no valid attempts.', attempts: 0 };
  }
  const existing = getAttempts();
  const byId = new Map(existing.map((a) => [a.id, a]));
  for (const attempt of incoming) byId.set(attempt.id, attempt);
  const merged = [...byId.values()].sort((a, b) =>
    b.completedAt.localeCompare(a.completedAt),
  );
  writeJson(ATTEMPTS_KEY, merged.slice(0, 400));

  if (payload.scratchpads && typeof payload.scratchpads === 'object') {
    const pads = { ...getScratchpads() };
    for (const [key, value] of Object.entries(payload.scratchpads)) {
      if (typeof value === 'string') pads[key] = value;
    }
    writeJson(SCRATCH_KEY, pads);
  }
  if (payload.drills && typeof payload.drills === 'object') {
    const drills = { ...getDrillStats() };
    for (const [key, value] of Object.entries(payload.drills)) {
      const v = value as Partial<DrillStat>;
      if (
        v &&
        typeof v.attempted === 'number' &&
        typeof v.correct === 'number' &&
        typeof v.bestStreak === 'number'
      ) {
        const prev = drills[key] ?? { attempted: 0, correct: 0, bestStreak: 0 };
        drills[key] = {
          attempted: Math.max(prev.attempted, v.attempted),
          correct: Math.max(prev.correct, v.correct),
          bestStreak: Math.max(prev.bestStreak, v.bestStreak),
        };
      }
    }
    writeJson(DRILL_KEY, drills);
  }
  return {
    ok: true,
    message: `Imported ${incoming.length} attempt${incoming.length === 1 ? '' : 's'}.`,
    attempts: incoming.length,
  };
}

export function topicMastery(attempts: UserAttempt[]): Record<TopicId, { correct: number; total: number }> {
  const totals = Object.fromEntries(
    topicIds.map((topic) => [topic, { correct: 0, total: 0 }]),
  ) as Record<TopicId, { correct: number; total: number }>;
  for (const attempt of attempts) {
    for (const topic of topicIds) {
      const entry = attempt.byTopic?.[topic];
      if (!entry) continue;
      totals[topic].correct += entry.correct;
      totals[topic].total += entry.total;
    }
  }
  return totals;
}
