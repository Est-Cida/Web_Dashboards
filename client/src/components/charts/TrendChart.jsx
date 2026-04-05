/**
 * TrendChart.jsx
 * Area chart — sequence submissions by year
 * Data comes from GET /api/sequences/by-year
 */
import React from 'react'
import { TrendingUp } from 'lucide-react'
import {
  ResponsiveContainer, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts'
import { useApi }        from '../../hooks/useApi.js'
import { api }           from '../../services/api.js'
import { ChartTooltip }  from '../ui/ChartTooltip.jsx'

export function TrendChart() {
  const { data, loading, error } = useApi(api.sequences.byYear, [])

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <TrendingUp size={14} />
          Sequence Submissions Over Time
        </div>
        <div className="card-badge mono">1970 → 2025</div>
      </div>

      {loading && (
        <div className="state-empty"><div className="spinner" /></div>
      )}

      {error && (
        <div className="state-error">⚠ {error}</div>
      )}

      {!loading && !error && data && (
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
            <defs>
              <linearGradient id="grad-trend" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="var(--accent-cyan)" stopOpacity={0.28} />
                <stop offset="95%" stopColor="var(--accent-cyan)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="2 4" />
            <XAxis
              dataKey="year"
              tick={{ fill: 'var(--text-muted)', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            />
            <YAxis
              tick={{ fill: 'var(--text-muted)', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            />
            <Tooltip content={<ChartTooltip />} />
            <Area
              type="monotone"
              dataKey="sequences"
              name="Sequences"
              stroke="var(--accent-cyan)"
              strokeWidth={2}
              fill="url(#grad-trend)"
              dot={{ fill: 'var(--accent-cyan)', r: 3, strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
