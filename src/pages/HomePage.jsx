import { DailyRhythm } from '../components/DiaryInsights'
import TipCarousel from '../components/TipCarousel'
import TrendChart from '../components/TrendChart'
import EmptyState from '../components/EmptyState'
import { Icon } from '../components/Icons'
import { caloriesForDate, cycleStats, latestWeight, mealCalories, sortedWeights } from '../lib/calculations'
import { formatDate, greeting, todayISO } from '../lib/date'

export default function HomePage({ data, onNavigate, showCycle = true }) {
  const today = todayISO()
  const weight = latestWeight(data.weights)
  const todayMeals = data.meals.filter((item) => item.date === today)
  const todayWorkouts = data.workouts.filter((item) => item.date === today)
  const completed = todayWorkouts.filter((item) => item.completed).length
  const cycle = cycleStats(data.cycles)
  const recentWeights = sortedWeights(data.weights).slice(-7)

  const summaries = [
    { page: 'weight', icon: 'scale', label: '最近体重', value: weight ? weight.weightKg : '—', unit: 'kg', note: weight ? `${formatDate(weight.date)} 记录` : '记录第一次体重', tone: 'peach' },
    { page: 'meals', icon: 'flame', label: '今日摄入', value: caloriesForDate(data.meals, today), unit: 'kcal', note: `${todayMeals.length} 条饮食记录`, tone: 'cream' },
    { page: 'workout', icon: 'dumbbell', label: '今日运动', value: todayWorkouts.length ? `${completed}/${todayWorkouts.length}` : 0, unit: '项', note: completed ? '每一次活动都值得肯定' : '选择喜欢的方式动起来', tone: 'sage' },
    ...(showCycle ? [{ page: 'cycle', icon: 'flower', label: '周期状态', value: cycle.current ? `第 ${cycle.currentDay} 天` : (data.cycles.length ? '已记录' : '未记录'), unit: '', note: cycle.average ? `平均间隔约 ${cycle.average} 天` : `${data.cycles.length} 段周期记录`, tone: 'rose' }] : []),
  ]

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="hero-copy">
          <span className="eyebrow">{formatDate(today, true)} · {greeting()}</span>
          <h2>今天，<em>也好好照顾自己。</em></h2>
          <div className="quick-log" role="group" aria-label="快速记录">
            {summaries.map(({page, icon}) => (
              <button key={page} onClick={() => onNavigate(page)}>
                <Icon name={icon} size={17} />{{weight:'记体重', meals:'记饮食', workout:'记运动', cycle:'记周期'}[page]}
              </button>
            ))}
          </div>
        </div>
        <svg className="valley" viewBox="0 0 600 260" aria-hidden="true">
          <circle cx="390" cy="118" r="104" fill="#fff3d9"/><circle cx="390" cy="118" r="73" fill="#f6ae78"/>
          <path fill="#e9ab91" d="M0 260Q150 74 310 151T600 123V260Z"/>
          <path fill="#a6b69c" d="M70 260C280 250 374 66 600 108V260Z"/>
          <path fill="#688878" d="M155 260Q310 162 434 192T600 142V260Z"/>
          <path fill="#ffe5bc" d="M450 260Q290 223 427 184Q516 159 460 145Q542 157 446 190Q348 221 544 260Z"/>
          <path fill="none" stroke="#785847" strokeWidth="3" strokeLinecap="round" d="M245 77q12 -2 20 9q3 -13 17 -16M296 47q9 0 14 6q2 -9 13 -11"/>
        </svg>
      </section>

      <DailyRhythm data={data} today={today} showCycle={showCycle} />
      <section className={`summary-grid ${showCycle ? '' : 'cols-3'}`.trim()} aria-label="今日健康摘要">
        {summaries.map((item) => (
          <button className="summary-card" key={item.page} onClick={() => onNavigate(item.page)}>
            <span className={`summary-icon ${item.tone}`}><Icon name={item.icon} size={21} /></span>
            <span className="summary-label">{item.label}<Icon name="right" size={14} /></span>
            <strong>{item.value} <small>{item.unit}</small></strong>
            <span className="summary-note">{item.note}</span>
          </button>
        ))}
      </section>



      <div className="home-grid">
        <section className="card chart-card">
          <div className="section-heading">
            <div><span className="eyebrow">近 7 次记录</span><h3>体重趋势</h3></div>
            <button className="text-button" onClick={() => onNavigate('weight')}>全部记录 <Icon name="right" size={15} /></button>
          </div>
          {recentWeights.length ? <TrendChart weights={recentWeights} /> : <EmptyState icon="scale" title="还没有体重记录" text="先记录一次，之后就能看到自己的趋势。" />}
          <p className="chart-footnote"><Icon name="info" size={15} />日常波动很正常，我们只看长期趋势。</p>
        </section>

        <section className="card today-card">
          <div className="section-heading">
            <div><span className="eyebrow">今日节奏</span><h3>饮食与运动</h3></div>
          </div>
          <div className="today-section">
            <div className="mini-title"><span><Icon name="utensils" size={17} />今日饮食</span><button onClick={() => onNavigate('meals')}>去记录</button></div>
            {todayMeals.length ? (
              <div className="mini-meal-list">
                {todayMeals.slice(0, 3).map((meal) => <div key={meal.id}><span>{meal.foodName}<small>{meal.grams}g</small></span><strong>{mealCalories(meal)} kcal</strong></div>)}
                {todayMeals.length > 3 && <p>还有 {todayMeals.length - 3} 条记录</p>}
              </div>
            ) : <p className="muted">今天还没有饮食记录。</p>}
          </div>
          <div className="today-section workout-mini">
            <div className="mini-title"><span><Icon name="dumbbell" size={17} />今日运动</span><button onClick={() => onNavigate('workout')}>看计划</button></div>
            {todayWorkouts.length ? todayWorkouts.slice(0, 3).map((item) => (
              <div className="mini-workout" key={item.id}><span className={item.completed ? 'done' : ''}><Icon name="check" size={13} /></span><p className={item.completed ? 'completed' : ''}>{item.name}</p><small>{item.type === 'aerobic' ? `${item.minutes} 分钟` : `${item.sets} 组 × ${item.reps} 次`}</small></div>
            )) : <p className="muted">今天没有安排，可以好好休息。</p>}
          </div>
        </section>
      </div>
      <TipCarousel showCycle={showCycle} />
    </div>
  )
}
