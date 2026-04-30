'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { login, isLoggedIn } from '@/lib/storage'

export default function AdminLogin() {
  const router = useRouter()
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isLoggedIn()) router.push('/admin/dashboard')
  }, [router])

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const ok = await login(user, pass)
    if (ok) {
      router.push('/admin/dashboard')
    } else {
      setError('Usuario o contraseña incorrectos')
      setLoading(false)
    }
  }

  return (
    <>
      <div className="bg-canvas" />
      <div className="grid-bg" />

      <div className="login-page">
        <div className="glass-card login-card animate-scale">
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>🔐</div>
            <div className="login-title">ADMIN PANEL</div>
            <div className="login-sub">PLAY NOVA · ACCESO RESTRINGIDO</div>
          </div>

          <form onSubmit={handleLogin}>
            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label className="form-label">Usuario</label>
              <input
                className="input-neon"
                type="text"
                placeholder="usuario"
                value={user}
                onChange={e => setUser(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '24px' }}>
              <label className="form-label">Contraseña</label>
              <input
                className="input-neon"
                type="password"
                placeholder="••••••••"
                value={pass}
                onChange={e => setPass(e.target.value)}
                required
              />
            </div>

            {error && (
              <div className="alert-banner alert-danger" style={{ marginBottom: '20px' }}>
                ⚠️ {error}
              </div>
            )}

            <button
              className="btn-neon"
              type="submit"
              disabled={loading}
              style={{ width: '100%', justifyContent: 'center', opacity: loading ? 0.7 : 1 }}
            >
              {loading ? 'VERIFICANDO...' : 'INGRESAR →'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '1px' }}>
            <a href="/" style={{ color: 'var(--text-dim)', textDecoration: 'none' }}>← VOLVER AL INICIO</a>
          </div>
        </div>
      </div>
    </>
  )
}
