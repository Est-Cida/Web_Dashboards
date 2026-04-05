/**
 * KpiCard.jsx
 * Summary statistic card with icon, value, label
 *
 * Props:
 *   icon    — Lucide icon component
 *   label   — metric name
 *   value   — display value (string)
 *   sub     — subtitle / context line
 *   color   — CSS color for icon bg + value
 *   delay   — animation-delay in ms
 *   loading — show skeleton when true
 */
import React from 'react'

export function KpiCard({ icon: Icon, label, value, sub, color, delay = 0, loading = false }) {
  return (
    <div className="kpi-card" style={{ animationDelay: `${delay}ms` }}>
      <div
        className="kpi-icon"
        style={{ background: `color-mix(in srgb, ${color} 18%, transparent)`, color }}
      >
        <Icon size={17} />
      </div>
      <div>
        {loading
          ? <div style={{ width: 80, height: 22, background: 'var(--bg-overlay)', borderRadius: 4 }} />
          : <div className="kpi-value" style={{ color }}>{value}</div>
        }
        <div className="kpi-label">{label}</div>
        <div className="kpi-sub">{sub}</div>
      </div>
    </div>
  )
}
