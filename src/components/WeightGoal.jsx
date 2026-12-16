import { useState } from 'react'
import { Icon } from './Icons'

const key = 'warm-health-diary:weight-goal'
function initialGoal() {
  try {
    const goal = JSON.parse(localStorage.getItem(key))
    return goal && Number.isFinite(goal.start) && Number.isFinite(goal.target) && goal.target > 0 && goal.target <= 300 ? goal : null
  } catch { return null }
}
export default function WeightGoal({ latest }) {
  const [goal, setGoal] = useState(initialGoal)
  const [target, setTarget] = useState(() => goal?.target ?? '')
  const [notice, setNotice] = useState('')
  const percent = latest && goal ? Math.round(100 * (goal.target === goal.start ? (latest.weightKg === goal.target ? 1 : 0) : Math.max(0, Math.min(1, (latest.weightKg - goal.start) / (goal.target - goal.start))))) : 0
  function update(next) {
    setGoal(next)
    try {
      if (next) localStorage.setItem(key, JSON.stringify(next))
      else localStorage.removeItem(key)
      setNotice(next ? '个人参考值已保存。' : '个人参考值已移除。')
    } catch { setNotice('浏览器无法保存，本次打开期间仍可使用。') }
  }
  return <section className="card insight goal-card">
    <div><span className="eyebrow">可选 · 仅供个人参考</span><h3>体重参考目标</h3><p>{latest ? '以设置目标时的最近记录为起点，不提供推荐体重。' : '添加一条体重记录后即可设置。'}</p></div>
    <form className="goal-form" onSubmit={event => { event.preventDefault(); if (latest) update({start: latest.weightKg, target: Number(target)}) }}>
      <label className="visually-hidden" htmlFor="weight-target">目标体重（kg）</label><input id="weight-target" type="number" step="0.1" min="1" max="300" value={target} onChange={event => setTarget(event.target.value)} disabled={!latest} placeholder="参考值（kg）" required />
      <button className="secondary-button" disabled={!latest}>保存目标</button>{goal && <button type="button" className="icon-text-button" aria-label="移除目标" onClick={() => {setTarget(''); update(null)}}><Icon name="trash" size={18} /></button>}
    </form>
    {goal && latest && <div className="goal-progress"><p>起点 {goal.start} kg · 参考值 {goal.target} kg <strong>{percent}%</strong></p><progress max="100" value={percent} aria-label="从起点到参考值的进度" /></div>}
    <span className="goal-status" role="status">{notice}</span>
  </section>
}
