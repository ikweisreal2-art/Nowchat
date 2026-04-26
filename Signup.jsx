import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function Signup() {
  const { signUp, error } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)

  const handle = async (e) => {
    e.preventDefault()
    setLoading(true)
    const res = await signUp(form)
    setLoading(false)
    if (res.ok) navigate('/app')
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: 'var(--bg)', padding: 24,
    }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        <Link to="/" style={{
          fontFamily: 'var(--font-display)', fontSize: 28,
          letterSpacing: '0.06em', color: '#fff', display: 'block', marginBottom: 40,
        }}>Now<span style={{ color: 'var(--green)' }}>Chat</span></Link>

        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 40, letterSpacing: '0.02em', marginBottom: 8 }}>
          Create account
        </h1>
        <p style={{ color: 'var(--muted)', marginBottom: 36, fontSize: 15 }}>
          Join and stop scheduling calls
        </p>

        {error && (
          <div style={{
            padding: '12px 16px', borderRadius: 12, marginBottom: 20,
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
            color: '#f87171', fontSize: 13,
          }}>{error}</div>
        )}

        <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <input
            style={inputStyle}
            type="text" placeholder="Your name" required
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          />
          <input
            style={inputStyle}
            type="email" placeholder="Email" required
            value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
          />
          <input
            style={inputStyle}
            type="password" placeholder="Password (min 6 chars)" required minLength={6}
            value={form.password}
            onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
          />
          <button type="submit" disabled={loading} style={btnStyle(loading)}>
            {loading ? 'Creating account…' : 'Create Account →'}
          </button>
        </form>

        <p style={{ marginTop: 24, fontSize: 14, color: 'var(--muted)', textAlign: 'center' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--green)', fontWeight: 700 }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}

const inputStyle = {
  padding: '14px 18px', borderRadius: 14, fontSize: 15, outline: 'none',
  background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)',
  color: '#fff', width: '100%', transition: 'border-color 0.2s',
}

const btnStyle = (loading) => ({
  padding: '15px', borderRadius: 14, border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
  background: loading ? 'rgba(34,211,122,0.5)' : 'var(--green)',
  color: '#04060d', fontWeight: 800, fontSize: 15,
  marginTop: 6, transition: 'background 0.2s',
})
