/**
 * CladeDonut.jsx
 * Donut chart — variant/clade distribution
 * Data from GET /api/sequences/by-variant
 */
import React from 'react'
import { Dna } from 'lucide-react'
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip,
} from 'recharts'
import { useApi }      from '../../hooks/useApi.js'
import { api }         from '../../services/api.js'
import { CLADE_COLORS } from '../ui/CladeTag.jsx'

function getColor(variant, index) {
  if (CLADE_COLORS[variant]) return CLADE_COLORS[variant]
  // Derive a color for unlisted sub-lineages
  const fallbacks = ['#818cf8','#6366f1','#4f46e5','#4338ca','#3730a3']
  return fallbacks[index % fallbacks.length]
}

export function CladeDonut() {
  const { data, loading, error } = useApi(api.sequences.byVariant, [])

  // Normalise to percentages for the pie
  const chartData = (() => {
    if (!data) return []
    const total = data.reduce((s, r) => s + parseInt(r.sequences), 0)
    return data.map((r, i) => ({
      name:  r.mpox_variant,
      value: Math.round((r.sequences / total) * 100),
      color: getColor(r.mpox_variant, i),
    }))
  })()

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title"><Dna size={14} />Clade Distribution</div>
      </div>

      {loading && <div className="state-empty"><div className="spinner" /></div>}
      {error   && <div className="state-error">⚠ {error}</div>}

      {!loading && !error && (
        <>
          <ResponsiveContainer width="100%" height={155}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%" cy="50%"
                innerRadius={48} outerRadius={70}
                paddingAngle={3}
                dataKey="value"
              >
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip formatter={(v) => [`${v}%`, 'Share']} />
            </PieChart>
          </ResponsiveContainer>

          <div className="pie-legend">
            {chartData.map(d => (
              <div key={d.name} className="pie-legend-row">
                <span className="pie-legend-dot" style={{ background: d.color }} />
                <span className="pie-legend-name">{d.name}</span>
                <span className="pie-legend-value" style={{ color: d.color }}>{d.value}%</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
