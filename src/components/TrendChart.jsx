import { Area, CartesianGrid, Line, ComposedChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatShortDate } from '../lib/date'

export default function TrendChart({ weights }) {
  const values = weights.map((item) => item.weightKg)
  const rawMin = Math.min(...values)
  const rawMax = Math.max(...values)
  const span = rawMax - rawMin
  const step = span <= 2 ? 0.5 : span <= 5 ? 1 : Math.ceil(span / 4)
  const min = Math.floor((rawMin - step * 0.6) / step) * step
  const max = Math.ceil((rawMax + step * 0.6) / step) * step
  const ticks = []
  for (let v = min; v <= max + 0.001; v += step) {
    ticks.push(Number(v.toFixed(1)))
  }

  return (
    <div className="trend-chart" role="img" aria-label={`体重趋势图，共 ${weights.length} 条记录，最低 ${rawMin} 千克，最高 ${rawMax} 千克`}>
      <span className="chart-unit" aria-hidden="true">kg</span>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={weights} margin={{ top: 18, right: 12, bottom: 0, left: -16 }}>
          <defs>
            <linearGradient id="weightAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--peach)" stopOpacity={0.22} />
              <stop offset="100%" stopColor="var(--peach)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--border)" strokeDasharray="4 6" vertical={false} />
          <XAxis dataKey="date" tickFormatter={formatShortDate} tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} minTickGap={24} />
          <YAxis domain={[min, max]} ticks={ticks} tickFormatter={(v) => (Number.isInteger(v) ? String(v) : v.toFixed(1))} tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip
            formatter={(value) => [`${value} kg`, '体重']}
            labelFormatter={(value) => formatShortDate(value)}
            contentStyle={{ borderRadius: 12, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--ink)', boxShadow: '0 8px 24px rgba(83,65,53,.08)', fontSize: 13 }}
          />
          <Area dataKey="weightKg" type="monotone" fill="url(#weightAreaGradient)" stroke="none" tooltipType="none" isAnimationActive={false} />
          <Line type="monotone" dataKey="weightKg" stroke="var(--peach-dark)" strokeWidth={2.75} dot={{ r: 4, fill: 'var(--surface)', stroke: 'var(--peach-dark)', strokeWidth: 2 }} activeDot={{ r: 6, fill: 'var(--peach-dark)' }} isAnimationActive={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
