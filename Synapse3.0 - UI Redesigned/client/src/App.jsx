import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { Spinner } from './components/ui/Spinner';
import AnalysisPage from './pages/AnalysisPage';
import CollectionDetailPage from './pages/CollectionDetailPage';
import CollectionsPage from './pages/CollectionsPage';
import DashboardPage from './pages/DashboardPage';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import PaperDetailPage from './pages/PaperDetailPage';
import ProfilePage from './pages/ProfilePage';
import RegisterPage from './pages/RegisterPage';

const GraphExplorerPage = lazy(() => import('./pages/GraphExplorerPage'));

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout title="Dashboard" />}>
          <Route path="/dashboard" element={<DashboardPage />} />
        </Route>
        <Route element={<AppLayout title="Collections" />}>
          <Route path="/collections" element={<CollectionsPage />} />
          <Route path="/collections/:id" element={<CollectionDetailPage />} />
        </Route>
        <Route element={<AppLayout title="Cross-Paper Analysis" />}>
          <Route path="/analysis" element={<AnalysisPage />} />
        </Route>
        <Route element={<AppLayout title="Paper" />}>
          <Route path="/papers/:id" element={<PaperDetailPage />} />
        </Route>
        <Route element={<AppLayout title="Profile & settings" />}>
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
        {/* Graph Explorer is desktop-first and full-bleed, so it skips AppLayout's chrome. */}
        <Route
          path="/graph/:paperId"
          element={
            <Suspense
              fallback={
                <div className="flex min-h-screen items-center justify-center bg-ink">
                  <Spinner label="Loading the graph explorer…" />
                </div>
              }
            >
              <GraphExplorerPage />
            </Suspense>
          }
        />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
