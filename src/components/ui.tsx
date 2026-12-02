import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/format';
import { difficultyLabels, topicIds, topicMeta } from '../config/olympiads';
import type { Difficulty, TopicId } from '../types/exam';

export const topicColors: Record<TopicId, string> = {
  'number-theory': '#1D4ED8',
  combinatorics: '#D97706',
  geometry: '#15803D',
  algebra: '#475569',
  logic: '#94A3B8',
};

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode;
  tone?: 'neutral' | 'cobalt' | 'amber' | 'emerald' | 'crimson';
  className?: string;
}) {
  const tones: Record<string, string> = {
    neutral: 'border-line bg-slate-50 text-muted',
    cobalt: 'border-cobalt/20 bg-cobalt/[0.06] text-cobalt',
    amber: 'border-amber/25 bg-amber/[0.07] text-amber',
    emerald: 'border-emerald/25 bg-emerald/[0.07] text-emerald',
    crimson: 'border-crimson/20 bg-crimson/[0.06] text-crimson',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em]',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function DifficultyMeter({
  level,
  label = true,
  className,
}: {
  level: Difficulty;
  label?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn('inline-flex items-center gap-2', className)}
      title={`Difficulty ${level} of 5 — ${difficultyLabels[level]}`}
    >
      <span className="flex items-end gap-[3px]" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((step) => (
          <span
            key={step}
            className="w-[3px] rounded-sm"
            style={{
              height: `${5 + step * 2.4}px`,
              backgroundColor: step <= level ? '#D97706' : '#E2E8F0',
            }}
          />
        ))}
      </span>
      {label ? (
        <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-faint">
          {difficultyLabels[level]}
        </span>
      ) : (
        <span className="sr-only">Difficulty {level} of 5</span>
      )}
    </span>
  );
}

export function TopicBar({
  counts,
  total,
  height = 7,
  className,
}: {
  counts: Record<TopicId, number>;
  total?: number;
  height?: number;
  className?: string;
}) {
  const sum = total ?? topicIds.reduce((acc, topic) => acc + (counts[topic] ?? 0), 0);
  if (sum <= 0) {
    return <div className={cn('w-full rounded-full bg-line', className)} style={{ height }} />;
  }
  return (
    <div
      className={cn('flex w-full overflow-hidden rounded-full bg-line', className)}
      style={{ height }}
      aria-hidden="true"
    >
      {topicIds.map((topic) => {
        const value = counts[topic] ?? 0;
        if (value <= 0) return null;
        return (
          <span
            key={topic}
            title={`${topicMeta[topic].short}: ${value}`}
            style={{ width: `${(value / sum) * 100}%`, backgroundColor: topicColors[topic] }}
            className="block h-full border-r border-white/70 last:border-r-0"
          />
        );
      })}
    </div>
  );
}

export function TopicLegend({ counts }: { counts: Record<TopicId, number> }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
      {topicIds
        .filter((topic) => (counts[topic] ?? 0) > 0)
        .map((topic) => (
          <li key={topic} className="flex items-center gap-1.5 font-mono text-[10px] text-faint">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: topicColors[topic] }}
            />
            {topicMeta[topic].short}
            <span className="text-slate-400">{counts[topic]}</span>
          </li>
        ))}
    </ul>
  );
}

export function SectionHead({
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-4', className)}>
      <div className="max-w-2xl">
        {eyebrow ? <p className="eyebrow mb-2">{eyebrow}</p> : null}
        <h2 className="font-serif text-[28px] font-semibold leading-tight tracking-[-0.01em] text-ink sm:text-[32px]">
          {title}
        </h2>
        {description ? <p className="mt-2 text-sm leading-6 text-muted">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Stat({
  label,
  value,
  note,
}: {
  label: string;
  value: ReactNode;
  note?: string;
}) {
  return (
    <div>
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">{label}</p>
      <p className="mt-1 font-mono text-[22px] font-medium tabular-nums leading-none text-ink">
        {value}
      </p>
      {note ? <p className="mt-1.5 text-[11px] text-faint">{note}</p> : null}
    </div>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-slate-50 font-serif text-lg italic text-faint">
        Ø
      </div>
      <h3 className="font-serif text-xl font-semibold">{title}</h3>
      <p className="max-w-md text-sm leading-6 text-muted">{body}</p>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

export function ArrowLink({
  to,
  children,
  className,
}: {
  to: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      to={to}
      className={cn(
        'group inline-flex items-center gap-1.5 text-[13px] font-medium text-cobalt hover:text-[#1e40af]',
        className,
      )}
    >
      {children}
      <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
        →
      </span>
    </Link>
  );
}
