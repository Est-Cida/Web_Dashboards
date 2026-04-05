/**
 * Dashboard.jsx
 * Main page — assembles all chart/table sections
 * KPI data from GET /api/sequences/stats
 */
import React from 'react'
import { Globe, Dna, Database, Activity } from 'lucide-react'
import { useApi }           from '../hooks/useApi.js'
import { api }              from '../services/api.js'
import { KpiCard }          from '../components/ui/KpiCard.jsx'
import { TrendChart }       from '../components/charts/TrendChart.jsx'
import { CladeDonut }       from '../components/charts/CladeDonut.jsx'
import { CountryBarChart }  from '../components/charts/CountryBarChart.jsx'
import { SubregionPanel }   from '../components/charts/SubregionPanel.jsx'
import { LineageChart }     from '../components/charts/LineageChart.jsx'
import { SequenceTable }    from '../components/table/SequenceTable.jsx'

const KPI_CONFIG = [
  {
    key:   'total_countries',
    icon:  Globe,
    label: 'Total Countries',
    sub:   '5 WHO subregions',
    color: 'var(--accent-cyan)',
    delay: 0,
  },
  {
    key:   'total_variants',
    icon:  Dna,
    label: 'Total Variants',
    sub:   '4 active clades in 2024',
    color: 'var(--accent-violet)',
    delay: 80,
  },
  {
    key:   'total_sequences',
    icon:  Database,
    label: 'Total Sequences',
    sub:   'GISAID database',
    color: 'var(--accent-orange)',
    delay: 160,
    format: v => parseInt(v).toLocaleString(),
  },
  {
    key:   'latest_date',
    icon:  Activity,
    label: 'Latest Sample',
    sub:   'Most recent sequence',
    color: 'var(--accent-gold)',
    delay: 240,
    format: v => v ? new Date(v).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : '—',
  },
]

export function Dashboard() {
  const { data: stats, loading: statsLoading } = useApi(api.sequences.stats, [])

  return (
    <>
      {/* KPI row */}
      <div className="kpi-row">
        {KPI_CONFIG.map(({ key, icon, label, sub, color, delay, format }) => (
          <KpiCard
            key={key}
            icon={icon}
            label={label}
            sub={sub}
            color={color}
            delay={delay}
            loading={statsLoading}
            value={
              stats
                ? format
                  ? format(stats[key])
                  : String(stats[key])
                : '—'
            }
          />
        ))}
      </div>

      {/* Row 1: Trend (wide) + Clade donut */}
      <div className="row-2col">
        <TrendChart />
        <CladeDonut />
      </div>

      {/* Row 2: Country bar (wide) + Subregion panel */}
      <div className="row-2col">
        <CountryBarChart />
        <SubregionPanel />
      </div>

      {/* Sequence table - full width */}
      <SequenceTable />

      {/* Lineage chart - full width */}
      <LineageChart />
    </>
  )
}
