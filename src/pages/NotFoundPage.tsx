import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useDocumentTitle } from '../lib/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <div className="container-editorial py-24">
      <div className="mx-auto max-w-lg border border-line bg-white px-8 py-12 text-center shadow-sheet">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">Error 404</p>
        <h1 className="mt-3 font-serif text-5xl font-semibold tracking-[-0.02em]">Page not found</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          The address does not match a paper, module, or tool in this edition. The library index
          is a reliable place to start.
        </p>
        <Link to="/" className="btn btn-primary mt-6">
          <ArrowLeft size={14} aria-hidden="true" />
          Return to the library
        </Link>
      </div>
    </div>
  );
}
