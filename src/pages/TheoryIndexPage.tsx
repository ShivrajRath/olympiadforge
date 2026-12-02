import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  GraduationCap,
  Lightbulb,
  PenLine,
} from 'lucide-react';
import type { GradeBand, TheoryBandSummary } from '../types/exam';
import { gradeBands, topicIds, topicMeta } from '../config/olympiads';
import { loadManifest } from '../lib/data';
import { useAsync } from '../lib/useAsync';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import { cn } from '../lib/format';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Badge, EmptyState, SectionHead, topicColors } from '../components/ui';

function BandTabs({
  active,
  onChange,
}: {
  active: GradeBand;
  onChange: (band: GradeBand) => void;
}) {
  return (
    <div
      className="flex gap-2 overflow-x-auto pb-1 no-scrollbar"
      role="tablist"
      aria-label="Grade band"
    >
      {gradeBands.map((band) => {
        const selected = band.id === active;
        return (
          <button
            key={band.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(band.id)}
            className={cn(
              'shrink-0 rounded-md border px-3.5 py-2 text-left transition-colors',
              selected
                ? 'border-ink bg-ink text-paper'
                : 'border-line bg-white text-muted hover:border-slate-300',
            )}
          >
            <span className="block font-mono text-[10px] uppercase tracking-[0.1em]">
              {band.label}
            </span>
            <span
              className={cn(
                'mt-0.5 block text-[10px]',
                selected ? 'text-slate-300' : 'text-faint',
              )}
            >
              {band.grades}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function ModuleCard({
  band,
  module,
}: {
  band: GradeBand;
  module: TheoryBandSummary['modules'][number];
}) {
  const meta = topicMeta[module.topic];
  return (
    <Link
      to={`/theory/${band}/${module.topic}`}
      className="card card-hover group flex flex-col p-5"
      style={{ borderTopWidth: 3, borderTopColor: topicColors[module.topic] }}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="font-mono text-[9px] uppercase tracking-[0.13em] text-faint">
          {meta.short}
        </span>
        <ArrowRight
          size={14}
          className="text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-cobalt"
          aria-hidden="true"
        />
      </div>
      <h3 className="mt-2 font-serif text-[21px] font-semibold leading-tight text-ink">
        {module.title}
      </h3>
      <p className="mt-1.5 text-[12px] leading-5 text-muted">{module.tagline}</p>
      <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
        <Badge>{module.formulaCount} formulas</Badge>
        <Badge>{module.exampleCount} examples</Badge>
        <Badge tone="cobalt">{module.practiceCount} drills</Badge>
      </div>
      <p className="mt-3 font-mono text-[8.5px] uppercase tracking-[0.1em] text-faint">
        {module.readingMinutes} min read
      </p>
    </Link>
  );
}

export default function TheoryIndexPage() {
  const [band, setBand] = useState<GradeBand>('g5-6');
  const manifest = useAsync(loadManifest, []);
  useDocumentTitle('Theory & Topic Drills');

  const bandSummary = useMemo(
    () => manifest.data?.theory.gradeBands.find((item) => item.id === band),
    [manifest.data, band],
  );

  const totals = useMemo(() => {
    const bands = manifest.data?.theory.gradeBands ?? [];
    return {
      modules: bands.reduce((sum, item) => sum + item.modules.length, 0),
      formulas: bands.reduce(
        (sum, item) => sum + item.modules.reduce((count, module) => count + module.formulaCount, 0),
        0,
      ),
      drills: bands.reduce(
        (sum, item) => sum + item.modules.reduce((count, module) => count + module.practiceCount, 0),
        0,
      ),
    };
  }, [manifest.data]);

  return (
    <div>
      <div className="border-b border-line bg-white/60">
        <div className="container-editorial py-6">
          <Breadcrumbs items={[{ label: 'Theory & drills' }]} />
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
            <div>
              <p className="eyebrow">The study desk</p>
              <h1 className="mt-2 max-w-3xl font-serif text-[38px] font-semibold leading-[1.05] tracking-[-0.02em] sm:text-[48px]">
                Learn the move before you need it.
              </h1>
              <p className="mt-4 max-w-2xl text-[14px] leading-7 text-muted">
                Five core domains, calibrated across five grade bands. Every module pairs a concise
                formula sheet with annotated examples and a thirty-problem drill set — enough to
                turn a half-remembered trick into a reliable reflex.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Badge tone="cobalt">{totals.modules} modules</Badge>
                <Badge>{totals.formulas} formulas</Badge>
                <Badge tone="amber">{totals.drills} drill problems</Badge>
                <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-faint">
                  Printable reference sheets
                </span>
              </div>
            </div>
            <div className="card self-start p-5">
              <p className="eyebrow">How to use the desk</p>
              <ol className="mt-3 space-y-3">
                {[
                  ['Read', 'Skim the concept notes and copy the formula sheet by hand once.'],
                  ['Watch', 'Work each example with the hints covered, then compare methods.'],
                  ['Drill', 'Do the topic set in short sessions; the streak counter is the signal.'],
                ].map(([step, body], index) => (
                  <li key={step} className="flex gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line font-mono text-[9px] text-faint">
                      {index + 1}
                    </span>
                    <p className="text-[11.5px] leading-5 text-muted">
                      <span className="font-medium text-ink">{step}.</span> {body}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>

      <div className="container-editorial py-8">
        <SectionHead
          eyebrow="Choose a shelf"
          title="Five bands, five domains."
          description="The same five domains recur at every level; the language and the depth change. Start at your grade band, or drop down one band to repair a gap."
        />
        <div className="mt-5">
          <BandTabs active={band} onChange={setBand} />
        </div>

        {manifest.loading ? (
          <div className="mt-10 border border-line bg-white px-5 py-16 text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
              Opening the study desk
            </p>
          </div>
        ) : manifest.error ? (
          <div className="mt-10">
            <EmptyState
              title="The theory index could not load"
              body={manifest.error}
              action={
                <button type="button" onClick={() => window.location.reload()} className="btn btn-primary">
                  Try again
                </button>
              }
            />
          </div>
        ) : bandSummary ? (
          <div className="mt-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-2">
              <h2 className="font-serif text-[24px] font-semibold">{bandSummary.label}</h2>
              <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-faint">
                {bandSummary.grades} · {bandSummary.modules.length} modules
              </p>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {bandSummary.modules.map((module) => (
                <ModuleCard key={module.id} band={band} module={module} />
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-8">
            <EmptyState
              title="No modules in this band yet"
              body="Choose another grade band from the shelf above."
            />
          </div>
        )}

        <div className="mt-10 grid gap-4 border-t border-line pt-6 md:grid-cols-3">
          <div className="flex gap-3">
            <BookOpen size={17} className="mt-0.5 shrink-0 text-cobalt" aria-hidden="true" />
            <div>
              <h3 className="font-serif text-[17px] font-semibold">Concept first</h3>
              <p className="mt-1 text-[11.5px] leading-5 text-muted">
                Short prose, worked examples, and the exact formulas worth memorising.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Lightbulb size={17} className="mt-0.5 shrink-0 text-amber" aria-hidden="true" />
            <div>
              <h3 className="font-serif text-[17px] font-semibold">Hints before answers</h3>
              <p className="mt-1 text-[11.5px] leading-5 text-muted">
                Two progressive hints per example, so a stuck student gets a nudge rather than a reveal.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <PenLine size={17} className="mt-0.5 shrink-0 text-emerald" aria-hidden="true" />
            <div>
              <h3 className="font-serif text-[17px] font-semibold">Thirty drills per module</h3>
              <p className="mt-1 text-[11.5px] leading-5 text-muted">
                Short-answer and five-choice items, with exact grading and a local streak record.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
          <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.1em] text-faint">
            <Calculator size={13} aria-hidden="true" />
            {topicIds.length} domains · {gradeBands.length} bands
          </div>
          <Link to="/generator" className="btn btn-secondary btn-sm">
            <GraduationCap size={13} aria-hidden="true" />
            Forge a paper from these topics
          </Link>
        </div>
      </div>
    </div>
  );
}
