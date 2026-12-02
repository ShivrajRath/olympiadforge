import { Suspense, lazy, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { SiteLayout } from './components/SiteLayout';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';

const OlympiadPage = lazy(() => import('./pages/OlympiadPage'));
const ExamPage = lazy(() => import('./pages/ExamPage'));
const TheoryIndexPage = lazy(() => import('./pages/TheoryIndexPage'));
const TheoryModulePage = lazy(() => import('./pages/TheoryModulePage'));
const GeneratorPage = lazy(() => import('./pages/GeneratorPage'));
const GeneratedExamPage = lazy(() => import('./pages/GeneratedExamPage'));
const ProgressPage = lazy(() => import('./pages/ProgressPage'));

function PageLoader() {
  return (
    <div className="container-editorial py-24">
      <div className="mx-auto flex max-w-sm flex-col items-center gap-4 text-center">
        <div className="h-px w-16 animate-pulse bg-ink/30" />
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-faint">
          Setting the type
        </p>
      </div>
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <SiteLayout>
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/olympiad/:olympiadId" element={<OlympiadPage />} />
          <Route path="/exam/:olympiadId/:gradeId/:paperId" element={<ExamPage />} />
          <Route path="/theory" element={<TheoryIndexPage />} />
          <Route path="/theory/:gradeBand/:topicId" element={<TheoryModulePage />} />
          <Route path="/generator" element={<GeneratorPage />} />
          <Route path="/generated" element={<GeneratedExamPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </SiteLayout>
  );
}
