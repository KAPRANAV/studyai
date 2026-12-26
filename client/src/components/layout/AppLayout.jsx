import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import ErrorBoundary from '@/components/common/ErrorBoundary';

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-bg text-ink">
      <Navbar />
      <main className="pt-16 min-h-screen">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>
    </div>
  );
}
