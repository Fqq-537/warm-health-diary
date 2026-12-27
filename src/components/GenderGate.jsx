import { Brand } from './AppNav'
import { Icon } from './Icons'

export default function GenderGate({ onSelect, theme, onTheme }) {
  return (
    <div className="gender-gate">
      <div className="gender-gate-top">
        <button
          className="icon-text-button theme-button"
          onClick={onTheme}
          aria-label="深色模式"
          aria-pressed={theme === 'dark'}
          title={theme === 'dark' ? '切换浅色模式' : '切换深色模式'}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={19} />
        </button>
      </div>

      <main className="card gender-gate-card page-enter">
        <div className="gender-gate-brand">
          <Brand />
        </div>
        <span className="eyebrow">欢迎使用</span>
        <h1>先选择你的使用模式</h1>
        <p className="gender-gate-desc">
          我们会根据你的选择调整记录模块。选择后仍可随时在「数据管理」中切换。
        </p>

        <div className="gender-options" role="group" aria-label="选择性别模式">
          <button type="button" className="gender-option female" onClick={() => onSelect('female')}>
            <span className="round-icon rose"><Icon name="flower" size={22} /></span>
            <strong>我是女生</strong>
            <span>完整保留体重、饮食、运动与月经周期记录</span>
          </button>

          <button type="button" className="gender-option male" onClick={() => onSelect('male')}>
            <span className="round-icon sage"><Icon name="dumbbell" size={22} /></span>
            <strong>我是男生</strong>
            <span>专注体重、饮食与运动记录，不显示周期模块</span>
          </button>
        </div>

        <p className="gender-gate-note">
          <Icon name="info" size={15} />
          所有记录仅保存在当前浏览器，无需注册账号。
        </p>
      </main>
    </div>
  )
}
