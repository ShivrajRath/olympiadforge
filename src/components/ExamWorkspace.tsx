import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Circle,
  Clock3,
  Flag,
  Minus,
  Pause,
  Play,
  Printer,
  RotateCcw,
  StickyNote,
  Timer,
  X,
} from 'lucide-react';
import type { DivisionConfig, OlympiadConfig } from '../config/olympiads';
import { topicIds, topicMeta } from '../config/olympiads';
import type { ExamPaper, UserAttempt } from '../types/exam';
import type { GradedItem, GradedPaper } from '../lib/grading';
import { gradePaper, scoreBand } from '../lib/grading';
import { cn, formatClock, formatPercent, formatScore } from '../lib/format';
import { maxScore, scoringLong } from '../lib/scoring';
import { saveAttempt, getScratchpad, saveScratchpad } from '../lib/storage';
import { MathText } from './MathText';
import { MathDiagram } from './MathDiagram';
import { Badge, DifficultyMeter, topicColors } from './ui';
import type { PrintMode, PrintOptions } from './paper/PaperDocument';
import { PaperDocument } from './paper/PaperDocument';
import { PrintStudio } from './paper/PrintStudio';
import { correctAnswerLabel, responseLabel, choiceLetters } from '../lib/answers';

type ViewMode = 'print' | 'practice';

interface ExamWorkspaceProps {
  paper: ExamPaper;
  olympiad: OlympiadConfig;
  division: DivisionConfig;
  backTo: string;
  backLabel: string;
  sourceNote?: string;
  share?: ReactNode;
  initialView?: ViewMode;
  initialPrintMode?: PrintMode;
}

function StatusPill({ status }: { status: GradedItem['status'] }) {
  if (status === 'correct') {
    return (
      <Badge tone="emerald">
        <Check size={10} aria-hidden="true" /> Correct
      </Badge>
    );
  }
  if (status === 'blank') {
    return (
      <Badge tone="neutral">
        <Minus size={10} aria-hidden="true" /> Blank
      </Badge>
    );
  }
  return (
    <Badge tone="crimson">
      <X size={10} aria-hidden="true" /> Incorrect
    </Badge>
  );
}

function PracticeQuestion({
  question,
  index,
  total,
  response,
  onResponse,
  flagged,
  onFlag,
  submitted,
  item,
}: {
  question: ExamPaper['questions'][number];
  index: number;
  total: number;
  response: string;
  onResponse: (value: string) => void;
  flagged: boolean;
  onFlag: () => void;
  submitted: boolean;
  item?: GradedItem;
}) {
  const isMcq = question.answerType === 'mcq5' && question.choices;
  const isCorrectChoice = (letter: string) =>
    submitted && letter === question.correctAnswer.toUpperCase();

  return (
    <section
      id={`practice-q-${question.number}`}
      className={cn(
        'question-block scroll-mt-28 border-b border-line pb-6 last:border-b-0',
        submitted && item?.status === 'correct' && 'border-l-2 border-l-emerald pl-4',
        submitted && item?.status === 'wrong' && 'border-l-2 border-l-crimson pl-4',
        submitted && item?.status === 'blank' && 'border-l-2 border-l-slate-300 pl-4',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center border border-line bg-slate-50 font-mono text-[12px] font-medium tabular-nums text-ink">
            {String(question.number).padStart(2, '0')}
          </span>
          <div>
            <p className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-faint">
              {topicMeta[question.topic].short} · {formatScore(question.points)} pt
              {question.points === 1 ? '' : 's'}
            </p>
            <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-slate-400">
              Problem {index + 1} of {total}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <DifficultyMeter level={question.difficulty} label={false} />
          <button
            type="button"
            onClick={onFlag}
            data-flagged={flagged}
            className="flag-button"
            aria-pressed={flagged}
            title={flagged ? 'Remove flag' : 'Flag for review'}
          >
            <Flag size={11} aria-hidden="true" />
            {flagged ? 'Flagged' : 'Flag'}
          </button>
        </div>
      </div>

      <div className="mt-3 text-[15px] leading-[1.65] text-ink">
        <MathText text={question.stemLatex} />
      </div>
      {question.diagram ? <MathDiagram spec={question.diagram} /> : null}

      {isMcq ? (
        <div
          className="mt-4 grid gap-1.5 sm:grid-cols-2"
          role="group"
          aria-label={`Answer choices for problem ${question.number}`}
        >
          {question.choices?.map((choice, choiceIndex) => {
            const letter = choiceLetters[choiceIndex];
            const selected = response.toUpperCase() === letter;
            const correct = isCorrectChoice(letter);
            const wrongPick = submitted && selected && !correct;
            return (
              <button
                key={letter}
                type="button"
                disabled={submitted}
                onClick={() => onResponse(selected ? '' : letter)}
                data-selected={selected}
                aria-pressed={selected}
                className={cn(
                  'choice-bubble',
                  correct && 'border-emerald bg-emerald/[0.06]',
                  wrongPick && 'border-crimson bg-crimson/[0.05]',
                  submitted && 'disabled:opacity-100',
                )}
              >
                <span
                  className={cn(
                    'choice-letter',
                    correct && 'border-emerald bg-emerald text-white',
                    wrongPick && 'border-crimson bg-crimson text-white',
                  )}
                >
                  {letter}
                </span>
                <span className="text-[14px] text-ink">
                  <MathText text={choice} />
                </span>
                {correct ? (
                  <Check size={14} className="ml-auto text-emerald" aria-label="Correct choice" />
                ) : null}
                {wrongPick ? (
                  <X size={14} className="ml-auto text-crimson" aria-label="Your incorrect choice" />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : submitted ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px]">
          <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-faint">
            Your answer
          </span>
          <span
            className={cn(
              'font-mono text-[13px] font-medium',
              item?.correct ? 'text-emerald' : 'text-crimson',
            )}
          >
            {responseLabel(question, response)}
          </span>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            value={response}
            onChange={(event) => onResponse(event.target.value)}
            className="math-answer-input w-full max-w-[15rem]"
            placeholder="Exact answer"
            inputMode={
              question.answerType === 'integer' || question.answerType === 'decimal'
                ? 'decimal'
                : 'text'
            }
            autoComplete="off"
            spellCheck={false}
            aria-label={`Answer for problem ${question.number}`}
          />
          {question.unitLabel ? (
            <span className="font-serif text-[13px] italic text-muted">{question.unitLabel}</span>
          ) : null}
          <span className="text-[10px] text-faint">Fractions like 3/7 are accepted.</span>
        </div>
      )}

      {submitted && item ? (
        <div className="mt-4 rounded-md border border-line bg-slate-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <StatusPill status={item.status} />
            <p className="font-mono text-[10px] text-muted">
              Correct answer:{' '}
              <span className="font-medium text-ink">{correctAnswerLabel(question)}</span>
            </p>
          </div>
          <div className="mt-3 border-t border-line pt-3">
            <p className="font-mono text-[8.5px] uppercase tracking-[0.13em] text-faint">
              Solution
            </p>
            <div className="mt-1 text-[13px] leading-relaxed text-muted">
              <MathText text={question.solutionLatex} />
            </div>
          </div>
          {question.olympiadTrick ? (
            <div className="mt-3 border-l-2 border-amber bg-amber/[0.05] px-3 py-2">
              <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-amber">
                Key insight
              </p>
              <p className="mt-0.5 text-[12px] leading-relaxed text-muted">
                <MathText text={question.olympiadTrick} />
              </p>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function TopicBreakdown({ result }: { result: GradedPaper }) {
  return (
    <div className="border border-line">
      {topicIds
        .filter((topic) => (result.byTopic[topic]?.total ?? 0) > 0)
        .map((topic) => {
          const entry = result.byTopic[topic];
          const percent = entry.total > 0 ? entry.correct / entry.total : 0;
          return (
            <div
              key={topic}
              className="flex items-center gap-3 border-b border-line px-3 py-2.5 last:border-b-0"
            >
              <span className="w-28 shrink-0 text-[12px] text-muted">
                {topicMeta[topic].short}
              </span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.round(percent * 100)}%`,
                    backgroundColor: topicColors[topic],
                  }}
                />
              </div>
              <span className="w-16 shrink-0 text-right font-mono text-[10px] tabular-nums text-muted">
                {entry.correct}/{entry.total}
              </span>
              <span className="w-9 shrink-0 text-right font-mono text-[10px] tabular-nums text-faint">
                {formatPercent(entry.correct, entry.total)}
              </span>
            </div>
          );
        })}
    </div>
  );
}

function ResultSummary({
  result,
  paper,
  division,
  onRetake,
  onPrintKey,
  backTo,
  backLabel,
}: {
  result: GradedPaper;
  paper: ExamPaper;
  division: DivisionConfig;
  onRetake: () => void;
  onPrintKey: () => void;
  backTo: string;
  backLabel: string;
}) {
  const percent = result.maxScore > 0 ? result.score / result.maxScore : 0;
  const band = scoreBand(percent);
  return (
    <div id="exam-results" className="scroll-mt-28">
      <div className="card overflow-hidden">
        <div className="border-b border-ink/10 bg-slate-50/80 px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow">Attempt graded</p>
              <h2 className="mt-1 font-serif text-2xl font-semibold">{paper.title}</h2>
            </div>
            <Badge
              tone={
                band.tone === 'emerald'
                  ? 'emerald'
                  : band.tone === 'cobalt'
                    ? 'cobalt'
                    : band.tone === 'amber'
                      ? 'amber'
                      : 'crimson'
              }
            >
              {band.label}
            </Badge>
          </div>
        </div>
        <div className="grid gap-6 px-5 py-5 sm:grid-cols-[1fr_1.3fr]">
          <div className="border-b border-line pb-4 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-6">
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">Score</p>
            <p className="mt-1 font-mono text-[44px] font-medium leading-none tabular-nums text-ink">
              {formatScore(result.score)}
              <span className="text-[22px] text-faint"> / {formatScore(result.maxScore)}</span>
            </p>
            <p className="mt-2 font-mono text-[11px] text-muted">
              {formatPercent(result.score, result.maxScore)} of the official maximum
            </p>
            <p className="mt-4 text-[11px] leading-relaxed text-faint">{scoringLong(division)}</p>
          </div>
          <div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-faint">Correct</p>
                <p className="mt-1 font-mono text-[22px] font-medium tabular-nums text-emerald">
                  {result.correctCount}
                </p>
              </div>
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-faint">Wrong</p>
                <p className="mt-1 font-mono text-[22px] font-medium tabular-nums text-crimson">
                  {result.wrongCount}
                </p>
              </div>
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-faint">Blank</p>
                <p className="mt-1 font-mono text-[22px] font-medium tabular-nums text-muted">
                  {result.blankCount}
                </p>
              </div>
            </div>
            <div className="mt-5">
              <p className="font-mono text-[9px] uppercase tracking-[0.13em] text-faint">
                Topic diagnostics
              </p>
              <div className="mt-2">
                <TopicBreakdown result={result} />
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-line bg-slate-50/60 px-5 py-3">
          <button type="button" onClick={onRetake} className="btn btn-primary btn-sm">
            <RotateCcw size={13} aria-hidden="true" />
            Retake paper
          </button>
          <button type="button" onClick={onPrintKey} className="btn btn-secondary btn-sm">
            <Printer size={13} aria-hidden="true" />
            Print answer key
          </button>
          <Link to={backTo} className="btn btn-ghost btn-sm">
            <ArrowLeft size={13} aria-hidden="true" />
            {backLabel}
          </Link>
          <p className="ml-auto font-mono text-[9px] uppercase tracking-[0.1em] text-faint">
            Saved to this browser
          </p>
        </div>
      </div>
    </div>
  );
}

function ConfirmDialog({
  open,
  blank,
  flagged,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  blank: number;
  flagged: number;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;
  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-title"
    >
      <div className="w-full max-w-md rounded-lg border border-line bg-white p-5 shadow-sheet">
        <p className="eyebrow">Finish attempt</p>
        <h2 id="submit-title" className="mt-1 font-serif text-2xl font-semibold">
          Submit your paper?
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          This will grade your responses and save the result to your progress dashboard. You can
          review every solution afterwards.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded border border-line bg-slate-50 px-3 py-2">
            <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-faint">Unanswered</p>
            <p className="font-mono text-lg font-medium tabular-nums">{blank}</p>
          </div>
          <div className="rounded border border-line bg-slate-50 px-3 py-2">
            <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-faint">Flagged</p>
            <p className="font-mono text-lg font-medium tabular-nums">{flagged}</p>
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="btn btn-secondary">
            Keep working
          </button>
          <button type="button" onClick={onConfirm} className="btn btn-primary">
            Submit &amp; grade
          </button>
        </div>
      </div>
    </div>
  );
}

export function ExamWorkspace({
  paper,
  olympiad,
  division,
  backTo,
  backLabel,
  sourceNote,
  share,
  initialView = 'print',
  initialPrintMode = 'student',
}: ExamWorkspaceProps) {
  const totalSeconds = paper.timeLimitMinutes * 60;
  const [view, setView] = useState<ViewMode>(initialView);
  const [mode, setMode] = useState<PrintMode>(initialPrintMode);
  const [options, setOptions] = useState<PrintOptions>({
    showNameBox: true,
    showOmr: division.answerFormat === 'mcq5',
    scale: 'standard',
  });
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [flags, setFlags] = useState<Set<string>>(new Set());
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<GradedPaper | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [untimed, setUntimed] = useState(false);
  const [running, setRunning] = useState(false);
  const [remaining, setRemaining] = useState(totalSeconds);
  const [elapsed, setElapsed] = useState(0);
  const [scratch, setScratch] = useState(() => getScratchpad(paper.id));
  const [scratchSaved, setScratchSaved] = useState(true);
  const questionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setView(initialView);
  }, [initialView]);

  useEffect(() => {
    setMode(initialPrintMode);
  }, [initialPrintMode]);

  const answered = useMemo(
    () => Object.values(responses).filter((value) => value.trim().length > 0).length,
    [responses],
  );
  const blank = paper.questions.length - answered;
  const timeUp = !untimed && remaining <= 0;

  useEffect(() => {
    if (!running || submitted) return;
    const id = window.setInterval(() => {
      setElapsed((value) => value + 1);
      if (!untimed) {
        setRemaining((value) => {
          if (value <= 1) {
            window.clearInterval(id);
            setRunning(false);
            return 0;
          }
          return value - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, untimed, submitted]);

  useEffect(() => {
    setScratchSaved(false);
    const id = window.setTimeout(() => {
      saveScratchpad(paper.id, scratch);
      setScratchSaved(true);
    }, 500);
    return () => window.clearTimeout(id);
  }, [scratch, paper.id]);

  useEffect(() => {
    if (submitted) {
      document.getElementById('exam-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [submitted]);

  const setResponse = (questionId: string, value: string) => {
    setResponses((prev) => ({ ...prev, [questionId]: value }));
  };

  const toggleFlag = (questionId: string) => {
    setFlags((prev) => {
      const next = new Set(prev);
      if (next.has(questionId)) next.delete(questionId);
      else next.add(questionId);
      return next;
    });
  };

  const submit = () => {
    const graded = gradePaper(paper, responses);
    const attempt: UserAttempt = {
      id: `${paper.id}-${Date.now()}`,
      paperId: paper.id,
      olympiadId: paper.olympiadId,
      gradeId: paper.gradeId,
      paperNumber: paper.paperNumber,
      paperTitle: paper.title,
      completedAt: new Date().toISOString(),
      score: graded.score,
      maxScore: graded.maxScore,
      correctCount: graded.correctCount,
      wrongCount: graded.wrongCount,
      blankCount: graded.blankCount,
      totalQuestions: graded.totalQuestions,
      elapsedSeconds: elapsed,
      byTopic: graded.byTopic,
      responses: graded.items.map((item) => ({
        questionId: item.question.id,
        response: item.response,
        correct: item.correct,
      })),
    };
    saveAttempt(attempt);
    setResult(graded);
    setSubmitted(true);
    setRunning(false);
    setConfirmOpen(false);
  };

  const retake = () => {
    setResponses({});
    setFlags(new Set());
    setSubmitted(false);
    setResult(null);
    setRemaining(totalSeconds);
    setElapsed(0);
    setRunning(false);
    setConfirmOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startTimer = () => {
    if (timeUp) {
      setRemaining(totalSeconds);
      setElapsed(0);
    }
    setRunning(true);
  };

  const resetTimer = () => {
    setRunning(false);
    setRemaining(totalSeconds);
    setElapsed(0);
  };

  const scrollToQuestion = (number: number) => {
    document
      .getElementById(`practice-q-${number}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const printFromPractice = () => {
    setMode('student');
    window.setTimeout(() => window.print(), 50);
  };

  const itemById = useMemo(
    () => new Map((result?.items ?? []).map((item) => [item.question.id, item])),
    [result],
  );

  return (
    <div ref={questionRef}>
      <div className="no-print border-b border-line bg-paper">
        <div className="container-editorial py-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="cobalt">{olympiad.shortName}</Badge>
                <Badge>{division.label}</Badge>
                <Badge tone="amber">
                  {paper.paperNumber > 0
                    ? `Mock set ${String(paper.paperNumber).padStart(2, '0')}`
                    : 'Generated set'}
                </Badge>
              </div>
              <h1 className="mt-3 font-serif text-3xl font-semibold tracking-[-0.015em] sm:text-4xl">
                {paper.title}
              </h1>
              <p className="mt-1.5 text-sm text-muted">
                {olympiad.name} · {paper.questions.length} problems ·{' '}
                {paper.timeLimitMinutes} minutes · {maxScore(division)} points maximum
              </p>
              {sourceNote ? (
                <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.1em] text-faint">
                  {sourceNote}
                </p>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {share}
              <Link to={backTo} className="btn btn-secondary btn-sm">
                <ArrowLeft size={13} aria-hidden="true" />
                {backLabel}
              </Link>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-md border border-line bg-white p-0.5">
              <button
                type="button"
                onClick={() => setView('print')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors',
                  view === 'print' ? 'bg-ink text-paper' : 'text-faint hover:text-ink',
                )}
              >
                <Printer size={12} aria-hidden="true" />
                Print preview
              </button>
              <button
                type="button"
                onClick={() => setView('practice')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors',
                  view === 'practice' ? 'bg-ink text-paper' : 'text-faint hover:text-ink',
                )}
              >
                <Timer size={12} aria-hidden="true" />
                Practice mode
              </button>
            </div>
            <div className="flex items-center gap-2">
              {running ? (
                <span className="inline-flex items-center gap-1.5 rounded border border-cobalt/25 bg-cobalt/[0.05] px-2 py-1 font-mono text-[10px] tabular-nums text-cobalt">
                  <Clock3 size={11} aria-hidden="true" />
                  {untimed ? 'Untimed' : formatClock(remaining)}
                </span>
              ) : null}
              {submitted && result ? (
                <Badge tone={result.score / Math.max(result.maxScore, 1) >= 0.6 ? 'emerald' : 'amber'}>
                  Scored {formatScore(result.score)} / {formatScore(result.maxScore)}
                </Badge>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {view === 'print' ? (
        <div className="container-editorial py-8">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="lg:order-2">
              <PrintStudio
                paper={paper}
                division={division}
                mode={mode}
                onModeChange={setMode}
                options={options}
                onOptionsChange={setOptions}
                onPrint={() => window.print()}
              />
            </div>
            <div className="lg:order-1">
              <div className="paper-stage">
                <PaperDocument
                  paper={paper}
                  olympiad={olympiad}
                  division={division}
                  mode={mode}
                  options={options}
                  sourceNote={sourceNote}
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="no-print">
          <div className="sticky top-[70px] z-30 border-b border-line bg-paper/95 backdrop-blur">
            <div className="container-editorial flex flex-wrap items-center justify-between gap-3 py-2.5">
              <div className="flex items-center gap-4">
                <div className="flex items-baseline gap-2">
                  <span
                    className={cn(
                      'font-mono text-[22px] font-medium tabular-nums leading-none',
                      timeUp ? 'text-crimson' : remaining < 300 ? 'text-amber' : 'text-ink',
                    )}
                  >
                    {untimed ? '∞' : formatClock(remaining)}
                  </span>
                  <span className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-faint">
                    {untimed ? 'Untimed' : timeUp ? 'Time up' : 'Remaining'}
                  </span>
                </div>
                <div className="hidden items-center gap-2 sm:flex">
                  {!submitted ? (
                    <>
                      <button
                        type="button"
                        onClick={() => (running ? setRunning(false) : startTimer())}
                        className="btn btn-secondary btn-sm"
                        disabled={timeUp && !untimed}
                      >
                        {running ? (
                          <Pause size={12} aria-hidden="true" />
                        ) : (
                          <Play size={12} aria-hidden="true" />
                        )}
                        {running ? 'Pause' : 'Start timer'}
                      </button>
                      <button
                        type="button"
                        onClick={resetTimer}
                        className="btn btn-ghost btn-sm"
                        title="Reset timer"
                      >
                        <RotateCcw size={12} aria-hidden="true" />
                      </button>
                      <label className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.08em] text-faint">
                        <input
                          type="checkbox"
                          checked={untimed}
                          onChange={(event) => setUntimed(event.target.checked)}
                          className="h-3.5 w-3.5 rounded border-slate-300 accent-cobalt"
                        />
                        Untimed
                      </label>
                    </>
                  ) : null}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="hidden items-center gap-2 sm:flex">
                  <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-cobalt transition-all"
                      style={{ width: `${(answered / paper.questions.length) * 100}%` }}
                    />
                  </div>
                  <span className="font-mono text-[9px] tabular-nums text-faint">
                    {answered}/{paper.questions.length} answered
                  </span>
                </div>
                <button type="button" onClick={printFromPractice} className="btn btn-secondary btn-sm">
                  <Printer size={12} aria-hidden="true" />
                  <span className="hidden sm:inline">Print booklet</span>
                </button>
                {!submitted ? (
                  <button
                    type="button"
                    onClick={() => setConfirmOpen(true)}
                    className="btn btn-primary btn-sm"
                  >
                    Submit
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          <div className="container-editorial py-8">
            {timeUp && !submitted ? (
              <div className="mb-5 border border-crimson/30 bg-crimson/[0.04] px-4 py-3">
                <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-crimson">
                  Time is up
                </p>
                <p className="mt-1 text-[13px] text-muted">
                  The countdown has ended. Submit when ready; your current answers will be graded.
                </p>
              </div>
            ) : null}

            {submitted && result ? (
              <div className="mb-6">
                <ResultSummary
                  result={result}
                  paper={paper}
                  division={division}
                  onRetake={retake}
                  onPrintKey={() => {
                    setMode('key');
                    setView('print');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  backTo={backTo}
                  backLabel={backLabel}
                />
              </div>
            ) : null}

            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_250px]">
              <div className="min-w-0">
                <div className="card px-5 py-6 sm:px-8 sm:py-8">
                  <div className="mb-5 flex items-baseline justify-between border-b border-ink/15 pb-3">
                    <div>
                      <p className="eyebrow">{submitted ? 'Review & solutions' : 'Practice paper'}</p>
                      <h2 className="mt-1 font-serif text-2xl font-semibold">{paper.title}</h2>
                    </div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-faint">
                      {division.label}
                    </p>
                  </div>
                  <div className="space-y-6">
                    {paper.questions.map((question, index) => (
                      <PracticeQuestion
                        key={question.id}
                        question={question}
                        index={index}
                        total={paper.questions.length}
                        response={responses[question.id] ?? ''}
                        onResponse={(value) => setResponse(question.id, value)}
                        flagged={flags.has(question.id)}
                        onFlag={() => toggleFlag(question.id)}
                        submitted={submitted}
                        item={itemById.get(question.id)}
                      />
                    ))}
                  </div>
                  {!submitted ? (
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-ink/15 pt-4">
                      <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-faint">
                        {blank} unanswered · {flags.size} flagged
                      </p>
                      <button
                        type="button"
                        onClick={() => setConfirmOpen(true)}
                        className="btn btn-primary"
                      >
                        Submit paper
                        <ChevronRight size={14} aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-ink/15 pt-4">
                      <p className="text-[12px] text-faint">
                        Every solution is shown above. Retake the set for a fresh attempt.
                      </p>
                      <button type="button" onClick={retake} className="btn btn-secondary">
                        <RotateCcw size={14} aria-hidden="true" />
                        Retake
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <aside className="no-print space-y-4 lg:sticky lg:top-[132px] lg:self-start">
                <div className="card p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-[9px] uppercase tracking-[0.13em] text-faint">
                      Question palette
                    </p>
                    <span className="font-mono text-[9px] text-faint">
                      {answered}/{paper.questions.length}
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-6 gap-1.5">
                    {paper.questions.map((question) => {
                      const isAnswered = (responses[question.id] ?? '').trim().length > 0;
                      const isFlagged = flags.has(question.id);
                      const gradedItem = itemById.get(question.id);
                      return (
                        <button
                          key={question.id}
                          type="button"
                          onClick={() => scrollToQuestion(question.number)}
                          title={`Problem ${question.number}${isFlagged ? ' · flagged' : ''}`}
                          className={cn(
                            'flex h-7 items-center justify-center rounded border font-mono text-[10px] tabular-nums transition-colors',
                            submitted && gradedItem?.status === 'correct' &&
                              'border-emerald/40 bg-emerald/10 text-emerald',
                            submitted && gradedItem?.status === 'wrong' &&
                              'border-crimson/30 bg-crimson/[0.06] text-crimson',
                            submitted && gradedItem?.status === 'blank' &&
                              'border-line bg-slate-50 text-faint',
                            !submitted && isAnswered && 'border-cobalt bg-cobalt text-white',
                            !submitted && !isAnswered && 'border-line bg-white text-muted hover:border-slate-300',
                            isFlagged && !submitted && 'ring-1 ring-amber',
                          )}
                >
                          {question.number}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-3 border-t border-line pt-2.5 font-mono text-[8px] uppercase tracking-[0.08em] text-faint">
                    <span className="flex items-center gap-1">
                      <Circle size={7} className="fill-cobalt text-cobalt" /> answered
                    </span>
                    <span className="flex items-center gap-1">
                      <Flag size={8} className="text-amber" /> flagged
                    </span>
                  </div>
                </div>

                <div className="card p-4">
                  <div className="flex w-full items-center justify-between text-left">
                    <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.13em] text-faint">
                      <StickyNote size={11} aria-hidden="true" /> Scratchpad
                    </span>
                    <span className="font-mono text-[8px] uppercase tracking-[0.08em] text-faint">
                      {scratchSaved ? 'Saved' : 'Saving…'}
                    </span>
                  </div>
                  <textarea
                    value={scratch}
                    onChange={(event) => setScratch(event.target.value)}
                    rows={7}
                    placeholder="Rough work, cases, and reminders. Saved in this browser."
                    className="mt-2 w-full resize-y rounded border border-line bg-slate-50/60 p-2 font-mono text-[11px] leading-relaxed text-ink placeholder:text-slate-400 focus:border-cobalt focus:outline-none"
                    spellCheck={false}
                    aria-label="Scratchpad notes"
                  />
                </div>

                <div className="rounded-md border border-line bg-white p-3">
                  <p className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-faint">
                    Scoring
                  </p>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                    {scoringLong(division)}
                  </p>
                </div>
              </aside>
            </div>
          </div>
        </div>
      )}

      {/* Available to the printer from practice mode without duplicating the
          preview already on screen. */}
      {view === 'practice' ? (
        <div className="print-doc-hidden" aria-hidden="true">
          <div className="paper-stage">
            <PaperDocument
              paper={paper}
              olympiad={olympiad}
              division={division}
              mode={mode}
              options={options}
              sourceNote={sourceNote}
            />
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmOpen}
        blank={blank}
        flagged={flags.size}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={submit}
      />
    </div>
  );
}
