import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Dices,
  Printer,
  Timer,
} from 'lucide-react';
import { olympiadConfigs, gradeBands } from '../config/olympiads';
import { site } from '../config/site';
import type { GradeBand } from '../types/exam';
import { loadManifest } from '../lib/data';
import { useAsync } from '../lib/useAsync';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import { cn } from '../lib/format';
import { ArrowLink, SectionHead, Stat } from '../components/ui';

function SpecimenCard() {
  return (
    <div className="relative mx-auto w-full max-w-[340px]">
      <div className="absolute -right-3 top-3 h-full w-full border border-line bg-white/60" />
      <div className="relative border border-line bg-white px-5 py-5 shadow-sheet">
        <div className="flex items-start justify-between border-b-2 border-ink pb-2">
          <div>
            <p className="font-mono text-[6.5px] uppercase tracking-[0.16em] text-faint">
              {site.name} · Specimen
            </p>
            <p className="mt-0.5 font-serif text-[17px] font-semibold leading-none">
              Division E · Set 03
            </p>
          </div>
          <span className="flex h-8 w-8 items-center justify-center bg-ink font-serif text-lg italic text-paper">
            M
          </span>
        </div>
        <div className="mt-3 space-y-2.5 font-serif text-[11px] leading-snug text-ink">
          <p>
            <span className="mr-1 font-mono text-[9px]">1.</span>
            A rectangle has perimeter 24 cm and width 4 cm. What is its area, in square
            centimetres?
          </p>
          <div className="flex items-center gap-3">
            <svg viewBox="0 0 100 58" className="h-14 w-24" aria-hidden="true">
              <rect x="8" y="6" width="74" height="42" fill="rgba(29,78,216,0.06)" stroke="#0F172A" strokeWidth="1.2" />
              <text x="45" y="54" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="7" fill="#475569">
                w = 4
              </text>
              <text x="88" y="30" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="7" fill="#475569" transform="rotate(90 88 30)">
                h
              </text>
            </svg>
            <div className="ml-auto flex flex-col items-center">
              <span className="font-mono text-[6px] uppercase tracking-[0.1em] text-faint">Answer</span>
              <span className="mt-1 block h-7 w-14 border border-ink/60" />
            </div>
          </div>
          <div className="space-y-1.5 pt-0.5" aria-hidden="true">
            <div className="h-3 border-b border-slate-200" />
            <div className="h-3 border-b border-slate-200" />
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-line pt-2 font-mono text-[6.5px] uppercase tracking-[0.1em] text-faint">
          <span>30 minutes · 5 problems</span>
          <span>MOEMS-E-03</span>
        </div>
      </div>
      <div className="relative mt-3 flex justify-between font-mono text-[8px] uppercase tracking-[0.12em] text-faint">
        <span className="flex items-center gap-1">
          <Printer size={9} /> print-ready
        </span>
        <span className="flex items-center gap-1">
          <Timer size={9} /> timed online
        </span>
        <span className="flex items-center gap-1">
          <Dices size={9} /> seeded
        </span>
      </div>
    </div>
  );
}

function OlympiadCard({
  olympiad,
  activeBand,
}: {
  olympiad: (typeof olympiadConfigs)[number];
  activeBand: GradeBand | 'all';
}) {
  const matchingDivisions =
    activeBand === 'all'
      ? olympiad.divisions
      : olympiad.divisions.filter((division) => division.bands.includes(activeBand));
  const visible = activeBand === 'all' || matchingDivisions.length > 0;
  if (!visible) return null;

  return (
    <Link
      to={`/olympiad/${olympiad.id}`}
      className="card card-hover group flex flex-col p-5"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-ink bg-ink font-serif text-2xl italic leading-none text-paper transition-colors group-hover:border-cobalt group-hover:bg-cobalt">
            {olympiad.monogram}
          </span>
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">
              Contest {olympiad.index}
            </p>
            <h3 className="mt-0.5 font-serif text-[22px] font-semibold leading-tight tracking-[-0.01em]">
              {olympiad.shortName}
            </h3>
          </div>
        </div>
        <span className="font-mono text-[9px] text-faint">
          {matchingDivisions.length} div.
        </span>
      </div>
      <p className="mt-3 min-h-[40px] text-[12.5px] leading-5 text-muted">{olympiad.tagline}</p>
      <dl className="mt-4 grid grid-cols-2 gap-y-2 border-t border-line pt-3 text-[11px]">
        <div>
          <dt className="font-mono text-[8px] uppercase tracking-[0.1em] text-faint">Grades</dt>
          <dd className="mt-0.5 text-muted">{olympiad.gradeLine}</dd>
        </div>
        <div>
          <dt className="font-mono text-[8px] uppercase tracking-[0.1em] text-faint">Format</dt>
          <dd className="mt-0.5 text-muted">{olympiad.formatLine}</dd>
        </div>
        <div>
          <dt className="font-mono text-[8px] uppercase tracking-[0.1em] text-faint">Time</dt>
          <dd className="mt-0.5 text-muted">{olympiad.timeLine}</dd>
        </div>
        <div>
          <dt className="font-mono text-[8px] uppercase tracking-[0.1em] text-faint">Library</dt>
          <dd className="mt-0.5 text-muted">10 sets per division</dd>
        </div>
      </dl>
      <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
        <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-cobalt">
          Open library
        </span>
        <ArrowRight
          size={14}
          className="text-cobalt transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}

export default function HomePage() {
  useDocumentTitle();
  const [band, setBand] = useState<GradeBand | 'all'>('all');
  const manifest = useAsync(loadManifest, []);
  const counts = manifest.data?.counts;
  const divisions = counts?.divisions ?? 29;
  const papers = counts?.papers ?? 290;
  const questions = counts?.questions ?? 0;

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line">
        <div className="paper-grid absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="container-editorial relative grid items-center gap-12 py-14 lg:grid-cols-[1.25fr_0.75fr] lg:py-20">
          <div>
            <p className="eyebrow">Independent practice edition · {new Date().getFullYear()}</p>
            <h1 className="display-title mt-4 max-w-[15ch]">
              Authentic in form.
              <br />
              <span className="italic text-cobalt">Original</span> in content.
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-7 text-muted">
              Six K–12 mathematics competitions, rebuilt as a print-first practice library:
              look-alike booklets, timed online attempts, grade-calibrated theory, and a seeded
              paper forge. Every problem is programmatically solved and verified.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <Link to="/olympiad/amc" className="btn btn-primary px-4 py-2.5">
                Browse the paper library
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link to="/generator" className="btn btn-secondary px-4 py-2.5">
                Forge a random paper
              </Link>
              <Link to="/theory" className="btn btn-ghost px-3 py-2.5">
                Theory &amp; drills
              </Link>
            </div>
            <dl className="mt-10 grid max-w-xl grid-cols-2 gap-y-6 border-t border-ink/15 pt-6 sm:grid-cols-4">
              <Stat label="Contests" value={olympiadConfigs.length} />
              <Stat label="Divisions" value={divisions} />
              <Stat label="Mock papers" value={papers} />
              <Stat
                label="Verified items"
                value={questions > 0 ? questions.toLocaleString() : '6,000+'}
              />
            </dl>
          </div>
          <div className="hidden lg:block">
            <SpecimenCard />
          </div>
        </div>
      </section>

      <section id="contests" className="container-editorial py-14">
        <SectionHead
          eyebrow="The library"
          title="Choose a contest"
          description="Filter by grade band to see the divisions that fit. Every division carries ten independent, full-length mock sets."
          action={
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-faint">
              10 papers · every division
            </span>
          }
        />
        <div className="mt-5 flex flex-wrap gap-1.5" role="group" aria-label="Filter contests by grade">
          <button
            type="button"
            onClick={() => setBand('all')}
            className={cn(
              'rounded-full border px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.08em] transition-colors',
              band === 'all'
                ? 'border-ink bg-ink text-paper'
                : 'border-line bg-white text-muted hover:border-slate-300',
            )}
          >
            All grades
          </button>
          {gradeBands.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setBand(item.id)}
              className={cn(
                'rounded-full border px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.08em] transition-colors',
                band === item.id
                  ? 'border-ink bg-ink text-paper'
                  : 'border-line bg-white text-muted hover:border-slate-300',
              )}
            >
              Grades {item.short}
            </button>
          ))}
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {olympiadConfigs.map((olympiad) => (
            <OlympiadCard key={olympiad.id} olympiad={olympiad} activeBand={band} />
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-white/60">
        <div className="container-editorial grid gap-6 py-12 md:grid-cols-3">
          {[
            {
              icon: BookOpen,
              eyebrow: '01 — Sit a paper',
              title: 'Print or practice',
              body: 'Open any mock set in a print studio or a timed online attempt. Answer formats, scoring, and booklet furniture follow the competition.',
              to: '/olympiad/math-kangaroo',
              cta: 'See a Kangaroo paper',
            },
            {
              icon: Compass,
              eyebrow: '02 — Learn the move',
              title: 'Theory & topic drills',
              body: 'Five domains across five grade bands: a concise formula sheet, three annotated examples with hints, then an instant-feedback drill.',
              to: '/theory',
              cta: 'Open the theory hub',
            },
            {
              icon: Dices,
              eyebrow: '03 — Make a new one',
              title: 'Seeded exam forge',
              body: 'Assemble an official-shaped paper or a custom worksheet. The seed lives in the URL, so a shared link rebuilds the exact same paper.',
              to: '/generator',
              cta: 'Forge a paper',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex flex-col">
                <div className="flex h-9 w-9 items-center justify-center border border-line bg-paper">
                  <Icon size={16} className="text-cobalt" aria-hidden="true" />
                </div>
                <p className="mt-3 font-mono text-[8.5px] uppercase tracking-[0.14em] text-faint">
                  {item.eyebrow}
                </p>
                <h3 className="mt-1 font-serif text-[21px] font-semibold">{item.title}</h3>
                <p className="mt-1.5 flex-1 text-[12.5px] leading-6 text-muted">{item.body}</p>
                <ArrowLink to={item.to} className="mt-3">
                  {item.cta}
                </ArrowLink>
              </div>
            );
          })}
        </div>
      </section>

      <section className="container-editorial py-14">
        <SectionHead
          eyebrow="Comparison matrix"
          title="Which contest fits?"
          description="Rules as implemented in this library. Use the matrix as a starting point, then open a division for the full contest brief."
        />
        <div className="mt-6 overflow-x-auto border border-line bg-white">
          <table className="table-editorial min-w-[880px]">
            <thead>
              <tr>
                <th className="w-[190px]">Contest</th>
                <th>Divisions</th>
                <th className="w-[210px]">Format</th>
                <th className="w-[160px]">Time</th>
                <th className="w-[250px]">Scoring</th>
              </tr>
            </thead>
            <tbody>
              {olympiadConfigs.map((olympiad) => (
                <tr key={olympiad.id}>
                  <td>
                    <Link to={`/olympiad/${olympiad.id}`} className="group block">
                      <span className="font-serif text-[16px] font-semibold text-ink group-hover:text-cobalt">
                        {olympiad.shortName}
                      </span>
                      <span className="mt-0.5 block font-mono text-[8.5px] uppercase tracking-[0.08em] text-faint">
                        {olympiad.divisions.length} divisions · 10 sets each
                      </span>
                    </Link>
                  </td>
                  <td className="text-[11.5px] leading-5 text-muted">
                    {olympiad.divisions.map((division) => division.shortLabel).join(' · ')}
                  </td>
                  <td className="text-[11.5px] leading-5 text-muted">{olympiad.formatLine}</td>
                  <td className="font-mono text-[10px] leading-5 text-muted">{olympiad.timeLine}</td>
                  <td className="text-[11.5px] leading-5 text-muted">{olympiad.scoringLine}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-faint">
            Each contest page includes its full rule set, division tabs, and ten independent sets.
          </p>
          <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-faint">
            5 core domains · 25 theory modules
          </p>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="container-editorial grid gap-8 py-14 md:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="eyebrow">A complete practice loop</p>
            <h2 className="mt-2 font-serif text-[30px] font-semibold leading-tight tracking-[-0.01em]">
              Read the idea.
              <br />
              Drill the move.
              <br />
              Sit the paper.
            </h2>
            <p className="mt-4 max-w-md text-[13px] leading-6 text-muted">
              Nothing here needs an account, a server, or a network connection after the first
              load. Progress lives in your browser and exports as a single JSON file.
            </p>
            <Link to="/progress" className="btn btn-secondary mt-5">
              Open the progress dashboard
            </Link>
          </div>
          <ol className="divide-y divide-line border-y border-line">
            {[
              [
                'A reference you can print',
                'Concise definitions, formula tables, worked examples with progressive hints, and the common traps for each grade band.',
              ],
              [
                'A drill that remembers',
                'Thirty-plus instant-feedback problems per topic and band, with streak tracking in local storage.',
              ],
              [
                'A paper that behaves like the real thing',
                'Official question counts, point tiers, scoring rules, cover instructions, answer boxes, and a separate key or solutions booklet.',
              ],
              [
                'A seed you can share',
                'The exam forge encodes every parameter and the PRNG seed in the URL, so a teacher can send one link that reproduces the paper exactly.',
              ],
            ].map(([title, body], index) => (
              <li key={title} className="flex gap-4 py-5">
                <span className="font-mono text-[10px] tabular-nums text-faint">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="font-serif text-[18px] font-semibold">{title}</h3>
                  <p className="mt-1 text-[12px] leading-6 text-muted">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
