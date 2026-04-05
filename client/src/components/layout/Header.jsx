/**
 * Header.jsx
 * App header: branding, nav tabs, alert strip, live clock, DB status
 */
import React, { useState, useEffect } from 'react'
import { Dna, AlertTriangle, LayoutDashboard, Globe } from 'lucide-react'

const ACTIVE_VARIANTS = ['Clade Ib', 'Clade Ia', 'Clade IIb', 'Clade IIb F.2']

export function Header({ dbStatus, page, onPageChange }) {
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  return (
    <>
      <header className="header">
        {/* Brand */}
        <div className="header-brand">
          <div className="brand-icon">
            <Dna size={18} />
          </div>
          <div>
            <div className="brand-name">MPOX MONITOR</div>
            <div className="brand-sub">WHO African Region · GISAID</div>
          </div>
        </div>

        {/* Nav tabs */}
        <nav className="header-nav">
          <button
            className={`nav-tab${page === 'dashboard' ? ' nav-tab--active' : ''}`}
            onClick={() => onPageChange('dashboard')}
          >
            <LayoutDashboard size={11} />
            Dashboard
          </button>
          <button
            className={`nav-tab${page === 'map' ? ' nav-tab--active' : ''}`}
            onClick={() => onPageChange('map')}
          >
            <Globe size={11} />
            Map View
          </button>
        </nav>

        {/* Alert strip */}
        <div className="header-center">
          <div className="alert-strip">
            <AlertTriangle size={12} style={{ color: 'var(--accent-gold)', flexShrink: 0 }} />
            <span>2024 ACTIVE VARIANTS —</span>
            {ACTIVE_VARIANTS.map(v => (
              <span key={v} className="alert-variant">{v}</span>
            ))}
          </div>
        </div>

        {/* Right: live + clock */}
        <div className="header-right">
          <div className="live-badge">
            <span className="live-dot" />
            LIVE
          </div>
          <div className="header-clock mono">{time.toLocaleTimeString()}</div>
        </div>
      </header>

      {/* DB connection status bar */}
      <div className="db-status-bar">
        <span style={{ color: dbStatus === 'connected' ? 'var(--status-success)' : 'var(--status-error)' }}>
          ● {dbStatus === 'connected' ? 'DB Connected' : 'DB Unavailable'}
        </span>
        <span className="sep">·</span>
        <span>labdata @ localhost:5432</span>
        <span className="sep">·</span>
        <span>public.mpoxSequence</span>
        <span className="sep">·</span>
        <span>{time.toLocaleString()}</span>
      </div>
    </>
  )
}
