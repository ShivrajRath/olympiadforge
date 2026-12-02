import type { DivisionConfig, OlympiadConfig } from '../../config/olympiads';
import type { ExamPaper, Question } from '../../types/exam';
import { site } from '../../config/site';
import { cn, formatScore, pad2 } from '../../lib/format';
import { maxScore, scoringLong, tierName } from '../../lib/scoring';
import { compactCorrectAnswer } from '../../lib/answers';
import { MathText } from '../MathText';
import { MathDiagram } from '../MathDiagram';
import { Badge } from '../ui';
import { choiceLetters } from '../../lib/answers';

export type PrintMode = 'student' | 'key' | 'solutions';
export type PrintScale = 'standard' | 'large';

export interface PrintOptions {
  showNameBox: boolean;
  showOmr: boolean;
  scale: PrintScale;
}

interface PaperDocumentProps {
  paper: ExamPaper;
  olympiad: OlympiadConfig;
  division: DivisionConfig;
  mode: PrintMode;
  options: PrintOptions;
  className?: string;
  sourceNote?: string;
}

function paperCode(paper: ExamPaper, olympiad: OlympiadConfig, division: DivisionConfig): string {
  const set = paper.paperNumber > 0 ? pad2(paper.paperNumber) : 'S';
  return `${olympiad.paperCode}-${division.code}-${set}`;
}

function SheetHeader({
  paper,
  olympiad,
  division,
}: {
  paper: ExamPaper;
  olympiad: OlympiadConfig;
  division: DivisionConfig;
}) {
  return (
    <div className="print-masthead mb-5 flex items-end justify-between gap-4 border-b-2 border-ink pb-2">
      <div>
        <p className="font-mono text-[8px] uppercase tracking-[0.17em] text-faint">
          {site.name} · Original practice material
        </p>
        <p className="mt-0.5 font-serif text-[19px] font-semibold leading-tight text-ink">
          {olympiad.name}
        </p>
      </div>
      <div className="text-right font-mono text-[8px] uppercase leading-relaxed tracking-[0.12em] text-muted">
        <p>{paperCode(paper, olympiad, division)}</p>
        <p>
          {division.label} · {paper.timeLimitMinutes} min
        </p>
      </div>
    </div>
  );
}

function CoverSheet({
  paper,
  olympiad,
  division,
  options,
  sourceNote,
}: {
  paper: ExamPaper;
  olympiad: OlympiadConfig;
  division: DivisionConfig;
  options: PrintOptions;
  sourceNote?: string;
}) {
  const isTeam = olympiad.id === 'purple-comet';
  const isNoetic = olympiad.id === 'noetic';
  const isGenerated = paper.paperNumber < 1;
  const formats = new Set(paper.questions.map((question) => question.answerType === 'mcq5' ? 'mcq5' : 'short'));
  const formatLabel =
    formats.size > 1
      ? 'Mixed · short & five-choice'
      : division.answerFormat === 'mcq5'
        ? 'Five-choice (A)–(E)'
        : 'Short answer';
  return (
    <section className="paper-sheet cover-sheet sheet">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center border border-ink bg-ink font-serif text-4xl italic leading-none text-paper">
            {olympiad.monogram}
          </div>
          <div>
            <p className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-faint">
              {site.edition} · Mock competition paper
            </p>
            <h1 className="mt-1 max-w-md font-serif text-[28px] font-semibold leading-[1.05] tracking-[-0.01em] text-ink">
              {olympiad.name}
            </h1>
            <p className="mt-1.5 font-serif text-[15px] italic text-muted">{olympiad.tagline}</p>
          </div>
        </div>
        <div className="border border-ink/30 px-3 py-2 text-right font-mono text-[9px] uppercase leading-relaxed tracking-[0.12em] text-muted">
          <p className="text-ink">{paperCode(paper, olympiad, division)}</p>
          <p>{isGenerated ? 'Seeded set' : `Set ${pad2(paper.paperNumber)} of 10`}</p>
          <p>{division.label}</p>
        </div>
      </div>

      <div className="mt-8 border-y border-ink/25 py-4">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-faint">Paper</p>
        <h2 className="mt-1 font-serif text-[34px] font-semibold leading-none tracking-[-0.015em]">
          {paper.title}
        </h2>
        <p className="mt-2 text-[14px] text-muted">
          {olympiad.formatLine} · {division.grades} · {paper.timeLimitMinutes} minutes
        </p>
      </div>

      <dl className="mt-5 grid grid-cols-2 divide-x divide-y divide-line border border-line text-[12px] sm:grid-cols-3">
        {[
          ['Division', division.label],
          ['Grades', division.grades],
          ['Time', `${paper.timeLimitMinutes} minutes`],
          ['Problems', `${paper.questions.length}`],
          ['Maximum score', `${maxScore(division)} points`],
          ['Answer format', formatLabel],
        ].map(([label, value]) => (
          <div key={label} className="px-3 py-2">
            <dt className="font-mono text-[7.5px] uppercase tracking-[0.13em] text-faint">{label}</dt>
            <dd className="mt-0.5 font-medium text-ink">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid gap-5 sm:grid-cols-[1.25fr_1fr]">
        <div className="cover-instructions border border-ink/25 px-4 py-3.5">
          <h3 className="font-mono text-[8.5px] uppercase tracking-[0.15em] text-ink">
            Instructions
          </h3>
          <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-[12px] leading-[1.5] text-muted">
            {paper.instructions.map((instruction) => (
              <li key={instruction}>{instruction}</li>
            ))}
          </ol>
          <p className="mt-3 border-t border-line pt-2 text-[11px] italic text-faint">
            {scoringLong(division)}
          </p>
        </div>

        {options.showNameBox ? (
          <div className="cover-instructions border border-ink/25 px-4 py-3.5">
            <h3 className="font-mono text-[8.5px] uppercase tracking-[0.15em] text-ink">
              {isTeam ? 'Team record' : 'Student record'}
            </h3>
            <div className="mt-3 space-y-3.5 text-[12px]">
              {isTeam ? (
                <>
                  <FieldLine label="Team name" />
                  <FieldLine label="Coach" />
                  <FieldLine label="School" />
                  <FieldLine label="Division" />
                </>
              ) : isNoetic ? (
                <>
                  <FieldLine label="Name" />
                  <FieldLine label="School" />
                  <div className="grid grid-cols-2 gap-3">
                    <FieldLine label="Grade" />
                    <FieldLine label="Date" />
                  </div>
                  <FieldLine label="Score" />
                </>
              ) : (
                <>
                  <FieldLine label="Name" />
                  <FieldLine label="Date" />
                  <FieldLine label="Score" />
                </>
              )}
            </div>
            <p className="mt-4 border-t border-line pt-2 text-[10px] leading-snug text-faint">
              Work independently. Show organized reasoning; only the final answer is graded.
            </p>
          </div>
        ) : (
          <div className="cover-instructions border border-ink/25 px-4 py-3.5">
            <h3 className="font-mono text-[8.5px] uppercase tracking-[0.15em] text-ink">
              Before you begin
            </h3>
            <p className="mt-2 text-[12px] leading-relaxed text-muted">
              Read every problem carefully. You may work in any order, but write each final answer
              in the space provided. Do not open this booklet until instructed.
            </p>
          </div>
        )}
      </div>

      {sourceNote ? (
        <p className="mt-5 border border-cobalt/20 bg-cobalt/[0.03] px-3 py-2 font-mono text-[9px] uppercase tracking-[0.1em] text-cobalt">
          {sourceNote}
        </p>
      ) : null}

      <div className="mt-auto pt-8">
        <div className="flex flex-wrap items-end justify-between gap-3 border-t border-line pt-3">
          <p className="max-w-md text-[9px] leading-relaxed text-faint">
            {olympiad.id === 'forge'
              ? `Original practice material generated by ${site.name}. Not an official contest paper.`
              : `Original practice material generated by ${site.name}. Not an official paper of ${
                  olympiad.organizer.includes('style') ? olympiad.shortName : olympiad.name
                }. Do not distribute as official contest content.`}
          </p>
          <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-faint">
            {site.name} · {site.edition}
          </p>
        </div>
      </div>
    </section>
  );
}

function FieldLine({ label }: { label: string }) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="w-[4.6rem] shrink-0 font-mono text-[8px] uppercase tracking-[0.1em] text-faint">
        {label}
      </span>
      <span className="h-4 flex-1 border-b border-ink/40" />
    </div>
  );
}

function PrintQuestion({
  question,
  layout,
  total,
}: {
  question: Question;
  layout: string;
  total: number;
}) {
  const isMcq = question.answerType === 'mcq5' && question.choices;
  const isMoems = layout === 'moems';
  const isImc = layout === 'imc';
  const isNoetic = layout === 'noetic';
  const isComet = layout === 'purple-comet';

  return (
    <article
      id={`print-q-${question.number}`}
      className={cn(
        'question-block print-question mb-5 border-b border-line/70 pb-4 last:border-b-0',
        isMoems && 'pb-5',
      )}
    >
      <div className={cn(isMoems || isImc ? 'grid grid-cols-[1fr_84px] gap-4' : '')}>
        <div>
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 w-6 shrink-0 text-right font-mono text-[12px] font-medium tabular-nums text-ink">
              {question.number}.
            </span>
            <div className="min-w-0 flex-1">
              <MathText text={question.stemLatex} className="text-[14.5px] leading-[1.55]" />
              {question.diagram ? <MathDiagram spec={question.diagram} /> : null}
              {isMcq ? (
                <ol
                  className={cn(
                    'mt-2.5 grid gap-x-5 gap-y-1.5 text-[13.5px]',
                    layout === 'kangaroo'
                      ? 'choice-grid grid-cols-2 sm:grid-cols-5'
                      : 'grid-cols-1 sm:grid-cols-2',
                  )}
                >
                  {question.choices?.map((choice, index) => (
                    <li key={index} className="flex items-baseline gap-1.5">
                      <span className="font-mono text-[10.5px] font-medium text-ink">
                        ({choiceLetters[index]})
                      </span>
                      <span className="text-ink">
                        <MathText text={choice} />
                      </span>
                    </li>
                  ))}
                </ol>
              ) : null}
              {!isMcq && (isNoetic || isComet) ? (
                <div className="mt-2 flex flex-wrap items-baseline gap-2 text-[13px]">
                  <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-faint">
                    Answer:
                  </span>
                  <span className="inline-block min-w-[8rem] flex-1 border-b border-ink/60 sm:max-w-[14rem]" />
                  {question.unitLabel ? (
                    <span className="font-serif italic text-muted">{question.unitLabel}</span>
                  ) : null}
                </div>
              ) : null}
              {isMoems ? (
                <div className="mt-2 space-y-0 pt-1" aria-hidden="true">
                  <p className="font-mono text-[7.5px] uppercase tracking-[0.12em] text-faint">
                    Work
                  </p>
                  {[0, 1, 2, 3].map((line) => (
                    <div key={line} className="h-6 border-b border-slate-200" />
                  ))}
                </div>
              ) : null}
              {isImc ? (
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[7.5px] uppercase tracking-[0.1em] text-cobalt">
                    {tierName(question.number - 1, total)}
                  </span>
                  {!isMcq ? (
                    <span className="text-[11px] italic text-faint">
                      Exact answer; fractions should be reduced.
                    </span>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>
        {isMoems || isImc ? (
          <div className="flex flex-col items-end gap-1">
            <span className="font-mono text-[7.5px] uppercase tracking-[0.12em] text-faint">
              Answer
            </span>
            <span
              className={cn('block border border-ink/70', isMoems ? 'h-10 w-full' : 'h-8 w-16')}
            />
          </div>
        ) : null}
      </div>
    </article>
  );
}

function tierSections(paper: ExamPaper, division: DivisionConfig) {
  if (!division.tiers) {
    return [{ title: null as string | null, points: 0, questions: paper.questions }];
  }
  let cursor = 0;
  return division.tiers.map((tier) => {
    const questions = paper.questions.slice(cursor, cursor + tier.count);
    cursor += tier.count;
    return { title: tier.label, points: tier.points, questions };
  });
}

function QuestionsSheet({
  paper,
  olympiad,
  division,
}: {
  paper: ExamPaper;
  olympiad: OlympiadConfig;
  division: DivisionConfig;
}) {
  const sections = tierSections(paper, division);
  const twoColumn = division.printLayout === 'amc';
  const tiered = Boolean(division.tiers);

  return (
    <section className="paper-sheet sheet questions-sheet page-break-before">
      <SheetHeader paper={paper} olympiad={olympiad} division={division} />
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-2">
        <p className="text-[12px] italic text-muted">
          {division.answerFormat === 'mcq5'
            ? 'Each problem has exactly one correct choice. Mark one letter per problem.'
            : 'Write only the final answer in the space provided.'}
        </p>
        <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-faint">
          {paper.questions.length} problems · {maxScore(division)} pts
        </p>
      </div>
      <div className={cn(twoColumn && 'questions-columns')}>
        {sections.map((section, sectionIndex) => (
          <div key={section.title ?? sectionIndex} className="print-avoid-break">
            {tiered && section.title ? (
              <div className="tier-banner mb-4 mt-1 bg-slate-50 px-2 py-1.5">
                <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-ink">
                  {section.title}
                </span>
                <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-faint">
                  {section.points} points each
                </span>
              </div>
            ) : null}
            {section.questions.map((question) => (
              <PrintQuestion
                key={question.id}
                question={question}
                layout={division.printLayout}
                total={paper.questions.length}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="papersheet-footer flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.12em] text-faint">
        <span>{paperCode(paper, olympiad, division)}</span>
        <span>End of questions · Check your answers</span>
        <span>{site.name}</span>
      </div>
    </section>
  );
}

function OmrSheet({
  paper,
  olympiad,
  division,
}: {
  paper: ExamPaper;
  olympiad: OlympiadConfig;
  division: DivisionConfig;
}) {
  return (
    <section className="paper-sheet omr-sheet sheet page-break-before">
      <SheetHeader paper={paper} olympiad={olympiad} division={division} />
      <div className="flex items-start justify-between gap-6 border-b border-ink/25 pb-4">
        <div>
          <p className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-faint">
            Machine-readable answer sheet
          </p>
          <h2 className="mt-1 font-serif text-[27px] font-semibold">Bubble Answer Sheet</h2>
          <p className="mt-1 text-[12px] italic text-muted">
            Fill one bubble per problem. Erase stray marks completely.
          </p>
        </div>
        <div className="w-52 space-y-2.5">
          <FieldLine label="Name" />
          <FieldLine label="ID / Date" />
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-2 sm:grid-cols-3">
        {paper.questions.map((question) => (
          <div key={question.id} className="flex items-center gap-2 border-b border-line py-1.5">
            <span className="w-6 text-right font-mono text-[10px] tabular-nums text-muted">
              {question.number}
            </span>
            {choiceLetters.map((letter) => (
              <span key={letter} className="flex flex-col items-center gap-0.5">
                <span className="omr-bubble" />
                <span className="font-mono text-[6.5px] text-faint">{letter}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-6 border border-ink/30 p-3 text-[10px] leading-relaxed text-muted">
        <p className="font-mono text-[8px] uppercase tracking-[0.13em] text-ink">
          Scoring reminder
        </p>
        <p className="mt-1">{scoringLong(division)}</p>
      </div>
      <p className="mt-4 font-mono text-[8px] uppercase tracking-[0.12em] text-faint">
        {site.name} · {paperCode(paper, olympiad, division)} · Bubble sheet
      </p>
    </section>
  );
}

function CometAnswerGrid({
  paper,
  olympiad,
  division,
}: {
  paper: ExamPaper;
  olympiad: OlympiadConfig;
  division: DivisionConfig;
}) {
  const half = Math.ceil(paper.questions.length / 2);
  const columns = [paper.questions.slice(0, half), paper.questions.slice(half)];
  return (
    <section className="paper-sheet sheet page-break-before">
      <SheetHeader paper={paper} olympiad={olympiad} division={division} />
      <h2 className="font-serif text-[26px] font-semibold">Team Answer Grid</h2>
      <p className="mt-1 text-[12px] italic text-muted">
        Transfer the team&apos;s final answers here. Only this sheet is graded.
      </p>
      <div className="mt-3 flex flex-wrap gap-x-8 gap-y-1 text-[11px]">
        <span>Team: ______________________________</span>
        <span>Coach: ____________________</span>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-x-8">
        {columns.map((questions, columnIndex) => (
          <table key={columnIndex} className="w-full border-collapse text-[12px]">
            <tbody>
              {questions.map((question) => (
                <tr key={question.id}>
                  <td className="w-8 border-b border-ink/20 py-2 pr-2 text-right font-mono text-[10px] tabular-nums text-muted">
                    {question.number}
                  </td>
                  <td className="border-b border-ink/20 py-2">
                    {question.unitLabel ? (
                      <span className="ml-1 font-serif text-[10px] italic text-faint">
                        ({question.unitLabel})
                      </span>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </div>
      <p className="mt-6 font-mono text-[8px] uppercase tracking-[0.12em] text-faint">
        {paperCode(paper, olympiad, division)} · Team answer grid
      </p>
    </section>
  );
}

function AnswerKeyPage({
  paper,
  olympiad,
  division,
}: {
  paper: ExamPaper;
  olympiad: OlympiadConfig;
  division: DivisionConfig;
}) {
  return (
    <section className="paper-sheet answer-key-page sheet page-break-before">
      <SheetHeader paper={paper} olympiad={olympiad} division={division} />
      <div className="flex items-baseline justify-between border-b border-ink/25 pb-2">
        <div>
          <p className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-faint">
            For instructor use
          </p>
          <h2 className="font-serif text-[27px] font-semibold">Quick Answer Key</h2>
        </div>
        <Badge tone="neutral">{scoringLong(division).split('.')[0]}</Badge>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-x-8 sm:grid-cols-3">
        {paper.questions.map((question) => (
          <div
            key={question.id}
            className="answer-key-block flex items-baseline gap-2 border-b border-line py-2"
          >
            <span className="w-5 text-right font-mono text-[10px] tabular-nums text-faint">
              {question.number}
            </span>
            <span className="font-mono text-[13px] font-medium tabular-nums text-ink">
              {compactCorrectAnswer(question)}
            </span>
            {question.answerType === 'mcq5' && question.choices ? (
              <span className="truncate font-serif text-[10px] italic text-faint">
                {question.choices[
                  choiceLetters.indexOf(
                    question.correctAnswer.toUpperCase() as (typeof choiceLetters)[number],
                  )
                ] ?? ''}
              </span>
            ) : null}
          </div>
        ))}
      </div>
      <div className="mt-6 border border-ink/25 p-3">
        <p className="font-mono text-[8px] uppercase tracking-[0.13em] text-ink">Scoring</p>
        <p className="mt-1 text-[11px] leading-relaxed text-muted">{scoringLong(division)}</p>
      </div>
      <p className="mt-4 font-mono text-[8px] uppercase tracking-[0.12em] text-faint">
        {paperCode(paper, olympiad, division)} · Answer key · Not for student distribution
      </p>
    </section>
  );
}

function SolutionsPage({
  paper,
  olympiad,
  division,
}: {
  paper: ExamPaper;
  olympiad: OlympiadConfig;
  division: DivisionConfig;
}) {
  return (
    <section className="paper-sheet solutions-page sheet page-break-before">
      <SheetHeader paper={paper} olympiad={olympiad} division={division} />
      <div className="border-b border-ink/25 pb-2">
        <p className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-faint">
          Teaching guide
        </p>
        <h2 className="font-serif text-[27px] font-semibold">Full Solutions &amp; Key Insights</h2>
        <p className="mt-1 text-[11px] italic text-muted">
          A model solution for every problem, followed by the idea worth remembering.
        </p>
      </div>
      <div className="mt-4">
        {paper.questions.map((question) => (
          <div key={question.id} className="solution-block mb-5 border-b border-line pb-4 last:border-b-0">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-faint">
                Problem {question.number} · {formatScore(question.points)} pt
                {question.points === 1 ? '' : 's'} · {question.topic.replace('-', ' ')}
              </p>
              <p className="font-mono text-[11px] font-medium text-ink">
                {compactCorrectAnswer(question)}
              </p>
            </div>
            <div className="mt-1 text-[13px] leading-[1.55] text-ink">
              <MathText text={question.stemLatex} />
            </div>
            <div className="mt-2 text-[12.5px] leading-[1.6] text-muted">
              <MathText text={question.solutionLatex} />
            </div>
            {question.olympiadTrick ? (
              <div className="mt-2 border-l-2 border-amber bg-amber/[0.05] px-3 py-2">
                <p className="font-mono text-[7.5px] uppercase tracking-[0.13em] text-amber">
                  Key insight
                </p>
                <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted">
                  <MathText text={question.olympiadTrick} />
                </p>
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <p className="mt-4 font-mono text-[8px] uppercase tracking-[0.12em] text-faint">
        {paperCode(paper, olympiad, division)} · Solutions · {site.name}
      </p>
    </section>
  );
}

export function PaperDocument({
  paper,
  olympiad,
  division,
  mode,
  options,
  className,
  sourceNote,
}: PaperDocumentProps) {
  return (
    <div
      className={cn(
        'print-document',
        `print-mode-${mode}`,
        `layout-${division.printLayout}`,
        options.scale === 'large' && 'print-scale-large',
        className,
      )}
      data-print-mode={mode}
      data-print-layout={division.printLayout}
    >
      <CoverSheet
        paper={paper}
        olympiad={olympiad}
        division={division}
        options={options}
        sourceNote={sourceNote}
      />
      <QuestionsSheet paper={paper} olympiad={olympiad} division={division} />
      {division.printLayout === 'purple-comet' ? (
        <CometAnswerGrid paper={paper} olympiad={olympiad} division={division} />
      ) : null}
      {options.showOmr && division.answerFormat === 'mcq5' ? (
        <OmrSheet paper={paper} olympiad={olympiad} division={division} />
      ) : null}
      <AnswerKeyPage paper={paper} olympiad={olympiad} division={division} />
      <SolutionsPage paper={paper} olympiad={olympiad} division={division} />
    </div>
  );
}
