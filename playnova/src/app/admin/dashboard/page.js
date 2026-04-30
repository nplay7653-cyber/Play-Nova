'use client'
import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  getAccounts, addAccount, updateAccount, deleteAccount, renewAccount,
  getDaysRemaining, getStatus, getServiceColor, getServiceEmoji,
  isLoggedIn, logout, getCurrentUser
} from '@/lib/storage'

const SERVICES = ['Netflix', 'Crunchyroll', 'HBO Max', 'Disney+', 'Canva']
const PLANS = {
  'Netflix': ['1 perfil', '5 perfiles'],
  'Crunchyroll': ['1 perfil', '5 perfiles'],
  'HBO Max': ['1 perfil', '5 perfiles'],
  'Disney+': ['1 perfil', '7 perfiles'],
  'Canva': ['1 usuario', 'Equipo'],
}

const EMPTY_FORM = {
  service: 'Netflix',
  plan: '1 perfil',
  email: '',
  password: '',
  profile: '',
  pin: '',
  clientName: '',
  clientPhone: '',
  notes: '',
}

function getDefaultExpiry() {
  const d = new Date()
  d.setDate(d.getDate() + 30)
  return d.toISOString().split('T')[0]
}

export default function AdminDashboard() {
  const router = useRouter()
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [expiryDate, setExpiryDate] = useState(getDefaultExpiry())
  const [search, setSearch] = useState('')
  const [filterService, setFilterService] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [view, setView] = useState('accounts')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null)
  const [showPass, setShowPass] = useState({})
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const loadAccounts = useCallback(async () => {
    setLoading(true)
    const data = await getAccounts()
    setAccounts(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    if (!isLoggedIn()) { router.push('/admin'); return }
    loadAccounts()
  }, [loadAccounts, router])

  const handleLogout = () => { logout(); router.push('/admin') }

  const openAdd = () => {
    setForm(EMPTY_FORM)
    setExpiryDate(getDefaultExpiry())
    setEditingId(null)
    setShowModal(true)
  }

  const openEdit = (acc) => {
    setForm({
      service: acc.service,
      plan: acc.plan,
      email: acc.email,
      password: acc.password,
      profile: acc.profile || '',
      pin: acc.pin || '',
      clientName: acc.clientName || '',
      clientPhone: acc.clientPhone || '',
      notes: acc.notes || '',
    })
    setExpiryDate(new Date(acc.expiresAt).toISOString().split('T')[0])
    setEditingId(acc.id)
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!form.email || !form.password || !form.clientName) {
      showToast('Email, contraseña y nombre del cliente son requeridos', 'error')
      return
    }
    setSaving(true)
    const data = { ...form, expiresAt: new Date(expiryDate + 'T23:59:59').toISOString() }
    if (editingId) {
      await updateAccount(editingId, data)
      showToast('Cuenta actualizada ✓')
    } else {
      await addAccount(data)
      showToast('Cuenta agregada ✓')
    }
    await loadAccounts()
    setSaving(false)
    setShowModal(false)
  }

  const handleDelete = async (id) => {
    await deleteAccount(id)
    setShowDeleteConfirm(null)
    await loadAccounts()
    showToast('Cuenta eliminada')
  }

  const handleRenew = async (id) => {
    await renewAccount(id)
    await loadAccounts()
    showToast('Renovada +30 días ✓')
  }

  const togglePass = (id) => setShowPass(p => ({ ...p, [id]: !p[id] }))

  const filtered = accounts.filter(a => {
    const matchSearch = !search ||
      a.email?.toLowerCase().includes(search.toLowerCase()) ||
      a.clientName?.toLowerCase().includes(search.toLowerCase()) ||
      a.service?.toLowerCase().includes(search.toLowerCase())
    const matchService = filterService === 'all' || a.service === filterService
    const status = getStatus(a.expiresAt)
    const matchStatus = filterStatus === 'all' ||
      (filterStatus === 'active' && status === 'active') ||
      (filterStatus === 'warning' && (status === 'warning' || status === 'critical')) ||
      (filterStatus === 'expired' && status === 'expired')
    return matchSearch && matchService && matchStatus
  })

  const total = accounts.length
  const active = accounts.filter(a => getStatus(a.expiresAt) === 'active').length
  const expiring = accounts.filter(a => ['warning', 'critical'].includes(getStatus(a.expiresAt))).length
  const expired = accounts.filter(a => getStatus(a.expiresAt) === 'expired').length
  const alertAccounts = accounts.filter(a => getDaysRemaining(a.expiresAt) <= 5)
    .sort((a, b) => getDaysRemaining(a.expiresAt) - getDaysRemaining(b.expiresAt))

  const StatusBadge = ({ expiresAt }) => {
    const days = getDaysRemaining(expiresAt)
    const status = getStatus(expiresAt)
    const percent = Math.max(0, Math.min(100, (days / 30) * 100))
    let dotClass = 'dot-active', label = `${days} días`, color = 'var(--primary)'
    if (status === 'expired') { dotClass = 'dot-expired'; label = 'VENCIDO'; color = 'var(--accent)' }
    else if (status === 'critical') { dotClass = 'dot-warning'; label = `⚠️ ${days} días`; color = '#ff6600' }
    else if (status === 'warning') { dotClass = 'dot-warning'; label = `${days} días`; color = '#ffaa00' }
    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'center', fontSize: '13px', fontWeight: 600, color }}>
          <span className={dotClass} />{label}
        </div>
        <div className="progress-bar" style={{ width: '80px' }}>
          <div className="progress-fill" style={{ width: `${percent}%`, background: color }} />
        </div>
      </div>
    )
  }

  const openWhatsApp = (phone, name, service) => {
    const msg = `Hola ${name}! Tu cuenta de ${service} está próxima a vencer. ¿Deseas renovarla?`
    window.open(`https://wa.me/51${phone?.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`, '_blank')
  }

  return (
    <>
      <div className="bg-canvas" />
      <div className="grid-bg" />

      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', top: '20px', right: '20px', zIndex: 9999,
          background: toast.type === 'error' ? 'var(--accent)' : 'var(--primary)',
          color: '#000', padding: '12px 24px', borderRadius: '8px',
          fontFamily: 'Orbitron', fontSize: '12px', fontWeight: 700,
          letterSpacing: '1px', boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
          animation: 'fadeInUp 0.3s ease'
        }}>
          {toast.msg}
        </div>
      )}

      <div className="admin-layout">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-logo">PLAY<span style={{ color: 'var(--accent)' }}>NOVA</span></div>
          <div style={{ fontSize: '10px', color: 'var(--text-dim)', letterSpacing: '2px', padding: '0 24px', marginTop: '-8px', marginBottom: '16px' }}>
            PANEL ADMIN · {getCurrentUser().toUpperCase()}
          </div>

          {[
            { id: 'accounts', icon: '📋', label: 'Cuentas' },
            { id: 'alerts', icon: '🔔', label: `Alertas ${alertAccounts.length > 0 ? `(${alertAccounts.length})` : ''}` },
            { id: 'stats', icon: '📊', label: 'Estadísticas' },
          ].map(item => (
            <button
              key={item.id}
              className={`sidebar-link ${view === item.id ? 'active' : ''}`}
              onClick={() => setView(item.id)}
            >
              <span>{item.icon}</span>{item.label}
            </button>
          ))}

          <div style={{ marginTop: 'auto', padding: '24px', borderTop: '1px solid rgba(0,255,135,0.1)', position: 'absolute', bottom: 0, left: 0, right: 0 }}>
            <a href="/" style={{ display: 'block', marginBottom: '12px' }}>
              <button className="sidebar-link" style={{ width: '100%' }}>
                <span>🌐</span> Ver Sitio
              </button>
            </a>
            <button className="sidebar-link" onClick={handleLogout} style={{ color: 'var(--accent)' }}>
              <span>🚪</span> Salir
            </button>
          </div>
        </aside>

        {/* Main */}
        <main className="admin-content">
          <div className="admin-header">
            <div>
              <div className="page-title">
                {view === 'accounts' && '📋 GESTIÓN DE CUENTAS'}
                {view === 'alerts' && '🔔 ALERTAS DE VENCIMIENTO'}
                {view === 'stats' && '📊 ESTADÍSTICAS'}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-dim)', marginTop: '4px' }}>
                {new Date().toLocaleDateString('es-PE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
            </div>
            {view === 'accounts' && (
              <button className="btn-neon" onClick={openAdd}>+ AGREGAR CUENTA</button>
            )}
          </div>

          {/* Loading */}
          {loading && (
            <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
              <div style={{ fontFamily: 'Orbitron', color: 'var(--primary)', letterSpacing: '3px', animation: 'pulse-bg 1.5s ease-in-out infinite' }}>
                CARGANDO...
              </div>
            </div>
          )}

          {/* STATS */}
          {!loading && view === 'stats' && (
            <>
              <div className="stats-grid">
                {[
                  { label: 'Total Cuentas', value: total, color: 'var(--primary)' },
                  { label: 'Activas', value: active, color: 'var(--primary)' },
                  { label: 'Por Vencer', value: expiring, color: '#ffaa00' },
                  { label: 'Vencidas', value: expired, color: 'var(--accent)' },
                ].map((s, i) => (
                  <div key={i} className="glass-card stat-card">
                    <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
                    <div className="stat-label">{s.label}</div>
                  </div>
                ))}
              </div>
              <div className="glass-card" style={{ padding: '28px' }}>
                <div style={{ fontFamily: 'Orbitron', fontSize: '13px', letterSpacing: '2px', color: 'var(--primary)', marginBottom: '20px' }}>
                  CUENTAS POR SERVICIO
                </div>
                {SERVICES.map(service => {
                  const count = accounts.filter(a => a.service === service).length
                  const pct = total > 0 ? (count / total) * 100 : 0
                  return (
                    <div key={service} style={{ marginBottom: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '14px', fontWeight: 600 }}>
                        <span>{getServiceEmoji(service)} {service}</span>
                        <span style={{ color: 'var(--primary)' }}>{count}</span>
                      </div>
                      <div className="progress-bar" style={{ height: '6px' }}>
                        <div className="progress-fill" style={{ width: `${pct}%`, background: 'var(--primary)' }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}

          {/* ALERTS */}
          {!loading && view === 'alerts' && (
            <div>
              {alertAccounts.length === 0 ? (
                <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>✅</div>
                  <div style={{ fontFamily: 'Orbitron', color: 'var(--primary)', letterSpacing: '2px' }}>TODO AL DÍA</div>
                  <div style={{ color: 'var(--text-dim)', marginTop: '8px' }}>No hay cuentas próximas a vencer</div>
                </div>
              ) : (
                alertAccounts.map(acc => {
                  const days = getDaysRemaining(acc.expiresAt)
                  const isCritical = days <= 2
                  const isExpired = days <= 0
                  return (
                    <div key={acc.id} className={`alert-banner ${isExpired || isCritical ? 'alert-danger' : 'alert-warning'}`} style={{ marginBottom: '12px', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '20px' }}>{getServiceEmoji(acc.service)}</span>
                        <div>
                          <div style={{ fontWeight: 700 }}>{acc.clientName} · {acc.service} ({acc.plan})</div>
                          <div style={{ fontSize: '12px', opacity: 0.8 }}>
                            {isExpired ? '⛔ VENCIDA' : `⏰ Vence en ${days} día${days !== 1 ? 's' : ''}`}
                            {acc.clientPhone && ` · ${acc.clientPhone}`}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                        {acc.clientPhone && (
                          <button className="action-btn action-btn-green" onClick={() => openWhatsApp(acc.clientPhone, acc.clientName, acc.service)}>💬 WA</button>
                        )}
                        <button className="action-btn action-btn-yellow" onClick={() => handleRenew(acc.id)}>🔄 Renovar</button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          )}

          {/* ACCOUNTS */}
          {!loading && view === 'accounts' && (
            <>
              <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
                <input
                  className="input-neon"
                  style={{ maxWidth: '260px' }}
                  placeholder="🔍 Buscar cliente, email..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
                <select className="input-neon" style={{ maxWidth: '160px' }} value={filterService} onChange={e => setFilterService(e.target.value)}>
                  <option value="all">Todos los servicios</option>
                  {SERVICES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <select className="input-neon" style={{ maxWidth: '160px' }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                  <option value="all">Todos los estados</option>
                  <option value="active">Activos</option>
                  <option value="warning">Por vencer</option>
                  <option value="expired">Vencidos</option>
                </select>
                <button className="action-btn action-btn-green" onClick={loadAccounts} title="Recargar">🔄 Recargar</button>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
                {[
                  { label: 'Total', val: total, c: 'var(--text-dim)' },
                  { label: 'Activos', val: active, c: 'var(--primary)' },
                  { label: 'Por vencer', val: expiring, c: '#ffaa00' },
                  { label: 'Vencidos', val: expired, c: 'var(--accent)' },
                ].map(s => (
                  <div key={s.label} className="glass-card" style={{ padding: '12px 20px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span style={{ fontFamily: 'Orbitron', fontWeight: 900, fontSize: '20px', color: s.c }}>{s.val}</span>
                    <span style={{ fontSize: '12px', color: 'var(--text-dim)', letterSpacing: '1px' }}>{s.label}</span>
                  </div>
                ))}
              </div>

              <div className="glass-card" style={{ overflow: 'auto' }}>
                {filtered.length === 0 ? (
                  <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-dim)' }}>
                    <div style={{ fontSize: '36px', marginBottom: '12px' }}>📭</div>
                    {accounts.length === 0 ? 'No hay cuentas. Agrega la primera.' : 'Sin resultados para los filtros aplicados.'}
                  </div>
                ) : (
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Cliente</th>
                        <th>Servicio</th>
                        <th>Email</th>
                        <th>Contraseña</th>
                        <th>Perfil / PIN</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map(acc => (
                        <tr key={acc.id}>
                          <td>
                            <div style={{ fontWeight: 700 }}>{acc.clientName}</div>
                            {acc.clientPhone && <div style={{ fontSize: '11px', color: 'var(--text-dim)' }}>{acc.clientPhone}</div>}
                          </td>
                          <td>
                            <span className={`badge badge-${getServiceColor(acc.service)}`}>
                              {getServiceEmoji(acc.service)} {acc.service}
                            </span>
                            <div style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '4px' }}>{acc.plan}</div>
                          </td>
                          <td style={{ fontSize: '13px', fontFamily: 'monospace' }}>{acc.email}</td>
                          <td style={{ fontFamily: 'monospace', fontSize: '13px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span>{showPass[acc.id] ? acc.password : '••••••••'}</span>
                              <button onClick={() => togglePass(acc.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-dim)', fontSize: '12px' }}>
                                {showPass[acc.id] ? '🙈' : '👁️'}
                              </button>
                            </div>
                          </td>
                          <td style={{ fontSize: '13px' }}>
                            <div>{acc.profile || '—'}</div>
                            {acc.pin && <div style={{ color: 'var(--text-dim)', fontSize: '11px' }}>PIN: {acc.pin}</div>}
                          </td>
                          <td><StatusBadge expiresAt={acc.expiresAt} /></td>
                          <td>
                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                              <button className="action-btn action-btn-green" onClick={() => openEdit(acc)}>✏️</button>
                              <button className="action-btn action-btn-yellow" onClick={() => handleRenew(acc.id)} title="Renovar 30 días">🔄</button>
                              {acc.clientPhone && (
                                <button className="action-btn action-btn-green" onClick={() => openWhatsApp(acc.clientPhone, acc.clientName, acc.service)} title="WhatsApp">💬</button>
                              )}
                              <button className="action-btn action-btn-red" onClick={() => setShowDeleteConfirm(acc.id)}>🗑️</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}
        </main>
      </div>

      {/* Modal Agregar/Editar */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-title">{editingId ? '✏️ EDITAR CUENTA' : '➕ NUEVA CUENTA'}</div>

            <div className="form-grid" style={{ marginBottom: '16px' }}>
              <div className="form-group">
                <label className="form-label">Servicio</label>
                <select className="input-neon" value={form.service} onChange={e => setForm(f => ({ ...f, service: e.target.value, plan: PLANS[e.target.value][0] }))}>
                  {SERVICES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Plan</label>
                <select className="input-neon" value={form.plan} onChange={e => setForm(f => ({ ...f, plan: e.target.value }))}>
                  {PLANS[form.service]?.map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
            </div>

            <div className="form-grid" style={{ marginBottom: '16px' }}>
              <div className="form-group">
                <label className="form-label">Nombre del cliente *</label>
                <input className="input-neon" placeholder="Juan Pérez" value={form.clientName} onChange={e => setForm(f => ({ ...f, clientName: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">WhatsApp del cliente</label>
                <input className="input-neon" placeholder="924 606 154" value={form.clientPhone} onChange={e => setForm(f => ({ ...f, clientPhone: e.target.value }))} />
              </div>
            </div>

            <div className="form-grid full" style={{ marginBottom: '16px' }}>
              <div className="form-group">
                <label className="form-label">Email de la cuenta *</label>
                <input className="input-neon" type="email" placeholder="cuenta@gmail.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
              </div>
            </div>

            <div className="form-grid" style={{ marginBottom: '16px' }}>
              <div className="form-group">
                <label className="form-label">Contraseña *</label>
                <input className="input-neon" placeholder="contraseña" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Nombre del perfil</label>
                <input className="input-neon" placeholder="Perfil 1" value={form.profile} onChange={e => setForm(f => ({ ...f, profile: e.target.value }))} />
              </div>
            </div>

            <div className="form-grid" style={{ marginBottom: '16px' }}>
              <div className="form-group">
                <label className="form-label">PIN del perfil</label>
                <input className="input-neon" placeholder="1234" maxLength={6} value={form.pin} onChange={e => setForm(f => ({ ...f, pin: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Fecha de vencimiento</label>
                <input className="input-neon" type="date" value={expiryDate} onChange={e => setExpiryDate(e.target.value)} />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '24px' }}>
              <label className="form-label">Notas adicionales</label>
              <input className="input-neon" placeholder="Observaciones..." value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button className="btn-neon" onClick={handleSave} disabled={saving} style={{ flex: 1, justifyContent: 'center', opacity: saving ? 0.7 : 1 }}>
                {saving ? 'GUARDANDO...' : (editingId ? 'GUARDAR CAMBIOS' : 'AGREGAR CUENTA')}
              </button>
              <button className="btn-neon btn-neon-accent" onClick={() => setShowModal(false)} style={{ padding: '14px 20px' }}>
                CANCELAR
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmar eliminación */}
      {showDeleteConfirm && (
        <div className="modal-overlay" onClick={() => setShowDeleteConfirm(null)}>
          <div className="modal" style={{ maxWidth: '380px', textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</div>
            <div className="modal-title" style={{ color: 'var(--accent)' }}>CONFIRMAR ELIMINACIÓN</div>
            <p style={{ color: 'var(--text-dim)', marginBottom: '28px', fontSize: '14px' }}>Esta acción no se puede deshacer.</p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button className="btn-neon btn-neon-accent" onClick={() => handleDelete(showDeleteConfirm)} style={{ flex: 1, justifyContent: 'center' }}>SÍ, ELIMINAR</button>
              <button className="btn-neon" onClick={() => setShowDeleteConfirm(null)} style={{ flex: 1, justifyContent: 'center' }}>CANCELAR</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
