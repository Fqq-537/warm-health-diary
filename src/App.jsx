import { useEffect, useRef, useState } from 'react'
import AppHeader from './components/AppHeader'
import AppNav from './components/AppNav'
import GenderGate from './components/GenderGate'
import { Icon } from './components/Icons'
import { useHealthData } from './hooks/useHealthData'
import HomePage from './pages/HomePage'
import WeightPage from './pages/WeightPage'
import MealsPage from './pages/MealsPage'
import WorkoutPage from './pages/WorkoutPage'
import CyclePage from './pages/CyclePage'
import DataPage from './pages/DataPage'

const themeKey = 'warm-health-diary:theme'
const genderKey = 'warm-health-diary:gender'

function initialTheme() {
  try {
    const saved = localStorage.getItem(themeKey)
    if (saved === 'dark' || saved === 'light') return saved
  } catch { /* Preference storage may be unavailable. */ }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function initialGender() {
  try {
    const saved = localStorage.getItem(genderKey)
    if (saved === 'female' || saved === 'male') return saved
  } catch { /* Preference storage may be unavailable. */ }
  return null
}

export default function App() {
  const [theme, setTheme] = useState(initialTheme)
  const [gender, setGender] = useState(initialGender)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#201d1a' : '#f7f4ee')
  }, [theme])

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try { localStorage.setItem(themeKey, next) } catch { /* Still apply for this session. */ }
  }

  const selectGender = (next) => {
    setGender(next)
    try { localStorage.setItem(genderKey, next) } catch { /* Still apply for this session. */ }
    if (next === 'male') {
      setPage((current) => (current === 'cycle' ? 'home' : current))
    }
  }

  const [page, setPage] = useState('home')
  const [toast, setToast] = useState('')
  const [toastVisible, setToastVisible] = useState(false)
  const toastTimer = useRef(null)
  const { data, actions, storageWarning } = useHealthData()

  const showCycle = gender !== 'male'

  const navigate = (next) => {
    if (next === 'cycle' && !showCycle) return
    setPage(next)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const notify = (message) => {
    setToast(message)
    setToastVisible(true)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToastVisible(false), 2600)
  }

  if (!gender) {
    return <GenderGate onSelect={selectGender} theme={theme} onTheme={toggleTheme} />
  }

  const shared = { data, actions, notify, showCycle, gender, onChangeGender: selectGender }
  const activePage = page === 'cycle' && !showCycle ? 'home' : page
  const pages = {
    home: <HomePage data={data} onNavigate={navigate} showCycle={showCycle} />,
    weight: <WeightPage {...shared} />,
    meals: <MealsPage {...shared} />,
    workout: <WorkoutPage {...shared} />,
    cycle: showCycle ? <CyclePage {...shared} /> : <HomePage data={data} onNavigate={navigate} showCycle={showCycle} />,
    data: <DataPage {...shared} />,
  }

  return (
    <div className="app-shell">
      <AppNav page={activePage} onNavigate={navigate} onData={() => navigate('data')} showCycle={showCycle} />
      <div className="app-main">
        <AppHeader page={activePage} theme={theme} onTheme={toggleTheme} onData={() => navigate('data')} />
        {storageWarning && <div className="storage-warning"><Icon name="info" size={18} />{storageWarning}</div>}
        <main className="page-content"><div className="page-enter" key={activePage}>{pages[activePage] || pages.home}</div></main>
        <footer className="app-footer">暖暖健康日记 · 记录身体，也接纳自己 <span>健康信息仅供参考，不替代专业医疗建议</span></footer>
      </div>
      <div className={`toast ${toastVisible ? 'show' : ''}`} role="status" aria-hidden={!toastVisible}><Icon name="check" size={18} /><span>{toast}</span></div>
    </div>
  )
}
