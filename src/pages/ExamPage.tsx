import { Link, useParams, useSearchParams } from 'react-router-dom';
import { loadPaper } from '../lib/data';
import { useAsync } from '../lib/useAsync';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import { getDivision, getOlympiad } from '../config/olympiads';
import { pad2 } from '../lib/format';
import type { PrintMode } from '../components/paper/PaperDocument';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { EmptyState } from '../components/ui';
import { ExamWorkspace } from '../components/ExamWorkspace';

export default function ExamPage() {
  const { olympiadId = '', gradeId = '', paperId = '' } = useParams();
  const [params] = useSearchParams();
  const olympiad = getOlympiad(olympiadId);
  const division = olympiad ? getDivision(olympiad, gradeId) : undefined;
  const match = paperId.match(/paper-(\d{1,2})/);
  const paperNumber = match ? Number(match[1]) : 0;
  const validNumber = paperNumber >= 1 && paperNumber <= 10;

  const state = useAsync(
    () =>
      olympiad && division && validNumber
        ? loadPaper(olympiad.id, division.id, paperNumber)
        : Promise.reject(new Error('That paper address is not valid.')),
    [olympiadId, gradeId, paperNumber, validNumber],
  );
  useDocumentTitle(state.data?.title ?? olympiad?.shortName ?? 'Exam');

  const printMode: PrintMode =
    params.get('print') === 'solutions'
      ? 'solutions'
      : params.get('print') === 'key'
        ? 'key'
        : 'student';
  const initialView = params.get('view') === 'practice' ? 'practice' : 'print';

  if (!olympiad || !division || !validNumber) {
    return (
      <div className="container-editorial py-20">
        <EmptyState
          title="Paper not found"
          body="That contest, division, or set number does not exist in this edition. Choose a paper from the library."
          action={
            <Link to="/" className="btn btn-primary">
              Return to the library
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
          Setting the paper
        </p>
        <div className="mx-auto mt-4 h-px w-16 animate-pulse bg-ink/30" />
      </div>
    );
  }

  if (state.error || !state.data) {
    return (
      <div className="container-editorial py-20">
        <EmptyState
          title="Could not open the paper"
          body={state.error ?? 'The paper data is missing from this build.'}
          action={
            <Link to={`/olympiad/${olympiad.id}`} className="btn btn-primary">
              Back to the library
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <div className="no-print container-editorial pt-5">
        <Breadcrumbs
          items={[
            { label: 'Library', to: '/' },
            { label: olympiad.shortName, to: `/olympiad/${olympiad.id}` },
            { label: division.label, to: `/olympiad/${olympiad.id}` },
            { label: `Set ${pad2(paperNumber)}` },
          ]}
        />
      </div>
      <ExamWorkspace
        paper={state.data}
        olympiad={olympiad}
        division={division}
        backTo={`/olympiad/${olympiad.id}`}
        backLabel="Back to library"
        initialView={initialView}
        initialPrintMode={printMode}
      />
    </div>
  );
}
