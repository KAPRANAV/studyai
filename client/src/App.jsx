import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/contexts/AuthContext';
import AppLayout from '@/components/layout/AppLayout';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const AuthPage = lazy(() => import('@/pages/AuthPage'));
const DashboardPage = lazy(() => import('@/pages/DashboardPage'));
const StudyRoomPage = lazy(() => import('@/pages/StudyRoomPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

function RouteFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-bg">
      <LoadingSpinner size="lg" />
    </div>
  );
}

function App() {
  const location = useLocation();

  return (
    <AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: 'oklch(0.2 0.012 255)',
            color: 'oklch(0.955 0.006 250)',
            border: '1px solid oklch(1 0 0 / 0.12)',
            borderRadius: '10px',
            fontSize: '13.5px',
            fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
            boxShadow: '0 8px 30px oklch(0 0 0 / 0.35)',
          },
          success: {
            iconTheme: { primary: '#5ec9ba', secondary: '#14171d' },
          },
          error: {
            iconTheme: { primary: '#e07a7a', secondary: '#14171d' },
          },
        }}
      />
      <Suspense fallback={<RouteFallback />}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/auth" element={<AuthPage />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/study/:documentId" element={<StudyRoomPage />} />
              </Route>
            </Route>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AnimatePresence>
      </Suspense>
    </AuthProvider>
  );
}

export default App;
