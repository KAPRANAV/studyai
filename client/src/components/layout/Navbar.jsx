import { useAuth } from '@/contexts/AuthContext';
import { BookOpen, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  const { user, logout } = useAuth();
  const initials = (user?.name || 'U')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  return (
    <header className="fixed top-0 inset-x-0 z-40 h-16 bg-bg/90 backdrop-blur-md border-b border-border">
      <div className="h-full max-w-[1360px] mx-auto px-5 sm:px-8 flex items-center justify-between gap-4">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2.5 text-ink hover:opacity-90 transition-opacity"
        >
          <span className="w-8 h-8 rounded-lg bg-accent-soft border border-accent-border flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-accent" />
          </span>
          <span className="text-[17px] font-semibold tracking-tight">StudyAI</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-full bg-surface border border-border">
            <span className="w-7 h-7 rounded-full bg-surface-hover text-ink-secondary text-xs font-semibold flex items-center justify-center">
              {initials}
            </span>
            <span className="hidden sm:inline text-sm text-ink font-medium max-w-[140px] truncate">
              {user?.name || 'Student'}
            </span>
          </div>

          <button
            type="button"
            onClick={logout}
            aria-label="Sign out"
            title="Sign out"
            className="w-9 h-9 rounded-lg border border-border bg-transparent text-ink-secondary hover:text-ink hover:bg-surface hover:border-border-strong transition-colors flex items-center justify-center cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
