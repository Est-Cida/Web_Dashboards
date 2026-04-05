/**
 * CountryBarChart.jsx
 * Horizontal bar chart — top countries by sequence count
 * Data from GET /api/sequences/by-country
 */
import React from 'react'
import { Globe } from 'lucide-react'
import {
  ResponsiveContainer, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Cell,
} from 'recharts'
import { useApi }       from '../../hooks/useApi.js'
import { api }          from '../../services/api.js'
import { ChartTooltip } from '../ui/ChartTooltip.jsx'

export function CountryBarChart() {
  const { data, loading, error } = useApi(
    () => api.sequences.byCountry(10),
    []
  )

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title"><Globe size={14} />Sequences by Country</div>
        <div className="card-badge mono">Top 10</div>
      </div>

      {loading && <div className="state-empty"><div className="spinner" /></div>}
      {error   && <div className="state-error">⚠ {error}</div>}

      {!loading && !error && data && (
        <ResponsiveContainer width="100%" height={210}>
          <BarChart data={data} margin={{ top: 5, right: 8, left: -22, bottom: 5 }}>
            <CartesianGrid strokeDasharray="2 4" vertical={false} />
            <XAxis
              dataKey="country"
              tick={{ fill: 'var(--text-muted)', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            />
            <YAxis
              tick={{ fill: 'var(--text-muted)', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            />
            <Tooltip content={<ChartTooltip />} />
            <Bar dataKey="sequences" name="Sequences" radius={[3, 3, 0, 0]}>
              {data.map((_, i) => (
                <Cell
                  key={i}
                  fill={`hsl(${195 + i * 10}, 75%, ${56 - i * 2}%)`}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
