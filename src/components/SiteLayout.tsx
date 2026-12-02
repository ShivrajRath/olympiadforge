import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { site } from '../config/site';
import { olympiadConfigs } from '../config/olympiads';
import { cn } from '../lib/format';

const primaryNav = [
  { to: '/', label: 'Practice', end: true },
  { to: '/theory', label: 'Theory' },
  { to: '/generator', label: 'Exam Forge' },
  { to: '/progress', label: 'Progress' },
];

function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <Link to="/" onClick={onClick} className="group flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center border border-ink bg-ink font-serif text-[21px] font-semibold italic leading-none text-paper transition-colors group-hover:bg-cobalt group-hover:border-cobalt">
        {site.name.charAt(0)}
      </span>
      <span className="leading-none">
        <span className="block text-[17px] font-semibold tracking-[-0.02em] text-ink">
          {site.name}
        </span>
        <span className="mt-1 block font-mono text-[8.5px] uppercase tracking-[0.17em] text-faint">
          Mathematics Olympiad Press
        </span>
      </span>
    </Link>
  );
}

function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
      <div className="bg-ink text-paper">
        <div className="container-editorial flex h-7 items-center justify-between font-mono text-[8.5px] uppercase tracking-[0.16em] text-slate-300">
          <p>{site.edition} · Six contests · 290 mock papers</p>
          <p className="hidden sm:block">Print-first · No accounts · Works offline</p>
        </div>
      </div>
      <div className="container-editorial flex h-[62px] items-center justify-between gap-6">
        <Wordmark onClick={() => setOpen(false)} />
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {primaryNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={'end' in item ? item.end : false}
              className={({ isActive }) =>
                cn(
                  'rounded px-3 py-2 text-[13px] font-medium transition-colors',
                  isActive
                    ? 'bg-ink/[0.04] text-ink'
                    : 'text-muted hover:bg-slate-100 hover:text-ink',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">
            Vol. {site.version}
          </span>
          <Link to="/generator" className="btn btn-primary">
            Forge a paper
          </Link>
        </div>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="btn btn-secondary px-2.5 py-2 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X size={17} /> : <Menu size={17} />}
        </button>
      </div>
      {open ? (
        <div id="mobile-nav" className="border-t border-line bg-white md:hidden">
          <nav aria-label="Mobile" className="container-editorial flex flex-col py-3">
            {primaryNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={'end' in item ? item.end : false}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'border-b border-line/70 py-3 text-sm font-medium last:border-b-0',
                    isActive ? 'text-cobalt' : 'text-muted',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="flex flex-col gap-2 py-3">
              {olympiadConfigs.map((o) => (
                <Link
                  key={o.id}
                  to={`/olympiad/${o.id}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between py-1.5 text-[13px] text-muted"
                >
                  <span>{o.shortName}</span>
                  <span className="font-mono text-[10px] text-faint">{o.divisions.length} divisions</span>
                </Link>
              ))}
            </div>
            <Link
              to="/generator"
              onClick={() => setOpen(false)}
              className="btn btn-primary mb-3 mt-1"
            >
              Forge a paper
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="site-footer mt-24 border-t-2 border-ink bg-paper">
      <div className="container-editorial py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Wordmark />
            <p className="mt-4 max-w-xs text-[12.5px] leading-6 text-muted">
              {site.tagline} A print-first library of original mock papers, theory notes, and
              topic drills for six K–12 mathematics competitions.
            </p>
            <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.16em] text-faint">
              Static · GitHub Pages ready · v{site.version}
            </p>
          </div>
          <div>
            <p className="eyebrow mb-3">Contests</p>
            <ul className="space-y-2">
              {olympiadConfigs.map((o) => (
                <li key={o.id}>
                  <Link
                    to={`/olympiad/${o.id}`}
                    className="text-[13px] text-muted transition-colors hover:text-cobalt"
                  >
                    {o.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-3">Study</p>
            <ul className="space-y-2">
              <li>
                <Link to="/theory" className="text-[13px] text-muted hover:text-cobalt">
                  Theory &amp; formula sheets
                </Link>
              </li>
              <li>
                <Link to="/theory" className="text-[13px] text-muted hover:text-cobalt">
                  Topic drills
                </Link>
              </li>
              <li>
                <Link to="/generator" className="text-[13px] text-muted hover:text-cobalt">
                  Seeded exam generator
                </Link>
              </li>
              <li>
                <Link to="/progress" className="text-[13px] text-muted hover:text-cobalt">
                  Progress dashboard
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-3">The press</p>
            <ul className="space-y-2 text-[13px] text-muted">
              <li>Six contest families</li>
              <li>29 grade divisions</li>
              <li>290 verified mock papers</li>
              <li>25 theory modules</li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-line pt-5">
          <p className="max-w-4xl text-[11px] leading-5 text-faint">{site.disclaimer}</p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-faint">
            <p>© {new Date().getFullYear()} {site.name}</p>
            <p>Typeset with Inter · Crimson Pro · JetBrains Mono · KaTeX</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="skip-link sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="app-main flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
