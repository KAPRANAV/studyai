import { useMemo } from 'react';
import { FileText, Clock, Brain, Target } from 'lucide-react';

const statDefs = [
  { key: 'totalDocuments', label: 'Documents', icon: FileText },
  { key: 'totalSessions', label: 'Study sessions', icon: Clock },
  { key: 'quizzesTaken', label: 'Quizzes taken', icon: Brain },
  { key: 'avgScore', label: 'Average score', icon: Target },
];

export default function StatsOverview({ progress, documentCount }) {
  const values = useMemo(() => {
    const quizScores = progress?.quizScores || [];
    const avgScore = quizScores.length > 0
      ? Math.round(quizScores.reduce((sum, q) => sum + (q.total ? (q.score / q.total) * 100 : 0), 0) / quizScores.length)
      : 0;

    return {
      totalDocuments: documentCount,
      totalSessions: progress?.totalSessions || 0,
      quizzesTaken: quizScores.length,
      avgScore: quizScores.length > 0 ? `${avgScore}%` : '—',
    };
  }, [progress, documentCount]);

  return (
    <section
      aria-label="Study metrics"
      className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-border surface-card overflow-hidden"
    >
      {statDefs.map((stat) => {
        const StatIcon = stat.icon;
        return (
          <div key={stat.key} className="p-5 sm:px-6 flex flex-col gap-3">
            <div className="flex items-center justify-between text-ink-muted">
              <span className="text-xs font-medium">{stat.label}</span>
              <StatIcon className="w-4 h-4 opacity-80" />
            </div>
            <p className="font-mono text-2xl sm:text-3xl font-medium text-ink tracking-tight">
              {values[stat.key]}
            </p>
          </div>
        );
      })}
    </section>
  );
}
