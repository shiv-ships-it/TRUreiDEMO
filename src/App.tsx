import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ToastProvider } from './components/ui'
import AppLayout from './pages/AppLayout'
import Auth from './pages/Auth'
import Documents from './pages/Documents'
import Entries from './pages/Entries'
import Marketing from './pages/Marketing'
import Onboarding from './pages/Onboarding'
import Overview from './pages/Overview'
import Properties from './pages/Properties'
import Settings from './pages/Settings'
import { useStore } from './store'

function Onboard() {
  const { signedIn } = useStore()
  return signedIn ? <Onboarding /> : <Navigate to="/login" replace />
}

export default function App() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0)
  }, [pathname])

  return (
    <ToastProvider>
      <Routes>
        <Route path="/" element={<Marketing />} />
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/signup" element={<Auth mode="signup" />} />
        <Route path="/onboarding" element={<Onboard />} />
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview" element={<Overview />} />
          <Route path="properties" element={<Properties />} />
          <Route path="entries" element={<Entries />} />
          <Route path="documents" element={<Documents />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ToastProvider>
  )
}
