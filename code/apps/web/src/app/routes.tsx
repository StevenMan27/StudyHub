import { lazy, Suspense, useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { LoadingRouteSvg } from '../components/states/LoadingSvgs';
import { ErrorPanel } from '../components/states/ErrorPanel';
import { AdminGuard } from '../features/auth/AdminGuard';

const HomePage = lazy(() => import('../pages/HomePage'));
const CoursesPage = lazy(() => import('../pages/CoursesPage'));
const CourseDetailPage = lazy(() => import('../pages/CourseDetailPage'));
const ModuleReaderPage = lazy(() => import('../pages/ModuleReaderPage'));
const QuizHubPage = lazy(() => import('../pages/QuizHubPage'));
const QuizPlayPage = lazy(() => import('../pages/QuizPlayPage'));
const QuizReviewPage = lazy(() => import('../pages/QuizReviewPage'));
const ProgressPage = lazy(() => import('../pages/ProgressPage'));
const DownloadsPage = lazy(() => import('../pages/DownloadsPage'));
const LoginPage = lazy(() => import('../pages/LoginPage'));
const AccountPage = lazy(() => import('../pages/AccountPage'));
const AdminLoginPage = lazy(() => import('../pages/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('../pages/AdminDashboardPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

export function AppRoutes() {
  const [preloadFailed, setPreloadFailed] = useState(false);

  useEffect(() => {
    const onPreloadError = () => setPreloadFailed(true);
    window.addEventListener('vite:preloadError', onPreloadError);
    return () => window.removeEventListener('vite:preloadError', onPreloadError);
  }, []);

  if (preloadFailed) {
    return (
      <div className="pt-20">
        <ErrorPanel
          variant="offline"
          badge="CHUNK BARU TERSEDIA"
          title="Versi Portal Telah Diperbarui"
          description="Berkas halaman sebelumnya tidak lagi tersedia karena pembaruan rilis statis. Muat ulang browser untuk memakai versi terbaru."
          primaryAction={{ label: 'Muat Ulang Sekarang', onClick: () => window.location.reload() }}
        />
      </div>
    );
  }

  return (
    <Suspense fallback={<LoadingRouteSvg />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/courses/:courseSlug" element={<CourseDetailPage />} />
        <Route
          path="/courses/:courseSlug/week/:weekNumber/:type"
          element={<ModuleReaderPage />}
        />
        <Route path="/quiz" element={<QuizHubPage />} />
        <Route path="/quiz/play/:sessionId" element={<QuizPlayPage />} />
        <Route path="/quiz/review/:sessionId" element={<QuizReviewPage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="/downloads" element={<DownloadsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin"
          element={
            <AdminGuard>
              <AdminDashboardPage />
            </AdminGuard>
          }
        />
        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
