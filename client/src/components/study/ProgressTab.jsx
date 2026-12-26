import { useEffect, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Target, Clock, Brain, Trophy } from 'lucide-react';
import { useProgress } from '@/hooks/useProgress';
import { useQuiz } from '@/hooks/useQuiz';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="px-3 py-2 rounded-lg bg-surface border border-border-strong shadow-lg">
      <p className="text-xs text-ink-muted font-mono">{label}</p>
      <p className="text-sm font-semibold text-accent font-mono">{payload[0].value}%</p>
    </div>
  );
};

export default function ProgressTab({ documentId }) {
  const { progress, loading, fetchProgress } = useProgress();
  const { history, getHistory } = useQuiz();

  useEffect(() => {
    fetchProgress();
    if (documentId) getHistory(documentId);
  }, [documentId, fetchProgress, getHistory]);

  const chartData = useMemo(() => {
    const quizzes = history?.quizzes || [];
    return quizzes.flatMap((quiz) =>
      (quiz.attempts || []).map((attempt) => ({
        score: attempt.percentage ?? (attempt.total ? Math.round((attempt.score / attempt.total) * 100) : 0),
      }))
    ).map((entry, idx) => ({ name: `#${idx + 1}`, score: entry.score }));
  }, [history]);

  if (loading) {
    return (
      <div className="max-w-[780px] mx-auto px-5 py-10 space-y-4">
        <div className="skeleton h-24 w-full rounded-xl" />
        <div className="skeleton h-56 w-full rounded-xl" />
      </div>
    );
  }

  const quizScores = progress?.quizScores || [];
  const avgScore = quizScores.length > 0
    ? Math.round(quizScores.reduce((sum, q) => sum + (q.total ? (q.score / q.total) * 100 : 0), 0) / quizScores.length)
    : 0;

  const stats = [
    { label: 'Study sessions', value: progress?.totalSessions || 0, icon: Clock },
    { label: 'Quizzes taken', value: quizScores.length, icon: Brain },
    { label: 'Average score', value: quizScores.length > 0 ? `${avgScore}%` : '—', icon: Target },
    { label: 'Study streak', value: `${progress?.studyStreak || 0}d`, icon: Trophy },
  ];

  return (
    <div className="max-w-[780px] mx-auto px-5 sm:px-6 py-10 space-y-6">
      <h2 className="font-display text-2xl font-medium text-ink">Study progress</h2>

      <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-border surface-card overflow-hidden">
        {stats.map((stat) => {
          const StatIcon = stat.icon;
          return (
            <div key={stat.label} className="p-5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-ink-muted">
                <span className="text-xs font-medium">{stat.label}</span>
                <StatIcon className="w-4 h-4 opacity-80" />
              </div>
              <p className="font-mono text-2xl font-medium text-ink">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <div className="surface-card p-6">
        <h3 className="text-sm font-semibold text-ink mb-5">Document quiz attempts</h3>
        {chartData.length === 0 ? (
          <div className="h-[220px] flex items-center justify-center text-sm text-ink-muted border border-dashed border-border rounded-xl">
            Complete a quiz for this document to see attempt history.
          </div>
        ) : (
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 6, right: 6, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#8b93a5' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#8b93a5' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar dataKey="score" fill="#5ec9ba" radius={[5, 5, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
