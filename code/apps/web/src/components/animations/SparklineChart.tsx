import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { useReducedMotion } from 'motion/react';

export interface SparklinePoint {
  label: string;
  score: number;
  detail?: string;
}

export function SparklineChart({
  data,
  height = 84,
  emptyLabel = 'Belum ada riwayat kuis untuk ditampilkan.',
}: {
  data: SparklinePoint[];
  height?: number;
  emptyLabel?: string;
}) {
  const reduced = useReducedMotion();

  if (data.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-dashed px-4 text-center text-xs"
        style={{ height, borderColor: 'var(--border-card)', color: 'var(--text-secondary)' }}
      >
        {emptyLabel}
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height }} className="ltr-isolate">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 6, left: 6, bottom: 0 }}>
          <XAxis dataKey="label" hide />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-card)',
              borderRadius: '10px',
              color: 'var(--text-primary)',
              fontSize: '12px',
              boxShadow: 'var(--shadow-elevated)',
            }}
            labelStyle={{ color: 'var(--text-secondary)', fontWeight: 600 }}
            formatter={(value) => {
              const scalar = Array.isArray(value) ? value[0] : value;
              return [`${scalar ?? 0}%`, 'Skor'];
            }}
          />
          <Area
            type="monotone"
            dataKey="score"
            stroke="var(--sparkline-stroke)"
            strokeWidth={2.5}
            fill="var(--sparkline-fill)"
            isAnimationActive={!reduced}
            animationDuration={480}
            activeDot={{ r: 5, fill: 'var(--sparkline-stroke)', stroke: 'var(--bg-surface)', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
