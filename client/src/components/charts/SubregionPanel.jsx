/**
 * SubregionPanel.jsx
 * Horizontal bar list — sequences by WHO subregion
 * Data from GET /api/sequences/by-subregion
 */
import React from 'react'
import { Globe } from 'lucide-react'
import { useApi } from '../../hooks/useApi.js'
import { api }    from '../../services/api.js'

const SUBREGION_COLORS = [
  'var(--accent-cyan)',
  'var(--accent-violet)',
  'var(--accent-orange)',
  'var(--accent-green)',
  'var(--accent-gold)',
]

export function SubregionPanel() {
  const { data, loading, error } = useApi(api.sequences.bySubregion, [])

  const max = data ? Math.max(...data.map(d => parseInt(d.sequences))) : 1

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title"><Globe size={14} />By Subregion</div>
      </div>

      {loading && <div className="state-empty"><div className="spinner" /></div>}
      {error   && <div className="state-error">⚠ {error}</div>}

      {!loading && !error && data && (
        <div className="subregion-list">
          {data.map((d, i) => (
            <div key={d.subregion} className="subregion-row">
              <div className="subregion-info">
                <div className="subregion-name">{d.subregion}</div>
                <div className="subregion-meta mono">{d.countries} countries</div>
              </div>
              <div className="subregion-bar-bg">
                <div
                  className="subregion-bar-fill"
                  style={{
                    width:      `${(parseInt(d.sequences) / max) * 100}%`,
                    background: SUBREGION_COLORS[i % SUBREGION_COLORS.length],
                  }}
                />
              </div>
              <div
                className="subregion-count mono"
                style={{ color: SUBREGION_COLORS[i % SUBREGION_COLORS.length] }}
              >
                {parseInt(d.sequences).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
