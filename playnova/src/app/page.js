'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'

const PRODUCTS = [
  { service: 'Netflix', plan: '1 perfil', price: 'S/12', emoji: '🎬', color: 'netflix', featured: false },
  { service: 'Netflix', plan: '5 perfiles', price: 'S/48', emoji: '🎬', color: 'netflix', featured: true },
  { service: 'Crunchyroll', plan: '1 perfil', price: 'S/5', emoji: '🍥', color: 'crunchyroll', featured: false },
  { service: 'Crunchyroll', plan: '5 perfiles', price: 'S/15', emoji: '🍥', color: 'crunchyroll', featured: false },
  { service: 'HBO Max', plan: '1 perfil', price: 'S/6', emoji: '👑', color: 'hbo', featured: false },
  { service: 'HBO Max', plan: '5 perfiles', price: 'S/35', emoji: '👑', color: 'hbo', featured: false },
  { service: 'Disney+', plan: '1 perfil', price: 'S/10', emoji: '✨', color: 'disney', featured: false },
  { service: 'Disney+', plan: '7 perfiles', price: 'S/60', emoji: '✨', color: 'disney', featured: true },
]

const BENEFITS = [
  { icon: '⚡', title: 'ENTREGA INMEDIATA', desc: 'Recibe tus credenciales al instante por WhatsApp, sin esperas.' },
  { icon: '🔒', title: 'CUENTAS VERIFICADAS', desc: 'Todas las cuentas son verificadas antes de entregarse.' },
  { icon: '🔄', title: 'RENOVACIÓN FÁCIL', desc: 'Renueva tu cuenta con un solo mensaje a nuestro WhatsApp.' },
  { icon: '💬', title: 'SOPORTE 24/7', desc: 'Estamos disponibles para resolver cualquier problema.' },
  { icon: '💰', title: 'MEJOR PRECIO', desc: 'Los precios más competitivos del mercado peruano.' },
  { icon: '🛡️', title: 'GARANTÍA', desc: 'Si tu cuenta falla, te la reponemos sin costo adicional.' },
]

const WA_NUMBER = '51924606154'
const WA_URL = `https://wa.me/${WA_NUMBER}?text=Hola!%20Quiero%20comprar%20una%20cuenta%20premium%20%F0%9F%8E%AC`

export default function LandingPage() {
  const [scrollY, setScrollY] = useState(0)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setVisible(true)
    const handleScroll = () => setScrollY(window.scrollY)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleBuy = (product) => {
    const msg = `Hola! Quiero comprar:\n🎯 Servicio: ${product.service}\n📋 Plan: ${product.plan}\n💰 Precio: ${product.price}/mes`
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank')
  }

  return (
    <>
      {/* Backgrounds */}
      <div className="bg-canvas" />
      <div className="grid-bg" />

      {/* Floating particles */}
      {[...Array(12)].map((_, i) => (
        <div
          key={i}
          className="particle"
          style={{
            left: `${(i * 8.3) % 100}%`,
            animationDuration: `${8 + (i % 5) * 2}s`,
            animationDelay: `${(i * 1.2) % 6}s`,
            opacity: 0.6 + (i % 3) * 0.2,
            width: i % 3 === 0 ? '3px' : '2px',
            height: i % 3 === 0 ? '3px' : '2px',
          }}
        />
      ))}

      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">PLAY<span>NOVA</span></div>
        <ul className="nav-links">
          <li><a href="#servicios">Servicios</a></li>
          <li><a href="#beneficios">Beneficios</a></li>
          <li><a href="#contacto">Contacto</a></li>
        </ul>
        <a href={WA_URL} target="_blank" rel="noopener noreferrer">
          <button className="btn-neon" style={{ padding: '10px 20px', fontSize: '11px' }}>
            COMPRAR AHORA
          </button>
        </a>
      </nav>

      {/* Hero */}
      <section className="hero">
        <div style={{ opacity: visible ? 1 : 0, transition: 'opacity 0.8s ease' }}>
          {/* 3D Cube */}
          <div className="scene-3d animate-float">
            <div className="cube">
              <div className="cube-face front">NETFLIX</div>
              <div className="cube-face back">HBO MAX</div>
              <div className="cube-face left">DISNEY+</div>
              <div className="cube-face right">PRIME</div>
              <div className="cube-face top">PLAY</div>
              <div className="cube-face bottom">NOVA</div>
            </div>
          </div>

          <h1 className="hero-title animate-fade-up animate-text-glow" style={{ animationDelay: '0.1s' }}>
            PLAY<br />NOVA
          </h1>
          <p className="hero-sub animate-fade-up" style={{ animationDelay: '0.3s' }}>
            Cuentas premium de streaming al mejor precio del Perú.<br />
            Netflix · HBO Max · Disney+ · Crunchyroll
          </p>

          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap', animationDelay: '0.5s' }} className="animate-fade-up">
            <a href={WA_URL} target="_blank" rel="noopener noreferrer">
              <button className="btn-neon" style={{ fontSize: '14px' }}>
                💬 PEDIR POR WHATSAPP
              </button>
            </a>
            <a href="#servicios">
              <button className="btn-neon btn-neon-accent" style={{ fontSize: '14px' }}>
                VER PRECIOS
              </button>
            </a>
          </div>

          {/* Floating service pills */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '48px', flexWrap: 'wrap' }}>
            {['🎬 Netflix', '👑 HBO Max', '✨ Disney+', '🍥 Crunchyroll'].map((s, i) => (
              <div
                key={s}
                className="glass-card"
                style={{
                  padding: '8px 18px',
                  fontSize: '13px',
                  fontWeight: 600,
                  letterSpacing: '1px',
                  animation: `fadeInUp 0.6s ease ${0.6 + i * 0.1}s both`,
                }}
              >
                {s}
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="neon-divider" />

      {/* Services Section */}
      <section className="section" id="servicios">
        <h2 className="section-title">
          NUESTROS <span style={{ color: 'var(--primary)' }}>SERVICIOS</span>
        </h2>
        <p className="section-subtitle">Precios en Soles · Entrega inmediata por WhatsApp</p>

        <div className="pricing-grid">
          {PRODUCTS.map((p, i) => (
            <div
              key={i}
              className={`glass-card pricing-card card-3d ${p.featured ? 'featured' : ''}`}
              style={{ animation: `fadeInUp 0.6s ease ${i * 0.08}s both` }}
            >
              <div className="service-icon">{p.emoji}</div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
                <span className={`badge badge-${p.color}`}>{p.service}</span>
              </div>
              <div className="service-plan">{p.plan}</div>
              <div className="service-price">{p.price}<span>/mes</span></div>

              <div style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', gap: '6px', flexDirection: 'column', fontSize: '12px', color: 'var(--text-dim)' }}>
                  <span>✓ Acceso completo</span>
                  <span>✓ Soporte inmediato</span>
                  <span>✓ Garantía incluida</span>
                </div>
              </div>

              <button className="btn-neon" onClick={() => handleBuy(p)} style={{ width: '100%', justifyContent: 'center', fontSize: '11px' }}>
                COMPRAR
              </button>
            </div>
          ))}
        </div>
      </section>

      <div className="neon-divider" />

      {/* Benefits */}
      <section className="section" id="beneficios">
        <h2 className="section-title">
          ¿POR QUÉ <span style={{ color: 'var(--primary)' }}>ELEGIRNOS?</span>
        </h2>
        <p className="section-subtitle">Más de 500 clientes satisfechos en todo el Perú</p>

        <div className="benefits-grid">
          {BENEFITS.map((b, i) => (
            <div key={i} className="glass-card benefit-card card-3d" style={{ animation: `fadeInUp 0.6s ease ${i * 0.1}s both` }}>
              <div className="benefit-icon">{b.icon}</div>
              <div>
                <div className="benefit-title">{b.title}</div>
                <div className="benefit-desc">{b.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="neon-divider" />

      {/* CTA Section */}
      <section className="section" id="contacto" style={{ textAlign: 'center' }}>
        <div className="glass-card" style={{ padding: '60px 40px', maxWidth: '700px', margin: '0 auto' }}>
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>💬</div>
          <h2 className="section-title" style={{ marginBottom: '16px' }}>
            ¿LISTO PARA <span style={{ color: 'var(--primary)' }}>EMPEZAR?</span>
          </h2>
          <p style={{ color: 'var(--text-dim)', fontSize: '16px', marginBottom: '32px', letterSpacing: '0.5px' }}>
            Escríbenos por WhatsApp y te asesoramos en menos de 5 minutos.<br />
            Atención todos los días.
          </p>
          <a href={WA_URL} target="_blank" rel="noopener noreferrer">
            <button className="btn-neon animate-glow" style={{ fontSize: '15px', padding: '18px 48px' }}>
              📱 +51 924 606 154
            </button>
          </a>
          <div style={{ marginTop: '24px', fontSize: '12px', color: 'var(--text-dim)', letterSpacing: '1px' }}>
            LUNES A DOMINGO · RESPUESTA EN MINUTOS
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ textAlign: 'center', padding: '40px', borderTop: '1px solid rgba(0,255,135,0.1)', color: 'var(--text-dim)', fontSize: '12px', letterSpacing: '1px', position: 'relative', zIndex: 1 }}>
        <div className="logo" style={{ fontSize: '16px', marginBottom: '12px' }}>PLAY<span>NOVA</span></div>
        <p>© 2024 Play Nova · Huancayo, Perú</p>
        <p style={{ marginTop: '8px' }}>
          <Link href="/admin" style={{ color: 'var(--text-dim)', textDecoration: 'none' }}>Admin</Link>
        </p>
      </footer>

      {/* WhatsApp floating button */}
      <a className="whatsapp-btn" href={WA_URL} target="_blank" rel="noopener noreferrer" title="Escríbenos por WhatsApp">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      </a>
    </>
  )
}
