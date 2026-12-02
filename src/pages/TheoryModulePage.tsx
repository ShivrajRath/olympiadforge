import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  ChevronRight,
  Lightbulb,
  Printer,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import type { GradeBand, PracticeBank, TheoryModule, TopicId } from '../types/exam';
import { gradeBands, topicIds, topicMeta } from '../config/olympiads';
import { site } from '../config/site';
import { loadPracticeBank, loadTheory } from '../lib/data';
import { useAsync } from '../lib/useAsync';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import { isResponseCorrect } from '../lib/grading';
import { choiceLetters } from '../lib/answers';
import { cn, formatPercent } from '../lib/format';
import { getDrillStats, recordDrill } from '../lib/storage';
import type { DrillStat } from '../lib/storage';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { MathDiagram } from '../components/MathDiagram';
import { MathText } from '../components/MathText';
import { Badge, DifficultyMeter, EmptyState } from '../components/ui';

interface TheoryBundle {
  theory: TheoryModule;
  bank: PracticeBank;
}

function emptyStat(): DrillStat {
  return { attempted: 0, correct: 0, bestStreak: 0 };
}

function DrillSession({ bank, storageKey }: { bank: PracticeBank; storageKey: string }) {
  const [index, setIndex] = useState(0);
  const [response, setResponse] = useState('');
  const [graded, setGraded] = useState<boolean | null>(null);
  const [streak, setStreak] = useState(0);
  const [complete, setComplete] = useState(false);
  const [stats, setStats] = useState<DrillStat>(() => getDrillStats()[storageKey] ?? emptyStat());

  const question = bank.problems[index];
  const total = bank.problems.length;
  const progress = total > 0 ? (index + (graded !== null ? 1 : 0)) / total : 0;

  const check = (value: string) => {
    if (!question || graded !== null) return;
    const trimmed = value.trim();
    if (!trimmed) return;
    const correct = isResponseCorrect(question, trimmed);
    const nextStreak = correct ? streak + 1 : 0;
    setGraded(correct);
    setStreak(nextStreak);
    setStats((prev) => {
      const next = {
        attempted: prev.attempted + 1,
        correct: prev.correct + (correct ? 1 : 0),
        bestStreak: Math.max(prev.bestStreak, correct ? nextStreak : 0),
      };
      return next;
    });
    recordDrill(storageKey, correct, nextStreak);
  };

  const next = () => {
    if (index + 1 >= total) {
      setComplete(true);
      return;
    }
    setIndex((value) => value + 1);
    setResponse('');
    setGraded(null);
  };

  const restart = () => {
    setIndex(0);
    setResponse('');
    setGraded(null);
    setStreak(0);
    setComplete(false);
  };

  if (!question) {
    return (
      <div className="card p-5">
        <p className="text-sm text-muted">This drill set is empty.</p>
      </div>
    );
  }

  if (complete) {
    return (
      <div className="card p-6 text-center">
        <CheckCircle2 size={30} className="mx-auto text-emerald" aria-hidden="true" />
        <h3 className="mt-3 font-serif text-2xl font-semibold">Set complete</h3>
        <p className="mt-1 text-[12.5px] text-muted">
          {stats.correct} correct from {stats.attempted} attempts · best streak {stats.bestStreak}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={restart} className="btn btn-primary btn-sm">
            <RotateCcw size={12} aria-hidden="true" />
            Drill again
          </button>
          <Link to="/theory" className="btn btn-secondary btn-sm">
            Back to the desk
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-slate-50/70 px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[9px] uppercase tracking-[0.13em] text-faint">
            Drill {index + 1} / {total}
          </span>
          <Badge tone={graded === null ? 'neutral' : graded ? 'emerald' : 'crimson'}>
            {graded === null ? 'Ready' : graded ? 'Correct' : 'Review'}
          </Badge>
        </div>
        <div className="flex items-center gap-3 font-mono text-[9px] tabular-nums text-faint">
          <span>{stats.correct}/{stats.attempted} correct</span>
          <span className="text-amber">streak {streak}</span>
          <span>best {stats.bestStreak}</span>
        </div>
      </div>
      <div className="h-px bg-line">
        <div className="h-px bg-cobalt transition-all" style={{ width: `${progress * 100}%` }} />
      </div>

      <div className="px-5 py-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-faint">
              {topicMeta[question.topic].short}
            </span>
            <DifficultyMeter level={question.difficulty} />
          </div>
          <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-faint">
            {question.answerType === 'mcq5' ? 'Five choices' : 'Exact answer'}
          </span>
        </div>
        <div className="mt-3 text-[15px] leading-[1.7] text-ink">
          <MathText text={question.stemLatex} />
        </div>
        {question.diagram ? <MathDiagram spec={question.diagram} /> : null}

        {question.answerType === 'mcq5' && question.choices ? (
          <div className="mt-4 grid gap-1.5 sm:grid-cols-2" role="group" aria-label="Answer choices">
            {question.choices.map((choice, choiceIndex) => {
              const letter = choiceLetters[choiceIndex] as string;
              const selected = response === letter;
              const isCorrect = graded !== null && letter === question.correctAnswer;
              const isWrong = graded === false && selected;
              return (
                <button
                  key={letter}
                  type="button"
                  disabled={graded !== null}
                  onClick={() => {
                    setResponse(letter);
                    check(letter);
                  }}
                  className={cn(
                    'choice-bubble',
                    isCorrect && 'border-emerald bg-emerald/[0.06]',
                    isWrong && 'border-crimson bg-crimson/[0.05]',
                    graded !== null && 'disabled:opacity-100',
                  )}
                >
                  <span
                    className={cn(
                      'choice-letter',
                      isCorrect && 'border-emerald bg-emerald text-white',
                      isWrong && 'border-crimson bg-crimson text-white',
                    )}
                  >
                    {letter}
                  </span>
                  <span className="text-[13.5px] text-ink">
                    <MathText text={choice} />
                  </span>
                  {isCorrect ? <Check size={14} className="ml-auto text-emerald" /> : null}
                  {isWrong ? <X size={14} className="ml-auto text-crimson" /> : null}
                </button>
              );
            })}
          </div>
        ) : graded === null ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <input
              value={response}
              onChange={(event) => setResponse(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') check(response);
              }}
              className="math-answer-input w-full max-w-[16rem]"
              placeholder="Your exact answer"
              autoComplete="off"
              spellCheck={false}
              aria-label="Your answer"
            />
            {question.unitLabel ? (
              <span className="font-serif text-[13px] italic text-muted">{question.unitLabel}</span>
            ) : null}
            <button type="button" onClick={() => check(response)} className="btn btn-primary btn-sm">
              Check
            </button>
          </div>
        ) : (
          <div className="mt-4 rounded border border-line bg-slate-50/60 px-3 py-2 text-[13px] text-muted">
            Your answer: <span className="font-mono text-ink">{response || 'blank'}</span>
          </div>
        )}

        {graded !== null ? (
          <div
            className={cn(
              'mt-4 border-l-2 px-4 py-3',
              graded ? 'border-emerald bg-emerald/[0.04]' : 'border-crimson bg-crimson/[0.03]',
            )}
          >
            <div className="flex items-center gap-2">
              {graded ? (
                <CheckCircle2 size={15} className="text-emerald" aria-hidden="true" />
              ) : (
                <XCircle size={15} className="text-crimson" aria-hidden="true" />
              )}
              <p className="font-mono text-[9px] uppercase tracking-[0.13em] text-faint">
                {graded ? 'Correct' : `Correct answer: ${question.correctAnswer}`}
              </p>
            </div>
            <div className="mt-2 text-[12.5px] leading-relaxed text-muted">
              <MathText text={question.solutionLatex} />
            </div>
            {question.olympiadTrick ? (
              <div className="mt-2 border-t border-line/70 pt-2">
                <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-amber">
                  Key insight
                </p>
                <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted">
                  <MathText text={question.olympiadTrick} />
                </p>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
          <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-faint">
            {graded === null ? 'Answer, then check' : 'Read the solution, then continue'}
          </p>
          {graded !== null ? (
            <button type="button" onClick={next} className="btn btn-primary btn-sm">
              {index + 1 >= total ? 'Finish set' : 'Next problem'}
              <ChevronRight size={13} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function TheoryModulePage() {
  const { gradeBand = '', topicId = '' } = useParams();
  const validBand = gradeBands.some((band) => band.id === gradeBand);
  const topic = (topicIds as readonly string[]).includes(topicId)
    ? (topicId as TopicId)
    : null;
  const state = useAsync<TheoryBundle>(() => {
    if (!validBand || !topic) return Promise.reject(new Error('That theory address is not valid.'));
    return Promise.all([
      loadTheory(gradeBand as GradeBand, topic),
      loadPracticeBank(gradeBand as GradeBand, topic),
    ]).then(([theory, bank]) => ({ theory, bank }));
  }, [gradeBand, topic]);
  useDocumentTitle(state.data?.theory.title ?? 'Theory');

  const [hintLevels, setHintLevels] = useState<Record<number, number>>({});

  const bandMeta = useMemo(
    () => gradeBands.find((band) => band.id === gradeBand),
    [gradeBand],
  );

  if (!validBand || !topic) {
    return (
      <div className="container-editorial py-20">
        <EmptyState
          title="Module not found"
          body="That grade band or topic is not part of this edition. Choose a module from the theory desk."
          action={
            <Link to="/theory" className="btn btn-primary">
              Back to theory
            </Link>
          }
        />
      </div>
    );
  }

  if (state.loading) {
    return (
      <div className="container-editorial py-24 text-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
          Opening the module
        </p>
        <div className="mx-auto mt-4 h-px w-16 animate-pulse bg-ink/30" />
      </div>
    );
  }

  if (state.error || !state.data) {
    return (
      <div className="container-editorial py-20">
        <EmptyState
          title="Could not open this module"
          body={state.error ?? 'The module data is missing from this build.'}
          action={
            <Link to="/theory" className="btn btn-primary">
              Back to theory
            </Link>
          }
        />
      </div>
    );
  }

  const { theory, bank } = state.data;
  const meta = topicMeta[theory.topic];

  return (
    <div className="theory-page">
      <div className="theory-nonprint">
        <div className="border-b border-line bg-white/60">
          <div className="container-editorial py-6">
            <Breadcrumbs
              items={[
                { label: 'Theory', to: '/theory' },
                { label: meta.short },
              ]}
            />
            <div className="mt-5 grid gap-7 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="cobalt">{bandMeta?.label ?? gradeBand}</Badge>
                  <Badge>{meta.short}</Badge>
                  <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-faint">
                    {theory.readingMinutes} min read
                  </span>
                </div>
                <h1 className="mt-3 max-w-3xl font-serif text-[38px] font-semibold leading-[1.06] tracking-[-0.02em] sm:text-[46px]">
                  {theory.title}
                </h1>
                <p className="mt-2 font-serif text-[18px] italic text-muted">{theory.tagline}</p>
                <p className="mt-4 max-w-2xl text-[13.5px] leading-6 text-muted">
                  {theory.overview}
                </p>
              </div>
              <div className="card p-4">
                <p className="eyebrow">In this module</p>
                <ul className="mt-2 space-y-2 text-[11.5px] text-muted">
                  <li className="flex justify-between gap-3">
                    <span>Concept sections</span>
                    <span className="font-mono text-[10px] text-ink">{theory.sections.length}</span>
                  </li>
                  <li className="flex justify-between gap-3">
                    <span>Formula sheet</span>
                    <span className="font-mono text-[10px] text-ink">{theory.formulas.length}</span>
                  </li>
                  <li className="flex justify-between gap-3">
                    <span>Worked examples</span>
                    <span className="font-mono text-[10px] text-ink">{theory.examples.length}</span>
                  </li>
                  <li className="flex justify-between gap-3">
                    <span>Drill problems</span>
                    <span className="font-mono text-[10px] text-ink">{bank.problems.length}</span>
                  </li>
                </ul>
                <Link
                  to={`/generator?mode=custom&band=${gradeBand}&topics=${topic}`}
                  className="btn btn-secondary btn-sm mt-3 w-full"
                >
                  Forge a worksheet on this topic
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="container-editorial py-8">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_285px]">
            <div className="min-w-0">
              {theory.sections.map((section, index) => (
                <section key={section.heading} className="mb-7">
                  <div className="flex items-baseline gap-3 border-b border-line pb-1.5">
                    <span className="font-mono text-[9px] text-faint">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <h2 className="font-serif text-[24px] font-semibold">{section.heading}</h2>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {section.body.map((paragraph) => (
                      <p key={paragraph} className="text-[13.5px] leading-7 text-muted">
                        <MathText text={paragraph} />
                      </p>
                    ))}
                  </div>
                </section>
              ))}

              <section className="mb-7">
                <div className="border-b border-line pb-1.5">
                  <p className="eyebrow">Worked examples</p>
                  <h2 className="mt-1 font-serif text-[24px] font-semibold">
                    Watch the method, then try it.
                  </h2>
                </div>
                <div className="mt-3 space-y-3">
                  {theory.examples.map((example, exampleIndex) => {
                    const level = hintLevels[exampleIndex] ?? 0;
                    return (
                      <article key={example.promptLatex} className="card overflow-hidden">
                        <div className="border-b border-line bg-slate-50/60 px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[9px] uppercase tracking-[0.13em] text-faint">
                              Example {exampleIndex + 1}
                            </span>
                            {example.trick ? <Badge tone="amber">Key insight</Badge> : null}
                          </div>
                          <div className="mt-2 text-[14px] leading-relaxed text-ink">
                            <MathText text={example.promptLatex} />
                          </div>
                        </div>
                        <div className="px-4 py-3">
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setHintLevels((prev) => ({
                                  ...prev,
                                  [exampleIndex]: Math.max(level, 1),
                                }))
                              }
                              className="btn btn-ghost btn-sm"
                            >
                              <Lightbulb size={12} aria-hidden="true" />
                              Hint 1
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setHintLevels((prev) => ({
                                  ...prev,
                                  [exampleIndex]: Math.max(level, 2),
                                }))
                              }
                              className="btn btn-ghost btn-sm"
                            >
                              Hint 2
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setHintLevels((prev) => ({
                                  ...prev,
                                  [exampleIndex]: 3,
                                }))
                              }
                              className="btn btn-ghost btn-sm"
                            >
                              Full solution
                            </button>
                          </div>
                          {level >= 1 ? (
                            <div className="mt-3 border-l-2 border-cobalt bg-cobalt/[0.03] px-3 py-2">
                              <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-cobalt">
                                Hint 1
                              </p>
                              <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted">
                                <MathText text={example.hints[0]} />
                              </p>
                            </div>
                          ) : null}
                          {level >= 2 ? (
                            <div className="mt-2 border-l-2 border-amber bg-amber/[0.04] px-3 py-2">
                              <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-amber">
                                Hint 2
                              </p>
                              <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted">
                                <MathText text={example.hints[1]} />
                              </p>
                            </div>
                          ) : null}
                          {level >= 3 ? (
                            <div className="mt-2 border-l-2 border-emerald bg-emerald/[0.04] px-3 py-2">
                              <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-emerald">
                                Full solution
                              </p>
                              <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted">
                                <MathText text={example.solutionLatex} />
                              </p>
                            </div>
                          ) : null}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>

              <section>
                <div className="border-b border-line pb-1.5">
                  <p className="eyebrow">Pitfalls</p>
                  <h2 className="mt-1 font-serif text-[24px] font-semibold">Where marks disappear.</h2>
                </div>
                <ul className="mt-3 space-y-2">
                  {theory.pitfalls.map((pitfall) => (
                    <li key={pitfall} className="flex gap-2 text-[12.5px] leading-6 text-muted">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-amber" />
                      <MathText text={pitfall} />
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <aside className="space-y-4 lg:sticky lg:top-[86px] lg:self-start">
              <div className="card p-4">
                <p className="eyebrow">Module map</p>
                <ol className="mt-2 space-y-2">
                  {theory.sections.map((section) => (
                    <li key={section.heading} className="text-[11.5px] leading-5 text-muted">
                      {section.heading}
                    </li>
                  ))}
                </ol>
                <div className="mt-3 border-t border-line pt-3">
                  <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-faint">
                    Subject
                  </p>
                  <p className="mt-1 text-[11.5px] text-muted">{meta.blurb}</p>
                </div>
              </div>
              <div className="rounded-md border border-amber/25 bg-amber/[0.04] p-3">
                <p className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-amber">
                  Study note
                </p>
                <p className="mt-1 text-[11px] leading-5 text-muted">
                  Open the formula sheet below in print preview. It is designed to sit beside the
                  drill problems without the rest of the page.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </div>

      <div className="container-editorial pb-4">
        <section className="theory-reference card p-5 sm:p-6" id="formula-sheet">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ink/15 pb-2">
            <div>
              <p className="font-mono text-[8.5px] uppercase tracking-[0.15em] text-faint">
                {theory.gradeBand} · {meta.short}
              </p>
              <h2 className="mt-1 font-serif text-[26px] font-semibold">Formula reference sheet</h2>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn btn-secondary btn-sm no-print"
            >
              <Printer size={12} aria-hidden="true" />
              Print sheet
            </button>
          </div>
          <div className="formula-grid mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {theory.formulas.map((formula) => (
              <div key={formula.label} className="border-b border-line pb-3">
                <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-faint">
                  {formula.label}
                </p>
                <div className="mt-1.5 overflow-x-auto text-[14px] text-ink">
                  <MathText text={`$$${formula.latex}$$`} />
                </div>
                {formula.note ? (
                  <p className="mt-1 text-[10.5px] leading-4 text-faint">{formula.note}</p>
                ) : null}
              </div>
            ))}
          </div>
          <p className="mt-4 border-t border-line pt-2 font-mono text-[8px] uppercase tracking-[0.1em] text-faint">
            {site.name} · {theory.title} · Original study material
          </p>
        </section>
      </div>

      <div className="theory-nonprint container-editorial py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Topic drill</p>
            <h2 className="mt-1 font-serif text-[28px] font-semibold">Thirty problems, one at a time.</h2>
            <p className="mt-1 max-w-2xl text-[12.5px] leading-6 text-muted">
              Mixed short-answer and five-choice items. Every response is graded exactly, and your
              streak is stored on this device.
            </p>
          </div>
          <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.1em] text-faint">
            <span>{formatPercent(bank.problems.filter((p) => p.answerType === 'mcq5').length, bank.problems.length)} multiple choice</span>
          </div>
        </div>
        <div className="mt-4">
          <DrillSession bank={bank} storageKey={`${theory.gradeBand}/${theory.topic}`} />
        </div>
      </div>
    </div>
  );
}
