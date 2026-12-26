import { Flame, Upload } from 'lucide-react';

export default function WelcomeCard({ user, progress, onUploadClick }) {
  const streak = progress?.studyStreak || 0;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const firstName = user?.name?.split(/\s+/)[0] || 'Student';

  return (
    <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 border-b border-border">
      <div className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
          Workspace
        </p>
        <h1 className="font-display text-4xl sm:text-[42px] font-medium text-ink leading-[1.1]">
          {greeting}, {firstName}
        </h1>
        <p className="text-sm text-ink-secondary">
          Pick up where you left off or upload a new PDF to study.
        </p>
      </div>

      <div className="flex items-center gap-3 self-start sm:self-end shrink-0">
        <div
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-warning-soft text-warning text-sm font-medium"
          title="Current consecutive study streak"
        >
          <Flame className="w-4 h-4" />
          <span className="font-mono">{streak}</span>
          <span className="text-xs opacity-90">{streak === 1 ? 'day streak' : 'day streak'}</span>
        </div>

        <button type="button" onClick={onUploadClick} className="btn-accent">
          <Upload className="w-4 h-4" />
          Upload PDF
        </button>
      </div>
    </section>
  );
}
