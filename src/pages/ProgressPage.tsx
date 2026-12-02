import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Download,
  FileText,
  RotateCcw,
  Upload,
} from 'lucide-react';
import type { TopicId, UserAttempt } from '../types/exam';
import { getOlympiad, topicIds, topicMeta } from '../config/olympiads';
import {
  exportProgressFile,
  getAttempts,
  getDrillStats,
  importProgress,
  topicMastery,
} from '../lib/storage';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import { cn, formatDate, formatPercent, formatScore, pad2 } from '../lib/format';
import { scoreBand } from '../lib/grading';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Badge, EmptyState, Stat, topicColors } from '../components/ui';

function bestPercent(attempts: UserAttempt[]): number {
  return attempts.reduce(
    (best, attempt) => Math.max(best, attempt.score / Math.max(attempt.maxScore, 1)),
    0,
  );
}

function attemptLink(attempt: UserAttempt): string | null {
  if (!getOlympiad(attempt.olympiadId)) return null;
  if (attempt.paperNumber < 1) return null;
  return `/exam/${attempt.olympiadId}/${attempt.gradeId}/paper-${pad2(attempt.paperNumber)}`;
}

function AttemptRow({ attempt }: { attempt: UserAttempt }) {
  const percent = attempt.score / Math.max(attempt.maxScore, 1);
  const band = scoreBand(percent);
  const link = attemptLink(attempt);
  const content = (
    <>
      <div className="min-w-0">
        <p className="truncate text-[12.5px] font-medium text-ink">{attempt.paperTitle}</p>
        <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.08em] text-faint">
          {formatDate(attempt.completedAt)} · {attempt.gradeId}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <span className="font-mono text-[11px] tabular-nums text-muted">
          {formatScore(attempt.score)}/{formatScore(attempt.maxScore)}
        </span>
        <span
          className={cn(
            'inline-flex rounded-full border px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.06em]',
            band.tone === 'emerald'
              ? 'border-emerald/25 bg-emerald/[0.06] text-emerald'
              : band.tone === 'cobalt'
                ? 'border-cobalt/20 bg-cobalt/[0.06] text-cobalt'
                : band.tone === 'amber'
                  ? 'border-amber/25 bg-amber/[0.06] text-amber'
                  : 'border-crimson/20 bg-crimson/[0.06] text-crimson',
          )}
        >
          {formatPercent(attempt.score, attempt.maxScore)}
        </span>
      </div>
    </>
  );
  if (!link) {
    return <div className="flex items-center justify-between gap-4 py-2.5">{content}</div>;
  }
  return (
    <Link
      to={link}
      className="flex items-center justify-between gap-4 py-2.5 transition-colors hover:text-cobalt"
    >
      {content}
      <ArrowRight size={12} className="shrink-0 text-slate-300" aria-hidden="true" />
    </Link>
  );
}

export default function ProgressPage() {
  const [attempts, setAttempts] = useState<UserAttempt[]>(() => getAttempts());
  const [drills, setDrills] = useState(() => getDrillStats());
  const [message, setMessage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  useDocumentTitle('Progress');

  const mastery = useMemo(() => topicMastery(attempts), [attempts]);
  const uniquePapers = useMemo(() => new Set(attempts.map((attempt) => attempt.paperId)).size, [attempts]);
  const average = useMemo(() => {
    if (attempts.length === 0) return 0;
    return attempts.reduce(
      (sum, attempt) => sum + attempt.score / Math.max(attempt.maxScore, 1),
      0,
    ) / attempts.length;
  }, [attempts]);

  const drillTotals = useMemo(() => {
    return Object.values(drills).reduce(
      (acc, stat) => ({
        attempted: acc.attempted + stat.attempted,
        correct: acc.correct + stat.correct,
        bestStreak: Math.max(acc.bestStreak, stat.bestStreak),
      }),
      { attempted: 0, correct: 0, bestStreak: 0 },
    );
  }, [drills]);

  const topDrills = useMemo(
    () =>
      Object.entries(drills)
        .sort((a, b) => b[1].attempted - a[1].attempted)
        .slice(0, 6),
    [drills],
  );

  const history = useMemo(() => [...attempts].reverse().slice(-12), [attempts]);

  const handleImport = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    const result = importProgress(text);
    setMessage(result.message);
    setAttempts(getAttempts());
    setDrills(getDrillStats());
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div className="progress-page">
      <div className="progress-nonprint border-b border-line bg-white/60">
        <div className="container-editorial py-6">
          <Breadcrumbs items={[{ label: 'Progress' }]} />
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
            <div>
              <p className="eyebrow">The record book</p>
              <h1 className="mt-2 font-serif text-[38px] font-semibold leading-[1.05] tracking-[-0.02em] sm:text-[48px]">
                Your work, kept on this device.
              </h1>
              <p className="mt-4 max-w-2xl text-[14px] leading-7 text-muted">
                Every graded attempt and drill streak is stored in this browser's local storage.
                Export a JSON snapshot before changing computers, or import one to restore the
                record.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Badge tone="cobalt">{uniquePapers} papers attempted</Badge>
                <Badge>{attempts.length} graded attempts</Badge>
                <Badge tone="amber">{drillTotals.attempted} drill responses</Badge>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={exportProgressFile} className="btn btn-primary">
                <Download size={14} aria-hidden="true" />
                Export progress
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="btn btn-secondary"
              >
                <Upload size={14} aria-hidden="true" />
                Import JSON
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="sr-only"
                aria-label="Import progress JSON"
                onChange={(event) => {
                  void handleImport(event.target.files?.[0]);
                }}
              />
            </div>
          </div>
          {message ? (
            <p className="mt-3 rounded border border-line bg-slate-50 px-3 py-2 font-mono text-[10px] text-muted">
              {message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="progress-nonprint container-editorial py-8">
        <div className="grid gap-5 border-y border-line py-5 sm:grid-cols-2 lg:grid-cols-5">
          <Stat label="Average score" value={`${Math.round(average * 100)}%`} note="Across all attempts" />
          <Stat label="Best score" value={`${Math.round(bestPercent(attempts) * 100)}%`} note="Highest paper percentage" />
          <Stat label="Papers attempted" value={uniquePapers} note="Unique paper IDs" />
          <Stat label="Correct answers" value={attempts.reduce((sum, a) => sum + a.correctCount, 0)} note="Across graded papers" />
          <Stat label="Best drill streak" value={drillTotals.bestStreak} note={`${formatPercent(drillTotals.correct, drillTotals.attempted)} drill accuracy`} />
        </div>

        {attempts.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              title="No graded attempts yet"
              body="Take a mock paper in practice mode and submit it. Your score, topic breakdown, and every response will appear here."
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Link to="/" className="btn btn-primary">
                    Browse the paper library
                  </Link>
                  <Link to="/generator" className="btn btn-secondary">
                    Forge a paper
                  </Link>
                </div>
              }
            />
          </div>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <div className="flex items-end justify-between gap-3 border-b border-line pb-2">
                <div>
                  <p className="eyebrow">Recent form</p>
                  <h2 className="mt-1 font-serif text-[26px] font-semibold">Score history</h2>
                </div>
                <BarChart3 size={17} className="text-faint" aria-hidden="true" />
              </div>
              <div className="mt-4 space-y-2.5">
                {attempts.slice(0, 8).map((attempt) => {
                  const percent = attempt.score / Math.max(attempt.maxScore, 1);
                  return (
                    <div key={attempt.id} className="flex items-center gap-3">
                      <span className="w-28 shrink-0 truncate font-mono text-[9px] text-faint">
                        {formatDate(attempt.completedAt)}
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-cobalt"
                          style={{ width: `${Math.round(percent * 100)}%` }}
                        />
                      </div>
                      <span className="w-10 shrink-0 text-right font-mono text-[10px] tabular-nums text-muted">
                        {Math.round(percent * 100)}%
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 flex items-end justify-between gap-3 border-b border-line pb-2">
                <div>
                  <p className="eyebrow">Topic mastery</p>
                  <h2 className="mt-1 font-serif text-[26px] font-semibold">Where the marks are.</h2>
                </div>
                <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-faint">
                  Correct / attempted
                </span>
              </div>
              <div className="mt-3 divide-y divide-line border border-line bg-white">
                {topicIds.map((topic: TopicId) => {
                  const entry = mastery[topic];
                  const percent = entry.total > 0 ? entry.correct / entry.total : 0;
                  return (
                    <div key={topic} className="flex items-center gap-3 px-3 py-3">
                      <span className="w-28 shrink-0 text-[11.5px] text-muted">
                        {topicMeta[topic].short}
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${Math.round(percent * 100)}%`, backgroundColor: topicColors[topic] }}
                        />
                      </div>
                      <span className="w-14 shrink-0 text-right font-mono text-[9px] tabular-nums text-faint">
                        {entry.correct}/{entry.total}
                      </span>
                      <span className="w-9 shrink-0 text-right font-mono text-[9px] tabular-nums text-muted">
                        {formatPercent(entry.correct, entry.total)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-end justify-between gap-3 border-b border-line pb-2">
                <div>
                  <p className="eyebrow">Attempts</p>
                  <h2 className="mt-1 font-serif text-[26px] font-semibold">Paper record</h2>
                </div>
                <FileText size={17} className="text-faint" aria-hidden="true" />
              </div>
              <div className="divide-y divide-line border border-line bg-white px-3">
                {attempts.slice(0, 10).map((attempt) => (
                  <AttemptRow key={attempt.id} attempt={attempt} />
                ))}
              </div>

              <div className="mt-6 flex items-end justify-between gap-3 border-b border-line pb-2">
                <div>
                  <p className="eyebrow">Drill desk</p>
                  <h2 className="mt-1 font-serif text-[22px] font-semibold">Recent practice</h2>
                </div>
                <Link to="/theory" className="font-mono text-[9px] uppercase tracking-[0.1em] text-cobalt">
                  Open theory
                </Link>
              </div>
              {topDrills.length > 0 ? (
                <div className="mt-2 divide-y divide-line border border-line bg-white px-3">
                  {topDrills.map(([key, stat]) => (
                    <div key={key} className="flex items-center justify-between gap-3 py-2.5">
                      <span className="font-mono text-[9px] text-muted">{key.replace('/', ' · ')}</span>
                      <span className="font-mono text-[9px] tabular-nums text-faint">
                        {stat.correct}/{stat.attempted} · best {stat.bestStreak}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 border border-line bg-white px-3 py-4 text-[11px] text-faint">
                  No drills attempted yet. Open a theory module to start a set.
                </p>
              )}

              <div className="mt-5 rounded-md border border-line bg-slate-50/70 p-3">
                <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-faint">
                  A note on storage
                </p>
                <p className="mt-1 text-[10.5px] leading-5 text-muted">
                  Clearing browser data removes this record. Export a JSON snapshot first if you
                  want to keep it.
                </p>
              </div>
            </div>
          </div>
        )}

        {history.length > 0 ? (
          <div className="mt-8 border-t border-line pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-faint">
                Latest {history.length} attempts · oldest to newest
              </p>
              <Link to="/generator" className="btn btn-ghost btn-sm">
                <RotateCcw size={12} aria-hidden="true" />
                Forge another
              </Link>
            </div>
            <div className="mt-2 flex h-10 items-end gap-1">
              {history.map((attempt) => {
                const percent = attempt.score / Math.max(attempt.maxScore, 1);
                return (
                  <div
                    key={attempt.id}
                    className="min-h-[3px] flex-1 rounded-sm bg-cobalt/70"
                    style={{ height: `${Math.max(6, percent * 100)}%` }}
                    title={`${attempt.paperTitle} · ${formatPercent(attempt.score, attempt.maxScore)}`}
                  />
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-faint">
            Stored locally · no account · export anytime
          </p>
          <div className="flex flex-wrap gap-2">
            <Link to="/" className="btn btn-secondary btn-sm">
              Paper library
            </Link>
            <Link to="/theory" className="btn btn-secondary btn-sm">
              Theory &amp; drills
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
