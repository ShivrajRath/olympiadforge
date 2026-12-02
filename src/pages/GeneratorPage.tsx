import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Check,
  FileText,
  Link2,
  Printer,
  RefreshCw,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import type { Difficulty, GradeBand, TopicId } from '../types/exam';
import {
  difficultyLabels,
  getDivision,
  getOlympiad,
  gradeBands,
  olympiadConfigs,
  topicIds,
  topicMeta,
} from '../config/olympiads';
import {
  defaultForgeRequest,
  forgePath,
  formatForgeChoice,
  freshSeed,
  parseForgeParams,
  seedPrefix,
} from '../lib/forge';
import type { ForgeFormat, ForgeMode, ForgeRequest } from '../lib/forge';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import { cn, formatScore } from '../lib/format';
import { maxScore } from '../lib/scoring';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Badge, SectionHead } from '../components/ui';

const DIFFICULTIES: Difficulty[] = [1, 2, 3, 4, 5];

function initialRequest(params: URLSearchParams): ForgeRequest {
  const parsed = parseForgeParams(params);
  const base = {
    ...defaultForgeRequest(),
    ...parsed,
    mode: params.get('mode') === 'custom' ? ('custom' as const) : ('official' as const),
  };
  const seed = params.get('seed')?.trim() ? parsed.seed : freshSeed(base);
  return { ...base, seed };
}

function ModeTabs({
  mode,
  onChange,
}: {
  mode: ForgeMode;
  onChange: (mode: ForgeMode) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2" role="tablist" aria-label="Forge mode">
      {(
        [
          {
            id: 'official' as const,
            title: 'Official contest simulator',
            body: 'Pick a contest and division. The blueprint fixes the count, tiers, and timing.',
            icon: BookOpen,
          },
          {
            id: 'custom' as const,
            title: 'Custom worksheet builder',
            body: 'Choose the band, topics, difficulty range, count, and answer format.',
            icon: SlidersHorizontal,
          },
        ]
      ).map((item) => {
        const Icon = item.icon;
        const active = mode === item.id;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={cn(
              'rounded-md border px-4 py-3 text-left transition-colors',
              active
                ? 'border-cobalt bg-cobalt/[0.04]'
                : 'border-line bg-white hover:border-slate-300',
            )}
          >
            <span className="flex items-center gap-2">
              <Icon size={15} className={active ? 'text-cobalt' : 'text-faint'} aria-hidden="true" />
              <span className="text-[13px] font-medium text-ink">{item.title}</span>
              {active ? <Check size={13} className="ml-auto text-cobalt" aria-hidden="true" /> : null}
            </span>
            <span className="mt-1 block text-[11px] leading-5 text-faint">{item.body}</span>
          </button>
        );
      })}
    </div>
  );
}

function TopicPicker({
  selected,
  onToggle,
}: {
  selected: TopicId[];
  onToggle: (topic: TopicId) => void;
}) {
  return (
    <div className="grid gap-1.5 sm:grid-cols-2">
      {topicIds.map((topic) => {
        const active = selected.includes(topic);
        return (
          <button
            key={topic}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(topic)}
            className={cn(
              'flex items-start gap-2 rounded border px-2.5 py-2 text-left transition-colors',
              active
                ? 'border-cobalt bg-cobalt/[0.04]'
                : 'border-line bg-white hover:border-slate-300',
            )}
          >
            <span
              className={cn(
                'mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-sm border',
                active ? 'border-cobalt bg-cobalt text-white' : 'border-slate-300 bg-white',
              )}
            >
              {active ? <Check size={10} aria-hidden="true" /> : null}
            </span>
            <span>
              <span className="block text-[11.5px] font-medium text-ink">
                {topicMeta[topic].short}
              </span>
              <span className="mt-0.5 block text-[9.5px] leading-4 text-faint">
                {topicMeta[topic].blurb}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default function GeneratorPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [request, setRequest] = useState<ForgeRequest>(() => initialRequest(params));
  const [seedDraft, setSeedDraft] = useState(request.seed);
  useDocumentTitle('Exam Forge');

  const olympiad = getOlympiad(request.olympiadId) ?? olympiadConfigs[0];
  const division = getDivision(olympiad, request.gradeId) ?? olympiad.divisions[0];
  const band = gradeBands.find((item) => item.id === request.gradeBand) ?? gradeBands[2];

  const officialSummary = useMemo(() => {
    const points = division.scoring.kind === 'kangaroo' ? '3 / 4 / 5 point tiers' : `${division.questionCount} × ${division.scoring.kind === 'points' ? division.scoring.perQuestion : division.scoring.kind === 'amc' ? division.scoring.correct : 1} points`;
    return {
      count: division.questionCount,
      minutes: division.timeLimitMinutes,
      points,
      maximum: maxScore(division),
      format: division.answerFormat === 'mcq5' ? 'Five-choice A–E' : 'Exact short answer',
    };
  }, [division]);

  const setMode = (mode: ForgeMode) => {
    setRequest((prev) => ({ ...prev, mode }));
  };

  const changeOlympiad = (id: string) => {
    const nextOlympiad = getOlympiad(id);
    const nextDivision = nextOlympiad?.divisions[0];
    setRequest((prev) => {
      const next = {
        ...prev,
        olympiadId: id,
        gradeId: nextDivision?.id ?? prev.gradeId,
      };
      return next;
    });
  };

  const toggleTopic = (topic: TopicId) => {
    setRequest((prev) => {
      const exists = prev.topics.includes(topic);
      const topics = exists ? prev.topics.filter((item) => item !== topic) : [...prev.topics, topic];
      return { ...prev, topics };
    });
  };

  const updateSeed = (value: string) => {
    setSeedDraft(value.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 48));
    setRequest((prev) => ({ ...prev, seed: value.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 48) }));
  };

  const regenerateSeed = () => {
    const seed = freshSeed(request);
    setSeedDraft(seed);
    setRequest((prev) => ({ ...prev, seed }));
  };

  const canForge = request.mode === 'official' || request.topics.length > 0;

  const submit = () => {
    if (!canForge) return;
    const seed = seedDraft.trim() || freshSeed(request);
    const finalRequest = { ...request, seed };
    navigate(forgePath(finalRequest));
  };

  const setFormat = (format: ForgeFormat) => setRequest((prev) => ({ ...prev, format }));

  const setDifficulty = (which: 'min' | 'max', value: Difficulty) => {
    setRequest((prev) => {
      if (which === 'min') {
        return {
          ...prev,
          difficultyMin: value,
          difficultyMax: Math.max(value, prev.difficultyMax) as Difficulty,
        };
      }
      return {
        ...prev,
        difficultyMin: Math.min(value, prev.difficultyMin) as Difficulty,
        difficultyMax: value,
      };
    });
  };

  return (
    <div>
      <div className="border-b border-line bg-white/60">
        <div className="container-editorial py-6">
          <Breadcrumbs items={[{ label: 'Exam Forge' }]} />
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="cobalt">Seeded generator</Badge>
                <Badge>Zero backend</Badge>
                <Badge tone="amber">Shareable links</Badge>
              </div>
              <h1 className="mt-3 font-serif text-[40px] font-semibold leading-[1.02] tracking-[-0.02em] sm:text-[52px]">
                Forge a paper that has never existed.
              </h1>
              <p className="mt-4 max-w-2xl text-[14px] leading-7 text-muted">
                Every paper is assembled from the verified source library and practice banks by a
                deterministic PRNG. The seed, division, and parameters live in the URL, so the same
                link reproduces the same problems, diagrams, choices, and answer key.
              </p>
            </div>
            <div className="card p-4">
              <p className="eyebrow">The seed is the paper</p>
              <div className="mt-2 flex items-center gap-2">
                <code className="min-w-0 flex-1 truncate rounded border border-line bg-slate-50 px-2.5 py-2 font-mono text-[11px] tracking-[0.06em] text-ink">
                  {seedDraft || 'FORGE-XXXXXX'}
                </code>
                <button
                  type="button"
                  onClick={regenerateSeed}
                  className="btn btn-secondary btn-sm"
                  title="Generate another seed"
                >
                  <RefreshCw size={12} aria-hidden="true" />
                </button>
              </div>
              <p className="mt-2 text-[10.5px] leading-5 text-faint">
                A seed is a recipe, not a saved paper. Keep the link to keep the paper.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container-editorial py-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_310px] lg:items-start">
          <div className="card overflow-hidden">
            <div className="border-b border-line px-5 py-4">
              <p className="eyebrow">1 · Choose the shape</p>
              <div className="mt-2">
                <ModeTabs mode={request.mode} onChange={setMode} />
              </div>
            </div>

            {request.mode === 'official' ? (
              <div className="px-5 py-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="eyebrow">Contest family</span>
                    <select
                      value={request.olympiadId}
                      onChange={(event) => changeOlympiad(event.target.value)}
                      className="select mt-1.5"
                    >
                      {olympiadConfigs.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.shortName}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="eyebrow">Division / grade</span>
                    <select
                      value={request.gradeId}
                      onChange={(event) =>
                        setRequest((prev) => ({ ...prev, gradeId: event.target.value }))
                      }
                      className="select mt-1.5"
                    >
                      {olympiad.divisions.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.label} · {item.grades}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="mt-5 rounded-md border border-line bg-slate-50/60 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-[0.13em] text-faint">
                        {olympiad.shortName} · {division.label}
                      </p>
                      <h2 className="mt-1 font-serif text-[22px] font-semibold">{olympiad.tagline}</h2>
                    </div>
                    <Badge tone="cobalt">
                      {division.questionCount} problems · {division.timeLimitMinutes} min
                    </Badge>
                  </div>
                  <div className="mt-3 grid gap-2 text-[11.5px] text-muted sm:grid-cols-2">
                    <p>
                      <span className="text-faint">Answer format:</span> {officialSummary.format}
                    </p>
                    <p>
                      <span className="text-faint">Scoring:</span> {officialSummary.points}
                    </p>
                    <p>
                      <span className="text-faint">Maximum:</span>{' '}
                      {formatScore(officialSummary.maximum)} points
                    </p>
                    <p>
                      <span className="text-faint">Blueprint:</span> exact official count &amp; tier
                      order
                    </p>
                  </div>
                  <p className="mt-3 border-t border-line pt-2 text-[10.5px] leading-5 text-faint">
                    The simulator keeps the official question count, point tiers, and topic mix. It
                    draws from the same verified bank as the library papers, so it is a fresh
                    assembly rather than a copy of one of the ten fixed sets.
                  </p>
                </div>

                <div className="mt-5">
                  <label className="block">
                    <span className="eyebrow">Seed</span>
                    <div className="mt-1.5 flex gap-2">
                      <input
                        value={seedDraft}
                        onChange={(event) => updateSeed(event.target.value)}
                        className="input font-mono text-[12px] tracking-[0.05em]"
                        placeholder="AMC8-7Q4K2M"
                        spellCheck={false}
                        autoComplete="off"
                      />
                      <button
                        type="button"
                        onClick={regenerateSeed}
                        className="btn btn-secondary shrink-0"
                      >
                        <Shuffle size={13} aria-hidden="true" />
                        New
                      </button>
                    </div>
                  </label>
                  <p className="mt-1.5 text-[10.5px] text-faint">
                    Prefix hint: {seedPrefix({ ...request, mode: 'official' })}. Seeds are
                    case-insensitive.
                  </p>
                </div>
              </div>
            ) : (
              <div className="px-5 py-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="eyebrow">Grade band</span>
                    <select
                      value={request.gradeBand}
                      onChange={(event) =>
                        setRequest((prev) => ({
                          ...prev,
                          gradeBand: event.target.value as GradeBand,
                        }))
                      }
                      className="select mt-1.5"
                    >
                      {gradeBands.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.label} · {item.grades}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="eyebrow">Answer format</span>
                    <select
                      value={request.format}
                      onChange={(event) => setFormat(event.target.value as ForgeFormat)}
                      className="select mt-1.5"
                    >
                      <option value="mixed">Mixed · short + five-choice</option>
                      <option value="short">Short answer only</option>
                      <option value="mcq5">Multiple choice only</option>
                    </select>
                  </label>
                </div>

                <div className="mt-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="eyebrow">Topics</span>
                    <span className="font-mono text-[9px] text-faint">
                      {request.topics.length} selected
                    </span>
                  </div>
                  <div className="mt-1.5">
                    <TopicPicker selected={request.topics} onToggle={toggleTopic} />
                  </div>
                  {request.topics.length === 0 ? (
                    <p className="mt-2 text-[11px] text-crimson">
                      Choose at least one topic to forge a worksheet.
                    </p>
                  ) : null}
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-3">
                  <label className="block">
                    <span className="eyebrow">Minimum difficulty</span>
                    <select
                      value={request.difficultyMin}
                      onChange={(event) =>
                        setDifficulty('min', Number(event.target.value) as Difficulty)
                      }
                      className="select mt-1.5"
                    >
                      {DIFFICULTIES.map((value) => (
                        <option key={value} value={value}>
                          {value} · {difficultyLabels[value]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="eyebrow">Maximum difficulty</span>
                    <select
                      value={request.difficultyMax}
                      onChange={(event) =>
                        setDifficulty('max', Number(event.target.value) as Difficulty)
                      }
                      className="select mt-1.5"
                    >
                      {DIFFICULTIES.map((value) => (
                        <option key={value} value={value}>
                          {value} · {difficultyLabels[value]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="eyebrow">Question count</span>
                    <div className="mt-1.5 flex items-center gap-2">
                      <input
                        type="range"
                        min={5}
                        max={30}
                        value={request.count}
                        onChange={(event) =>
                          setRequest((prev) => ({ ...prev, count: Number(event.target.value) }))
                        }
                        className="w-full accent-cobalt"
                        aria-label="Question count"
                      />
                      <span className="w-7 text-right font-mono text-[12px] tabular-nums">
                        {request.count}
                      </span>
                    </div>
                  </label>
                </div>

                <div className="mt-5">
                  <label className="block">
                    <span className="eyebrow">Seed</span>
                    <div className="mt-1.5 flex gap-2">
                      <input
                        value={seedDraft}
                        onChange={(event) => updateSeed(event.target.value)}
                        className="input font-mono text-[12px] tracking-[0.05em]"
                        placeholder="FORGE-7Q4K2M"
                        spellCheck={false}
                        autoComplete="off"
                      />
                      <button
                        type="button"
                        onClick={regenerateSeed}
                        className="btn btn-secondary shrink-0"
                      >
                        <Shuffle size={13} aria-hidden="true" />
                        New
                      </button>
                    </div>
                  </label>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-slate-50/60 px-5 py-4">
              <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-faint">
                {request.mode === 'official'
                  ? `${officialSummary.count} problems · ${officialSummary.minutes} minutes`
                  : `${request.count} problems · ${formatForgeChoice(request.format)} · ${band.label}`}
              </p>
              <button
                type="button"
                onClick={submit}
                disabled={!canForge}
                className="btn btn-primary"
              >
                <Sparkles size={14} aria-hidden="true" />
                Forge this paper
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-[86px] lg:self-start">
            <div className="card p-4">
              <p className="eyebrow">Preview</p>
              <h2 className="mt-1 font-serif text-[21px] font-semibold">
                {request.mode === 'official'
                  ? `${olympiad.shortName} · ${division.shortLabel}`
                  : `${band.label} worksheet`}
              </h2>
              <div className="mt-3 space-y-2 text-[11.5px] text-muted">
                <p className="flex justify-between gap-3">
                  <span className="text-faint">Mode</span>
                  <span>{request.mode === 'official' ? 'Contest simulator' : 'Custom builder'}</span>
                </p>
                <p className="flex justify-between gap-3">
                  <span className="text-faint">Problems</span>
                  <span className="font-mono text-[11px] tabular-nums">
                    {request.mode === 'official' ? division.questionCount : request.count}
                  </span>
                </p>
                <p className="flex justify-between gap-3">
                  <span className="text-faint">Format</span>
                  <span>
                    {request.mode === 'official'
                      ? division.answerFormat === 'mcq5'
                        ? 'Five choices'
                        : 'Short answer'
                      : formatForgeChoice(request.format)}
                  </span>
                </p>
                <p className="flex justify-between gap-3">
                  <span className="text-faint">Seed</span>
                  <span className="max-w-[9rem] truncate font-mono text-[10px]">{seedDraft}</span>
                </p>
              </div>
              <div className="mt-3 border-t border-line pt-3">
                <p className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-faint">
                  What you can do next
                </p>
                <ul className="mt-1.5 space-y-1 text-[10.5px] leading-4 text-muted">
                  <li className="flex gap-1.5">
                    <Printer size={11} className="mt-0.5 shrink-0 text-faint" />
                    Print a student booklet, key, or solutions guide.
                  </li>
                  <li className="flex gap-1.5">
                    <FileText size={11} className="mt-0.5 shrink-0 text-faint" />
                    Take it online with a timer and scratchpad.
                  </li>
                  <li className="flex gap-1.5">
                    <Link2 size={11} className="mt-0.5 shrink-0 text-faint" />
                    Copy the URL and send the exact paper to a student.
                  </li>
                </ul>
              </div>
            </div>

            <div className="rounded-md border border-amber/25 bg-amber/[0.04] p-3">
              <p className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-amber">
                Deterministic by design
              </p>
              <p className="mt-1 text-[10.5px] leading-5 text-muted">
                The browser uses the same seeded PRNG as the build-time content forge. No server
                call, no account, no stored paper — just a reproducible recipe in the hash.
              </p>
            </div>

            <Link
              to="/theory"
              className="flex items-center justify-between rounded-md border border-line bg-white px-3 py-2.5 text-[11.5px] text-muted hover:border-slate-300"
            >
              <span>Need a refresher first?</span>
              <span className="inline-flex items-center gap-1 text-cobalt">
                Theory <ArrowRight size={11} aria-hidden="true" />
              </span>
            </Link>
          </aside>
        </div>

        <div className="mt-8">
          <SectionHead
            eyebrow="How it works"
            title="A paper is a recipe."
            description="The seed fixes every random decision. The same seed, division, and options always produce the same paper, even after a reload or on another device."
          />
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {[
              [
                '01',
                'Choose the constraints',
                'Official mode reads the contest blueprint; custom mode fixes the band, topics, difficulty, count, and format.',
              ],
              [
                '02',
                'Assemble from verified sources',
                'Official mode draws from all ten paper shards plus the 750-problem drill bank; custom mode uses the drill bank. Both passed the build-time audit.',
              ],
              [
                '03',
                'Share the seed',
                'The parameters and seed are encoded in the hash. Print it, take it online, or bookmark the exact paper.',
              ],
            ].map(([index, title, body]) => (
              <div key={index} className="border border-line bg-white p-4">
                <p className="font-mono text-[9px] text-faint">{index}</p>
                <h3 className="mt-1 font-serif text-[19px] font-semibold">{title}</h3>
                <p className="mt-1 text-[11.5px] leading-5 text-muted">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
