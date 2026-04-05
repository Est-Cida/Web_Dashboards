/**
 * ChartTooltip.jsx
 * Custom recharts tooltip with consistent dark styling
 */
import React from 'react'

export function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-label">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="chart-tooltip-row">
          <span style={{ color: p.color }}>■</span>
          <span>
            {p.name}:{' '}
            <strong style={{ color: 'var(--text-primary)' }}>
              {typeof p.value === 'number' ? p.value.toLocaleString() : p.value}
            </strong>
          </span>
        </div>
      ))}
    </div>
  )
}
