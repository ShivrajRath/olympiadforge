import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ChevronRight,
  FileText,
  GraduationCap,
  Printer,
  Sparkles,
} from 'lucide-react';
import type { PaperSummary, UserAttempt } from '../types/exam';
import { getOlympiad } from '../config/olympiads';
import type { DivisionConfig } from '../config/olympiads';
import { loadManifest } from '../lib/data';
import { useAsync } from '../lib/useAsync';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import { getAttempts } from '../lib/storage';
import { cn, formatDate, formatPercent, formatScore, pad2 } from '../lib/format';
import { maxScore, scoringHeadline } from '../lib/scoring';
import { Breadcrumbs } from '../components/Breadcrumbs';
import {
  Badge,
  DifficultyMeter,
  EmptyState,
  TopicBar,
  topicColors,
} from '../components/ui';
import { topicIds, topicMeta } from '../config/olympiads';

function bestAttempts(attempts: UserAttempt[]): Map<string, UserAttempt> {
  const map = new Map<string, UserAttempt>();
  for (const attempt of attempts) {
    const current = map.get(attempt.paperId);
    if (
      !current ||
      attempt.score / Math.max(attempt.maxScore, 1) >
        current.score / Math.max(current.maxScore, 1)
    ) {
      map.set(attempt.paperId, attempt);
    }
  }
  return map;
}

function PaperRow({
  olympiadId,
  division,
  paper,
  best,
}: {
  olympiadId: string;
  division: DivisionConfig;
  paper: PaperSummary;
  best?: UserAttempt;
}) {
  const examPath = `/exam/${olympiadId}/${division.id}/paper-${pad2(paper.number)}`;
  const percent = best ? best.score / Math.max(best.maxScore, 1) : 0;
  return (
    <div className="group grid gap-4 px-4 py-5 transition-colors hover:bg-slate-50/70 sm:px-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)_auto] lg:items-center">
      <div>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-faint">
            Set {pad2(paper.number)}
          </span>
          <h3 className="font-serif text-[19px] font-semibold leading-tight text-ink">
            {paper.title}
          </h3>
          {best ? (
            <Badge tone="emerald">
              Best {formatScore(best.score)}/{formatScore(best.maxScore)}
            </Badge>
          ) : (
            <Badge>Not attempted</Badge>
          )}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[9px] uppercase tracking-[0.08em] text-faint">
          <span>{paper.questionCount} problems</span>
          <span>{division.timeLimitMinutes} min</span>
          <span>{maxScore(division)} points</span>
          <DifficultyMeter level={paper.difficulty} />
        </div>
        {best ? (
          <p className="mt-1.5 text-[10px] text-faint">
            Last attempt {formatDate(best.completedAt)} · {formatPercent(percent, 1)} ·{' '}
            {best.correctCount} correct
          </p>
        ) : null}
      </div>
      <div>
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-faint">
            Topic distribution
          </span>
          <div className="flex items-center gap-1">
            {topicIds
              .filter((topic) => (paper.topicCounts[topic] ?? 0) > 0)
              .map((topic) => (
                <span
                  key={topic}
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: topicColors[topic] }}
                  title={`${topicMeta[topic].short}: ${paper.topicCounts[topic]}`}
                />
              ))}
          </div>
        </div>
        <TopicBar counts={paper.topicCounts} className="mt-1.5" height={6} />
        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[8px] uppercase tracking-[0.06em] text-faint">
          {topicIds
            .filter((topic) => (paper.topicCounts[topic] ?? 0) > 0)
            .slice(0, 4)
            .map((topic) => (
              <span key={topic}>
                {topicMeta[topic].short} {paper.topicCounts[topic]}
              </span>
            ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1.5 lg:justify-end">
        <Link to={`${examPath}?view=practice`} className="btn btn-primary btn-sm">
          <FileText size={12} aria-hidden="true" />
          Take online
        </Link>
        <Link to={`${examPath}?view=print`} className="btn btn-secondary btn-sm">
          <Printer size={12} aria-hidden="true" />
          Print
        </Link>
        <Link
          to={`${examPath}?view=print&print=solutions`}
          className="btn btn-ghost btn-sm"
        >
          <GraduationCap size={12} aria-hidden="true" />
          Solutions
        </Link>
      </div>
    </div>
  );
}

export default function OlympiadPage() {
  const { olympiadId = '' } = useParams();
  const olympiad = getOlympiad(olympiadId);
  const [activeDivisionId, setActiveDivisionId] = useState(
    olympiad?.divisions[0]?.id ?? '',
  );
  const [attempts] = useState<UserAttempt[]>(() => getAttempts());
  const manifest = useAsync(loadManifest, []);
  useDocumentTitle(olympiad?.shortName ?? 'Contest');

  const division =
    olympiad?.divisions.find((item) => item.id === activeDivisionId) ??
    olympiad?.divisions[0];

  const papers = useMemo<PaperSummary[]>(() => {
    if (!olympiad || !division) return [];
    const entry = manifest.data?.olympiads.find((item) => item.id === olympiad.id);
    const manifestDivision = entry?.divisions.find((item) => item.id === division.id);
    if (manifestDivision?.papers?.length) return manifestDivision.papers;
    return Array.from({ length: 10 }, (_, index) => ({
      id: `paper-${pad2(index + 1)}`,
      number: index + 1,
      title: `Mock Paper ${pad2(index + 1)}`,
      difficulty: 3,
      totalPoints: division.questionCount,
      questionCount: division.questionCount,
      estimatedMinutes: division.timeLimitMinutes,
      topicCounts: Object.fromEntries(topicIds.map((topic) => [topic, 0])) as PaperSummary['topicCounts'],
    }));
  }, [manifest.data, olympiad, division]);

  const best = useMemo(() => bestAttempts(attempts), [attempts]);

  if (!olympiad || !division) {
    return (
      <div className="container-editorial py-20">
        <EmptyState
          title="Contest not found"
          body="This contest code is not part of the current edition. The library index lists all six contest families."
          action={
            <Link to="/" className="btn btn-primary">
              Return to the library
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <div className="border-b border-line bg-white/50">
        <div className="container-editorial py-6">
          <Breadcrumbs
            items={[{ label: 'Library', to: '/' }, { label: olympiad.shortName }]}
          />
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.35fr_0.65fr]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-faint">
                  Contest {olympiad.index}
                </span>
                <Badge tone="cobalt">{olympiad.divisions.length} divisions</Badge>
                <Badge>10 sets per division</Badge>
              </div>
              <div className="mt-3 flex items-start gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center border border-ink bg-ink font-serif text-3xl italic leading-none text-paper">
                  {olympiad.monogram}
                </span>
                <div>
                  <h1 className="font-serif text-3xl font-semibold leading-[1.08] tracking-[-0.015em] sm:text-[40px]">
                    {olympiad.name}
                  </h1>
                  <p className="mt-1 font-serif text-[17px] italic text-muted">
                    {olympiad.tagline}
                  </p>
                </div>
              </div>
              <p className="mt-4 max-w-2xl text-[13.5px] leading-6 text-muted">
                {olympiad.about}
              </p>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[9px] uppercase tracking-[0.1em] text-faint">
                <span>{olympiad.formatLine}</span>
                <span>{olympiad.gradeLine}</span>
                <span>{olympiad.timeLine}</span>
              </div>
            </div>
            <div className="card self-start p-4">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">
                At a glance
              </p>
              <dl className="mt-2 divide-y divide-line text-[11.5px]">
                {[
                  ['Format', olympiad.formatLine],
                  ['Scoring', olympiad.scoringLine],
                  ['Answer sheet', division.answerFormat === 'mcq5' ? 'A–E bubbles / choices' : 'Exact short answer'],
                  ['Maximum', `${maxScore(division)} points (${division.label})`],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 py-2">
                    <dt className="shrink-0 text-faint">{label}</dt>
                    <dd className="text-right text-muted">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 font-mono text-[8px] uppercase tracking-[0.1em] text-faint">
                Scoring headline
              </p>
              <p className="mt-1 text-[11px] leading-5 text-muted">
                {scoringHeadline(division)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container-editorial py-8">
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar" role="tablist" aria-label="Division">
          {olympiad.divisions.map((item) => {
            const active = item.id === division.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveDivisionId(item.id)}
                className={cn(
                  'shrink-0 rounded-md border px-3.5 py-2 text-left transition-colors',
                  active
                    ? 'border-ink bg-ink text-paper'
                    : 'border-line bg-white text-muted hover:border-slate-300',
                )}
              >
                <span className="block font-mono text-[10px] uppercase tracking-[0.1em]">
                  {item.shortLabel}
                </span>
                <span
                  className={cn(
                    'mt-0.5 block text-[10px]',
                    active ? 'text-slate-300' : 'text-faint',
                  )}
                >
                  {item.grades}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Paper library</p>
            <h2 className="mt-1 font-serif text-[28px] font-semibold leading-tight">
              {division.label} · ten mock sets
            </h2>
            <p className="mt-1 text-[12.5px] text-muted">
              {division.questionCount} problems · {division.timeLimitMinutes} minutes ·{' '}
              {maxScore(division)} points maximum · {division.grades}
            </p>
          </div>
          <Link
            to={`/generator?olympiad=${olympiad.id}&grade=${division.id}`}
            className="btn btn-secondary btn-sm"
          >
            <Sparkles size={13} aria-hidden="true" />
            Forge a new set
          </Link>
        </div>

        <div className="mt-4 border-y border-line bg-white">
          {papers.map((paper) => (
            <div key={paper.id} className="border-b border-line last:border-b-0">
              <PaperRow
                olympiadId={olympiad.id}
                division={division}
                paper={paper}
                best={best.get(`${olympiad.id}-${division.id}-${paper.id}`) ?? best.get(paper.id)}
              />
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="border border-line bg-white p-4">
            <p className="eyebrow">Contest brief</p>
            <h3 className="mt-1 font-serif text-lg font-semibold">Rules in force</h3>
            <ul className="mt-2 space-y-1.5 text-[11.5px] leading-5 text-muted">
              {olympiad.rules.map((rule) => (
                <li key={rule} className="flex gap-2">
                  <ChevronRight size={11} className="mt-1 shrink-0 text-slate-400" aria-hidden="true" />
                  {rule}
                </li>
              ))}
            </ul>
          </div>
          <div className="border border-line bg-white p-4">
            <p className="eyebrow">Booklet design</p>
            <h3 className="mt-1 font-serif text-lg font-semibold">What prints</h3>
            <ul className="mt-2 space-y-1.5 text-[11.5px] leading-5 text-muted">
              <li>Contest masthead and cover instructions</li>
              <li>
                {division.answerFormat === 'mcq5'
                  ? 'Five-choice layout with optional OMR bubble sheet'
                  : 'Right-hand answer boxes or unit-labelled answer blanks'}
              </li>
              <li>Student name / date / score panel (toggleable)</li>
              <li>Optional quick key or full solutions guide</li>
            </ul>
          </div>
          <div className="border border-line bg-white p-4">
            <p className="eyebrow">Provenance</p>
            <h3 className="mt-1 font-serif text-lg font-semibold">Verified by construction</h3>
            <p className="mt-2 text-[11.5px] leading-5 text-muted">
              Every answer is computed by a programmatic solver at build time, then checked
              against the contest blueprint: question count, point total, distinct choices, KaTeX
              syntax, and a non-empty solution.
            </p>
            <p className="mt-2 font-mono text-[8.5px] uppercase tracking-[0.1em] text-faint">
              {manifest.data?.counts.papers ?? 290} papers ·{' '}
              {manifest.data?.counts.questions?.toLocaleString() ?? '6,000+'} items
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
