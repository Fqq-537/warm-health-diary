import { Area, CartesianGrid, Line, ComposedChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatShortDate } from '../lib/date'

export default function TrendChart({ weights }) {
  const values = weights.map((item) => item.weightKg)
  const min = Math.floor(Math.min(...values) - 0.8)
  const max = Math.ceil(Math.max(...values) + 0.8)

  return (
    <div className="trend-chart" role="img" aria-label={`体重趋势图，共 ${weights.length} 条记录，最低 ${Math.min(...values)} 千克，最高 ${Math.max(...values)} 千克`}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={weights} margin={{ top: 12, right: 10, bottom: 0, left: -18 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="4 6" vertical={false} />
          <XAxis dataKey="date" tickFormatter={formatShortDate} tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} minTickGap={24} />
          <YAxis domain={[min, max]} tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} tickCount={5} />
          <Tooltip
            formatter={(value) => [`${value} kg`, '体重']}
            labelFormatter={(value) => formatShortDate(value)}
            contentStyle={{ borderRadius: 14, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--ink)', boxShadow: '0 8px 24px rgba(83,65,53,.08)', fontSize: 13 }}
          />
          <Area dataKey="weightKg" type="linear" fill="var(--peach-soft)" fillOpacity={0.5} stroke="none" tooltipType="none" isAnimationActive={false} />
          <Line type="linear" dataKey="weightKg" stroke="var(--peach-dark)" strokeWidth={3} dot={{ r: 4, fill: 'var(--surface)', stroke: 'var(--peach-dark)', strokeWidth: 2 }} activeDot={{ r: 6, fill: 'var(--peach-dark)' }} isAnimationActive={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
