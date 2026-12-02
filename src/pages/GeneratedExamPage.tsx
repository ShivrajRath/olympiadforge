import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Copy, Link2 } from 'lucide-react';
import { loadForgedPaper, parseForgeParams } from '../lib/forge';
import { useAsync } from '../lib/useAsync';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { EmptyState } from '../components/ui';
import { ExamWorkspace } from '../components/ExamWorkspace';

function SeedShare({ seed }: { seed: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex items-center gap-1.5">
      <span className="hidden items-center gap-1 rounded border border-line bg-slate-50 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-muted sm:inline-flex">
        <Link2 size={10} aria-hidden="true" />
        {seed}
      </span>
      <button type="button" onClick={copy} className="btn btn-secondary btn-sm">
        {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
        {copied ? 'Copied' : 'Share seed'}
      </button>
    </div>
  );
}

export default function GeneratedExamPage() {
  const [searchParams] = useSearchParams();
  const request = parseForgeParams(searchParams);
  const queryKey = searchParams.toString();
  const state = useAsync(() => loadForgedPaper(parseForgeParams(searchParams)), [queryKey]);
  useDocumentTitle(state.data?.paper.title ?? 'Forged paper');

  if (state.loading) {
    return (
      <div className="container-editorial py-24 text-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
          Setting the forged paper
        </p>
        <div className="mx-auto mt-4 h-px w-16 animate-pulse bg-ink/30" />
      </div>
    );
  }

  if (state.error || !state.data) {
    return (
      <div className="container-editorial py-20">
        <Breadcrumbs items={[{ label: 'Exam Forge', to: '/generator' }, { label: 'Paper' }]} />
        <div className="mt-6">
          <EmptyState
            title="This seed could not be assembled"
            body={
              state.error ??
              'The generator could not fill every slot from the verified banks with these constraints.'
            }
            action={
              <Link to="/generator" className="btn btn-primary">
                Adjust the forge settings
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const { paper, olympiad, division } = state.data;

  return (
    <div>
      <div className="no-print container-editorial pt-5">
        <Breadcrumbs
          items={[
            { label: 'Exam Forge', to: '/generator' },
            { label: request.mode === 'official' ? 'Seeded paper' : 'Custom worksheet' },
          ]}
        />
      </div>
      <ExamWorkspace
        paper={paper}
        olympiad={olympiad}
        division={division}
        backTo="/generator"
        backLabel="Back to the forge"
        sourceNote={`Deterministic seed ${paper.seed} · ${request.mode === 'official' ? 'assembled from the ten source papers and practice banks' : 'assembled from the verified practice banks'}`}
        share={<SeedShare seed={paper.seed} />}
        initialView="print"
      />
    </div>
  );
}
