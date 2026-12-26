import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import PageTransition from '@/components/common/PageTransition';

export default function NotFoundPage() {
  return (
    <PageTransition className="min-h-screen flex items-center justify-center bg-bg px-6">
      <div className="text-center max-w-md space-y-5">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Error 404</p>
        <h1 className="font-display text-6xl font-medium text-ink">Page not found</h1>
        <p className="text-sm text-ink-secondary">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="pt-2">
          <Link to="/dashboard" className="btn-ghost">
            <ArrowLeft className="w-4 h-4" />
            Back to dashboard
          </Link>
        </div>
      </div>
    </PageTransition>
  );
}
