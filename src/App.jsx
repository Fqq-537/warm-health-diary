import { useEffect, useRef, useState } from 'react'
import AppHeader from './components/AppHeader'
import AppNav from './components/AppNav'
import { Icon } from './components/Icons'
import { useHealthData } from './hooks/useHealthData'
import HomePage from './pages/HomePage'
import WeightPage from './pages/WeightPage'
import MealsPage from './pages/MealsPage'
import WorkoutPage from './pages/WorkoutPage'
import CyclePage from './pages/CyclePage'
import DataPage from './pages/DataPage'

const themeKey = 'warm-health-diary:theme'
function initialTheme() {
  try {
    const saved = localStorage.getItem(themeKey)
    if (saved === 'dark' || saved === 'light') return saved
  } catch { /* Preference storage may be unavailable. */ }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export default function App() {
  const [theme, setTheme] = useState(initialTheme)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#201d1a' : '#f7f4ee')
  }, [theme])
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try { localStorage.setItem(themeKey, next) } catch { /* Still apply for this session. */ }
  }
  const [page, setPage] = useState('home')
  const [toast, setToast] = useState('')
  const [toastVisible, setToastVisible] = useState(false)
  const toastTimer = useRef(null)
  const { data, actions, storageWarning } = useHealthData()

  const navigate = (next) => {
    setPage(next)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const notify = (message) => {
    setToast(message)
    setToastVisible(true)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToastVisible(false), 2600)
  }

  const shared = { data, actions, notify }
  const pages = {
    home: <HomePage data={data} onNavigate={navigate} />,
    weight: <WeightPage {...shared} />,
    meals: <MealsPage {...shared} />,
    workout: <WorkoutPage {...shared} />,
    cycle: <CyclePage {...shared} />,
    data: <DataPage {...shared} />,
  }

  return (
    <div className="app-shell">
      <AppNav page={page} onNavigate={navigate} onData={() => navigate('data')} />
      <div className="app-main">
        <AppHeader page={page} theme={theme} onTheme={toggleTheme} onData={() => navigate('data')} />
        {storageWarning && <div className="storage-warning"><Icon name="info" size={18} />{storageWarning}</div>}
        <main className="page-content"><div className="page-enter" key={page}>{pages[page] || pages.home}</div></main>
        <footer className="app-footer">暖暖健康日记 · 记录身体，也接纳自己 <span>健康信息仅供参考，不替代专业医疗建议</span></footer>
      </div>
      <div className={`toast ${toastVisible ? 'show' : ''}`} role="status" aria-hidden={!toastVisible}><Icon name="check" size={18} /><span>{toast}</span></div>
    </div>
  )
}
