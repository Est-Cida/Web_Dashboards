/**
 * LineageChart.jsx
 * Stacked proportional bars — clade breakdown per country
 * Data from GET /api/sequences/lineage-by-country
 */
import React from 'react'
import { Dna } from 'lucide-react'
import { useApi }       from '../../hooks/useApi.js'
import { api }          from '../../services/api.js'
import { CLADE_COLORS } from '../ui/CladeTag.jsx'

function getColor(variant) {
  return CLADE_COLORS[variant] || 'var(--clade-other)'
}

/**
 * Transform flat rows into { country, bars: [{label, pct, color}] }
 */
function transformLineage(rows) {
  const map = new Map()

  rows.forEach(row => {
    if (!map.has(row.country)) map.set(row.country, [])
    map.get(row.country).push({
      label: row.mpox_variant,
      pct:   parseFloat(row.percentage),
      color: getColor(row.mpox_variant),
    })
  })

  return Array.from(map.entries()).map(([country, bars]) => ({ country, bars }))
}

export function LineageChart() {
  const { data, loading, error } = useApi(
    () => api.sequences.lineageByCountry(16),
    []
  )

  const countries = data ? transformLineage(data) : []

  // Unique clades for legend
  const uniqueClades = [...new Set(data?.map(r => r.mpox_variant) || [])]

  return (
    <div className="card row-full">
      <div className="card-header">
        <div className="card-title">
          <Dna size={14} />
          Mpox Clades &amp; Lineages by Country
        </div>
        <div className="card-badge mono">Proportional · Top 16 countries</div>
      </div>

      {loading && <div className="state-empty"><div className="spinner" /></div>}
      {error   && <div className="state-error">⚠ {error}</div>}

      {!loading && !error && (
        <>
          <div className="lineage-grid">
            {countries.map(({ country, bars }) => (
              <div key={country} className="lineage-row">
                <div className="lineage-country">{country}</div>
                <div className="lineage-bars">
                  {bars.map((b, i) => (
                    <div
                      key={i}
                      className="lineage-bar"
                      style={{ width: `${b.pct}%`, background: b.color }}
                      title={`${b.label}: ${b.pct}%`}
                    >
                      {b.pct > 11 && (
                        <span className="lineage-bar-label">{b.label}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="lineage-legend">
            {uniqueClades.map(clade => (
              <div key={clade} className="lineage-legend-item">
                <span
                  className="lineage-legend-swatch"
                  style={{ background: getColor(clade) }}
                />
                <span className="lineage-legend-label">{clade}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
