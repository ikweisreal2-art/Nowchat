import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import Landing  from './pages/Landing'
import Login    from './pages/Login'
import Signup   from './pages/Signup'
import AppShell from './pages/AppShell'

export default function App() {
  const { user, loading } = useAuth()

  if (loading) return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)',
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: '50%',
        border: '3px solid rgba(34,211,122,0.2)',
        borderTopColor: 'var(--green)',
        animation: 'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )

  return (
    <Routes>
      <Route path="/"       element={<Landing />} />
      <Route path="/login"  element={user ? <Navigate to="/app" /> : <Login />} />
      <Route path="/signup" element={user ? <Navigate to="/app" /> : <Signup />} />
      <Route path="/app/*"  element={user ? <AppShell /> : <Navigate to="/login" />} />
    </Routes>
  )
}
