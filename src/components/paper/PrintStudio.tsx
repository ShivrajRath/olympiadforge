import { Printer, FileText, GraduationCap, BookOpen, Check } from 'lucide-react';
import type { DivisionConfig } from '../../config/olympiads';
import type { ExamPaper } from '../../types/exam';
import type { PrintMode, PrintOptions, PrintScale } from './PaperDocument';
import { cn } from '../../lib/format';
import { maxScore } from '../../lib/scoring';

interface PrintStudioProps {
  paper: ExamPaper;
  division: DivisionConfig;
  mode: PrintMode;
  onModeChange: (mode: PrintMode) => void;
  options: PrintOptions;
  onOptionsChange: (options: PrintOptions) => void;
  onPrint: () => void;
}

const modes: {
  id: PrintMode;
  title: string;
  description: string;
  icon: typeof FileText;
}[] = [
  {
    id: 'student',
    title: 'Student exam booklet',
    description: 'Cover, instructions, questions and blank answer spaces. Solutions hidden.',
    icon: FileText,
  },
  {
    id: 'key',
    title: 'Booklet + answer key',
    description: 'The full booklet followed by a one-page quick-grading key.',
    icon: Check,
  },
  {
    id: 'solutions',
    title: 'Full solutions guide',
    description: 'Everything above plus worked solutions and Key Insight callouts.',
    icon: GraduationCap,
  },
];

export function PrintStudio({
  paper,
  division,
  mode,
  onModeChange,
  options,
  onOptionsChange,
  onPrint,
}: PrintStudioProps) {
  const setScale = (scale: PrintScale) => onOptionsChange({ ...options, scale });

  return (
    <aside className="print-drawer no-print w-full lg:sticky lg:top-[86px]">
      <div className="card overflow-hidden">
        <div className="border-b border-ink/10 bg-slate-50/80 px-4 py-3">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[9.5px] font-medium uppercase tracking-[0.16em] text-ink">
              Print studio
            </p>
            <BookOpen size={14} className="text-faint" aria-hidden="true" />
          </div>
          <p className="mt-1 text-[11.5px] leading-snug text-faint">
            Choose a booklet, then print or save as PDF. Page breaks protect every question and
            diagram.
          </p>
        </div>

        <div className="px-4 py-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.13em] text-faint">
            Print mode
          </p>
          <div className="mt-2 space-y-1.5" role="radiogroup" aria-label="Print mode">
            {modes.map((item) => {
              const Icon = item.icon;
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onModeChange(item.id)}
                  className={cn(
                    'w-full rounded-md border px-3 py-2.5 text-left transition-colors',
                    active
                      ? 'border-cobalt bg-cobalt/[0.04]'
                      : 'border-line bg-white hover:border-slate-300',
                  )}
                >
                  <span className="flex items-center gap-2">
                    <Icon
                      size={13}
                      className={active ? 'text-cobalt' : 'text-faint'}
                      aria-hidden="true"
                    />
                    <span className="text-[12px] font-medium text-ink">{item.title}</span>
                    {active ? (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-cobalt" />
                    ) : null}
                  </span>
                  <span className="mt-1 block pl-[21px] text-[10.5px] leading-snug text-faint">
                    {item.description}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 border-t border-line pt-3">
            <p className="font-mono text-[9px] uppercase tracking-[0.13em] text-faint">
              Options
            </p>
            <div className="mt-2 space-y-2.5">
              <label className="flex items-start gap-2.5 text-[11.5px] text-muted">
                <input
                  type="checkbox"
                  checked={options.showNameBox}
                  onChange={(event) =>
                    onOptionsChange({ ...options, showNameBox: event.target.checked })
                  }
                  className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 accent-cobalt"
                />
                <span>
                  Student name / date / score box
                  <span className="block text-[10px] text-faint">
                    Includes a formal student record panel.
                  </span>
                </span>
              </label>
              {division.answerFormat === 'mcq5' ? (
                <label className="flex items-start gap-2.5 text-[11.5px] text-muted">
                  <input
                    type="checkbox"
                    checked={options.showOmr}
                    onChange={(event) =>
                      onOptionsChange({ ...options, showOmr: event.target.checked })
                    }
                    className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 accent-cobalt"
                  />
                  <span>
                    OMR bubble answer sheet
                    <span className="block text-[10px] text-faint">
                      One extra page for classroom scanning.
                    </span>
                  </span>
                </label>
              ) : null}
              <div>
                <p className="text-[11.5px] text-muted">Font scale</p>
                <div className="mt-1 grid grid-cols-2 gap-1.5">
                  {(
                    [
                      ['standard', 'Standard 10.5pt'],
                      ['large', 'Large print 12pt'],
                    ] as const
                  ).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setScale(value)}
                      className={cn(
                        'rounded border px-2 py-1.5 font-mono text-[9px] uppercase tracking-[0.04em]',
                        options.scale === value
                          ? 'border-cobalt bg-cobalt/[0.05] text-cobalt'
                          : 'border-line bg-white text-faint hover:border-slate-300',
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <button type="button" onClick={onPrint} className="btn btn-primary mt-4 w-full">
            <Printer size={14} aria-hidden="true" />
            Print / Save PDF
          </button>
          <p className="mt-2 text-center font-mono text-[8.5px] uppercase tracking-[0.1em] text-faint">
            Letter · 0.55in × 0.6in margins
          </p>
        </div>

        <div className="grid grid-cols-3 divide-x divide-line border-t border-line bg-slate-50/60 text-center">
          <div className="px-2 py-2.5">
            <p className="font-mono text-[12px] font-medium tabular-nums">{paper.questions.length}</p>
            <p className="font-mono text-[7.5px] uppercase tracking-[0.1em] text-faint">problems</p>
          </div>
          <div className="px-2 py-2.5">
            <p className="font-mono text-[12px] font-medium tabular-nums">
              {paper.timeLimitMinutes}
            </p>
            <p className="font-mono text-[7.5px] uppercase tracking-[0.1em] text-faint">minutes</p>
          </div>
          <div className="px-2 py-2.5">
            <p className="font-mono text-[12px] font-medium tabular-nums">{maxScore(division)}</p>
            <p className="font-mono text-[7.5px] uppercase tracking-[0.1em] text-faint">points</p>
          </div>
        </div>
      </div>

      <div className="mt-3 rounded-md border border-line bg-white px-3 py-2.5">
        <p className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-faint">
          Print checklist
        </p>
        <ul className="mt-1.5 space-y-1 text-[10.5px] leading-snug text-muted">
          <li>Set paper size to Letter and margins to Default.</li>
          <li>Enable background graphics for diagram shading.</li>
          <li>Student mode never includes the answer key or solutions.</li>
        </ul>
      </div>
    </aside>
  );
}
