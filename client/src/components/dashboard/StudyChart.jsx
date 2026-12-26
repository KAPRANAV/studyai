import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="px-3 py-2 rounded-lg bg-surface border border-border-strong shadow-lg">
      <p className="text-xs text-ink-muted font-mono">{label}</p>
      <p className="text-sm font-semibold text-accent font-mono">{payload[0].value}%</p>
    </div>
  );
};

export default function StudyChart({ progress }) {
  const chartData = useMemo(() => {
    const quizScores = progress?.quizScores || [];
    return quizScores.slice(-10).map((qs, i) => ({
      name: `Q${i + 1}`,
      score: qs.total ? Math.round((qs.score / qs.total) * 100) : 0,
    }));
  }, [progress]);

  return (
    <section className="surface-card p-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-base font-semibold text-ink">Quiz performance</h2>
        {chartData.length > 0 && (
          <span className="text-xs font-mono text-ink-muted">Last {chartData.length}</span>
        )}
      </div>

      {chartData.length === 0 ? (
        <div className="h-[240px] flex flex-col items-center justify-center text-center px-4 border border-dashed border-border rounded-xl">
          <p className="text-sm text-ink-secondary mb-1">No quiz scores yet</p>
          <p className="text-xs text-ink-muted">
            Open a document and complete a quiz to track accuracy over time.
          </p>
        </div>
      ) : (
        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 6, right: 6, left: -24, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: '#8b93a5' }}
                axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 11, fill: '#8b93a5' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
              <Bar dataKey="score" fill="#5ec9ba" radius={[5, 5, 0, 0]} maxBarSize={34} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
