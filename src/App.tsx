import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { ErrorBoundary } from './components/ui/Primitives';
import { LabProvider } from './context/LabContext';
import { AppShell } from './components/layout/AppShell';

const LandingPage = lazy(() =>
  import('./pages/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const TrackPage = lazy(() =>
  import('./pages/TrackPage').then((m) => ({ default: m.TrackPage }))
);
const MissionPage = lazy(() =>
  import('./pages/MissionPage').then((m) => ({ default: m.MissionPage }))
);
const SandboxPage = lazy(() =>
  import('./pages/SandboxPage').then((m) => ({ default: m.SandboxPage }))
);
const BlogPage = lazy(() =>
  import('./pages/BlogPage').then((m) => ({ default: m.BlogPage }))
);
const ChangelogPage = lazy(() =>
  import('./pages/SupportPages').then((m) => ({ default: m.ChangelogPage }))
);
const PrivacyPage = lazy(() =>
  import('./pages/SupportPages').then((m) => ({ default: m.PrivacyPage }))
);
const TermsPage = lazy(() =>
  import('./pages/SupportPages').then((m) => ({ default: m.TermsPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/SupportPages').then((m) => ({ default: m.NotFoundPage }))
);

function RouteSkeleton() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6" aria-busy="true" aria-label="Memuat halaman">
      <div className="h-7 w-64 animate-pulse rounded-md bg-slate-200 dark:bg-[#1B2230]" />
      <div className="mt-4 h-4 w-96 max-w-full animate-pulse rounded-md bg-slate-200/80 dark:bg-[#1B2230]/80" />
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="h-44 animate-pulse rounded-xl bg-slate-200/60 dark:bg-[#131822]" />
        <div className="h-44 animate-pulse rounded-xl bg-slate-200/60 dark:bg-[#131822]" />
      </div>
    </div>
  );
}

function KeyedMissionPage() {
  const { missionSlug } = useParams<{ missionSlug: string }>();
  return <MissionPage key={missionSlug ?? 'default'} />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <LabProvider>
        <BrowserRouter>
          <AppShell>
            <Suspense fallback={<RouteSkeleton />}>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/track" element={<Navigate to="/track/rest-api" replace />} />
                <Route path="/track/rest-api" element={<TrackPage />} />
                <Route path="/track/rest-api/mission/:missionSlug" element={<KeyedMissionPage />} />
                <Route path="/sandbox" element={<SandboxPage />} />
                <Route path="/blog" element={<BlogPage />} />
                <Route path="/blog/:slug" element={<BlogPage />} />
                <Route path="/changelog" element={<ChangelogPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </AppShell>
        </BrowserRouter>
      </LabProvider>
    </ErrorBoundary>
  );
}
