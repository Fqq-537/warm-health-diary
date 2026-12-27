import { useState } from 'react'
import { Icon } from './Icons'
import { daysBetween, formatDate, formatShortDate, fromISO, shiftDate, todayISO, toLocalISO } from '../lib/date'
import { mealCalories, mealTypeNames } from '../lib/calculations'

export function RingGauge({ progress = 0, segments, color = 'var(--peach)', children, className = '' }) {
  const size = 86
  const stroke = 7.5
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const clamped = Math.max(0, Math.min(1, progress))

  let offset = 0
  return (
    <div className={`diary-ring ${className}`.trim()} aria-hidden="true">
      <svg viewBox={`0 0 ${size} ${size}`} className="ring-svg">
        <circle className="ring-track" cx={size / 2} cy={size / 2} r={radius} strokeWidth={stroke} />
        {segments ? (
          segments.map((seg) => {
            const dash = circumference * seg.fraction
            const currentOffset = offset
            offset += dash
            return (
              <circle
                key={seg.label}
                className="ring-arc"
                cx={size / 2}
                cy={size / 2}
                r={radius}
                strokeWidth={stroke}
                stroke={seg.color}
                strokeDasharray={`${dash} ${circumference}`}
                strokeDashoffset={-currentOffset}
              />
            )
          })
        ) : clamped > 0 ? (
          <circle
            className="ring-arc"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={stroke}
            stroke={color}
            strokeLinecap="round"
            strokeDasharray={`${circumference * clamped} ${circumference}`}
          />
        ) : null}
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  )
}

export function DailyRhythm({ data, today, showCycle = true }) {
  const dates = new Map()
  const categories = [
    [data.weights, 'date', '体重'],
    [data.meals, 'date', '饮食'],
    [data.workouts.filter(item => item.completed), 'date', '运动'],
    ...(showCycle ? [[data.cycles, 'startDate', '周期']] : []),
  ]
  const totalTypes = categories.length
  for (const [entries, key, type] of categories) {
    for (const item of entries) {
      const day = item[key]
      if (!dates.has(day)) dates.set(day, new Set())
      dates.get(day).add(type)
    }
  }
  const logged = dates.get(today) ?? new Set()
  let streak = 0
  let cursor = dates.has(today) ? today : shiftDate(today, -1)
  while (dates.has(cursor)) { streak++; cursor = shiftDate(cursor, -1) }
  return <section className="card insight rhythm">
    <RingGauge progress={logged.size / totalTypes} color="var(--peach)">
      <strong>{logged.size}<small>/{totalTypes}</small></strong>
    </RingGauge>
    <div><span className="eyebrow">我的记录节奏</span><h3>今日已记录 {logged.size} 类</h3><p>{logged.size ? [...logged].join(' · ') : '从想记录的一项开始'}</p></div>
    <div className="streak"><Icon name="flame" size={18} /><span>连续记录 <b key={streak} className="metric-pop">{streak}</b> 天</span></div>
  </section>
}

export function MealBreakdown({ meals }) {
  const groups = Object.entries(mealTypeNames).map(([type, label], i) => ({ label, color: `var(--meal-${i})`, total: meals.filter(item => item.mealType === type).reduce((sum, item) => sum + mealCalories(item), 0) }))
  const total = groups.reduce((sum, item) => sum + item.total, 0)
  const segments = total > 0 ? groups.filter(item => item.total > 0).map(item => ({ ...item, fraction: item.total / total })) : []
  return <section className="card insight meal-insight">
    <RingGauge segments={segments}>
      <strong key={total} className="metric-pop">{total}<small>kcal</small></strong>
    </RingGauge>
    <div className="meal-insight-copy"><span className="eyebrow">当日饮食</span><h3>餐次热量分布</h3><p>{total ? '仅按当日已记录食物计算' : '暂无可展示的热量分布'}</p></div>
    <ul className="meal-legend">{groups.map(({label, color, total: kcal}) => <li key={label}><i style={{background: color}} /><span>{label}</span><b>{kcal} kcal</b></li>)}</ul>
  </section>
}

const weekdays = ['一','二','三','四','五','六','日']
export function WorkoutWeek({ selectedDate, workouts, onSelect }) {
  const day = selectedDate || todayISO()
  const start = shiftDate(day, -((fromISO(day).getDay() + 6) % 7))
  return <section className="card insight calendar-card workout-week-card">
    <div className="section-heading"><div><span className="eyebrow">{formatShortDate(start)}–{formatShortDate(shiftDate(start, 6))}</span><h3>周运动打卡</h3></div></div>
    <div className="calendar-grid">{weekdays.map((weekday, index) => {
      const date = shiftDate(start, index)
      const sessions = workouts.filter(item => item.date === date)
      const done = sessions.filter(item => item.completed).length
      return <button key={date} disabled={date > todayISO()} aria-pressed={date === selectedDate} aria-label={`${formatDate(date)}，完成 ${done} / ${sessions.length} 项`} className={done ? 'logged-day' : ''} onClick={() => onSelect(date)}><span>周{weekday}</span><b>{formatShortDate(date)}</b><small>{sessions.length ? `${done}/${sessions.length}` : '—'}</small></button>
    })}</div>
    <p>数字表示已完成／计划项数。选择日期查看当天记录。</p>
  </section>
}

export function CycleCalendar({ cycles }) {
  const today = todayISO()
  const [month, setMonth] = useState(today.slice(0, 7) + '-01')
  const date = fromISO(month)
  const offset = (date.getDay() + 6) % 7
  const adjacent = (amount) => toLocalISO(new Date(date.getFullYear(), date.getMonth() + amount, 1))
  const count = daysBetween(month, adjacent(1))
  const label = `${date.getFullYear()}年${date.getMonth() + 1}月`
  return <section className="card insight calendar-card cycle-calendar">
    <div className="section-heading"><div><span className="eyebrow">仅标记实际记录</span><h3>经期日历</h3></div><div className="month-nav"><button onClick={() => setMonth(adjacent(-1))} aria-label="上一月"><Icon name="left" size={16} /></button><strong aria-live="polite">{label}</strong><button disabled={adjacent(1) > today} onClick={() => setMonth(adjacent(1))} aria-label="下一月"><Icon name="right" size={16} /></button></div></div>
    <ol className="calendar-grid" aria-label={`${label}日历`}>
      {weekdays.map(day => <li className="weekday" key={day} aria-hidden="true">{day}</li>)}
      {Array.from({ length: offset }, (_, i) => <li key={`space${i}`} aria-hidden="true" />)}
      {Array.from({ length: count }, (_, i) => {
        const day = shiftDate(month, i)
        const logged = cycles.some(item => item.startDate <= day && day <= (item.endDate || today))
        return <li className={`${logged ? 'logged-day' : ''} ${day === today ? 'calendar-today' : ''}`} key={day} aria-current={day === today ? 'date' : undefined}><span>{i + 1}</span>{logged && <><i aria-hidden="true" /><span className="visually-hidden">，已记录</span></>}</li>
      })}
    </ol>
    <p>粉色圆点：已记录经期，不代表预测日期。</p>
  </section>
}
