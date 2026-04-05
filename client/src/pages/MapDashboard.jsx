/**
 * MapDashboard.jsx
 * Africa map page: choropleth distribution, filter bar, KPI cards, country ranking
 */
import React, { useState, useMemo, useEffect } from 'react'
import {
  Globe, Dna, Database, Activity, Filter, RotateCcw, MapPin, Calendar, Layers,
} from 'lucide-react'
import { AfricaMap }  from '../components/map/AfricaMap.jsx'
import { KpiCard }    from '../components/ui/KpiCard.jsx'
import { CladeTag }   from '../components/ui/CladeTag.jsx'
import { useApi }     from '../hooks/useApi.js'
import { api }        from '../services/api.js'

// ── Filter bar ──────────────────────────────────────────────────────────────

function FilterBar({ filters, options, onChange, onReset, loading }) {
  return (
    <div className="map-filter-bar">
      <div className="map-filter-left">
        <Filter size={13} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
        <span className="map-filter-label">Filters</span>

        <div className="select-wrap">
          <Dna size={11} style={{ color: 'var(--text-muted)' }} />
          <select
            className="select-field"
            value={filters.variant}
            onChange={e => onChange('variant', e.target.value)}
          >
            <option value="">All Variants</option>
            {options.variants.map(v => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
        </div>

        <div className="select-wrap">
          <Calendar size={11} style={{ color: 'var(--text-muted)' }} />
          <select
            className="select-field"
            value={filters.year}
            onChange={e => onChange('year', e.target.value)}
          >
            <option value="">All Years</option>
            {options.years.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>

        <div className="select-wrap">
          <Layers size={11} style={{ color: 'var(--text-muted)' }} />
          <select
            className="select-field"
            value={filters.subregion}
            onChange={e => onChange('subregion', e.target.value)}
          >
            <option value="">All Subregions</option>
            {options.subregions.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="map-filter-right">
        {loading && <div className="spinner" style={{ width: 14, height: 14 }} />}
        <button className="btn btn-ghost" onClick={onReset}>
          <RotateCcw size={11} /> Reset
        </button>
      </div>
    </div>
  )
}

// ── Country ranking sidebar ─────────────────────────────────────────────────

function CountryRankList({ data, maxCount, selectedCountry, onSelect }) {
  return (
    <div className="map-rank-list">
      {data.length === 0 && (
        <div className="state-empty">No data for selected filters</div>
      )}
      {data.map((row, i) => {
        const pct = maxCount > 0 ? (parseInt(row.sequences) / maxCount) * 100 : 0
        const isSelected = selectedCountry === row.country
        return (
          <button
            key={row.country}
            className={`map-rank-item${isSelected ? ' map-rank-item--active' : ''}`}
            onClick={() => onSelect(isSelected ? null : row.country)}
          >
            <span className="map-rank-index">{i + 1}</span>
            <div className="map-rank-info">
              <div className="map-rank-name">{row.country}</div>
              <div className="map-rank-bar-wrap">
                <div className="map-rank-bar" style={{ width: `${pct}%` }} />
              </div>
            </div>
            <div className="map-rank-meta">
              <span className="map-rank-count">{parseInt(row.sequences).toLocaleString()}</span>
              {row.variant_count > 0 && (
                <span className="map-rank-variants">{row.variant_count}v</span>
              )}
            </div>
          </button>
        )
      })}
    </div>
  )
}

// ── Subregion breakdown ────────────────────────────────────────────────────

function SubregionBreakdown({ data }) {
  const bySubregion = useMemo(() => {
    const m = {}
    data.forEach(row => {
      const sub = row.afro_subregion || 'Unknown'
      if (!m[sub]) m[sub] = 0
      m[sub] += parseInt(row.sequences)
    })
    const total = Object.values(m).reduce((a, b) => a + b, 0)
    return Object.entries(m)
      .sort((a, b) => b[1] - a[1])
      .map(([sub, count]) => ({ sub, count, pct: total ? (count / total * 100) : 0 }))
  }, [data])

  if (bySubregion.length === 0) return null

  return (
    <div className="map-subregion-box">
      <div className="map-subregion-title">By Subregion</div>
      {bySubregion.map(({ sub, count, pct }) => (
        <div key={sub} className="map-subregion-row">
          <span className="map-subregion-name">{sub}</span>
          <div className="map-subregion-bar-wrap">
            <div className="map-subregion-bar" style={{ width: `${pct}%` }} />
          </div>
          <span className="map-subregion-count">{count.toLocaleString()}</span>
        </div>
      ))}
    </div>
  )
}

// ── Selected country detail panel ───────────────────────────────────────────

function CountryDetail({ country, data }) {
  const row = data.find(r => r.country === country)
  if (!row) return null
  return (
    <div className="map-detail-panel">
      <div className="map-detail-header">
        <MapPin size={12} style={{ color: 'var(--accent-cyan)' }} />
        <span>{row.country}</span>
        {row.afro_subregion && (
          <span className="map-detail-sub">{row.afro_subregion}</span>
        )}
      </div>
      <div className="map-detail-stats">
        <div className="map-detail-stat">
          <div className="map-detail-val">{parseInt(row.sequences).toLocaleString()}</div>
          <div className="map-detail-key">Sequences</div>
        </div>
        <div className="map-detail-stat">
          <div className="map-detail-val">{row.variant_count}</div>
          <div className="map-detail-key">Variants</div>
        </div>
        <div className="map-detail-stat">
          <div className="map-detail-val">
            {row.latest_date ? new Date(row.latest_date).getFullYear() : '—'}
          </div>
          <div className="map-detail-key">Latest</div>
        </div>
      </div>
    </div>
  )
}

// ── Main page ────────────────────────────────────────────────────────────────

const EMPTY_OPTIONS = { variants: [], years: [], subregions: [] }
const INIT_FILTERS  = { variant: '', year: '', subregion: '' }

export function MapDashboard() {
  const [filters, setFilters]               = useState(INIT_FILTERS)
  const [selectedCountry, setSelectedCountry] = useState(null)
  const [appliedFilters, setAppliedFilters] = useState(INIT_FILTERS)

  // Debounce filter application
  useEffect(() => {
    const t = setTimeout(() => setAppliedFilters(filters), 300)
    return () => clearTimeout(t)
  }, [filters])

  const fetchMapData = useMemo(
    () => () => api.sequences.mapData(appliedFilters),
    [appliedFilters],
  )
  const fetchFilters = useMemo(() => () => api.sequences.filters(), [])

  const { data: rawMap,  loading: mapLoading  } = useApi(fetchMapData, [appliedFilters])
  const { data: rawOpts, loading: optsLoading } = useApi(fetchFilters, [])

  const mapData = rawMap  ?? []
  const options = rawOpts ?? EMPTY_OPTIONS

  // Derived KPI values from map data
  const kpis = useMemo(() => {
    const total    = mapData.reduce((s, r) => s + parseInt(r.sequences), 0)
    const countries = mapData.length
    const subregions = new Set(mapData.map(r => r.afro_subregion).filter(Boolean)).size
    const latest = mapData.reduce((best, r) => {
      if (!r.latest_date) return best
      return !best || r.latest_date > best ? r.latest_date : best
    }, null)
    return { total, countries, subregions, latest }
  }, [mapData])

  const maxCount = mapData.length > 0 ? parseInt(mapData[0].sequences) : 0

  function handleFilterChange(key, val) {
    setFilters(prev => ({ ...prev, [key]: val }))
    setSelectedCountry(null)
  }

  function handleReset() {
    setFilters(INIT_FILTERS)
    setSelectedCountry(null)
  }

  const activeFilterCount = Object.values(filters).filter(Boolean).length

  return (
    <div className="map-dashboard">
      {/* Filter bar */}
      <FilterBar
        filters={filters}
        options={options}
        onChange={handleFilterChange}
        onReset={handleReset}
        loading={mapLoading}
      />

      {/* KPI row */}
      <div className="map-kpi-row">
        <KpiCard
          icon={Database}
          label="Sequences"
          value={mapLoading ? '—' : kpis.total.toLocaleString()}
          sub={activeFilterCount ? `${activeFilterCount} filter${activeFilterCount > 1 ? 's' : ''} active` : 'all time'}
          color="var(--accent-cyan)"
          delay={0}
        />
        <KpiCard
          icon={Globe}
          label="Countries"
          value={mapLoading ? '—' : kpis.countries}
          sub="with sequence data"
          color="var(--accent-green)"
          delay={60}
        />
        <KpiCard
          icon={Layers}
          label="Subregions"
          value={mapLoading ? '—' : kpis.subregions}
          sub="WHO AFRO subregions"
          color="var(--accent-violet)"
          delay={120}
        />
        <KpiCard
          icon={Activity}
          label="Latest"
          value={mapLoading || !kpis.latest ? '—' : new Date(kpis.latest).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
          sub="most recent sample"
          color="var(--accent-gold)"
          delay={180}
        />
      </div>

      {/* Map + sidebar */}
      <div className="map-body">
        {/* Left: map */}
        <div className="card map-card">
          <div className="card-header">
            <div className="card-title">
              <Globe size={13} />
              African Region · Mpox Sequence Distribution
            </div>
            {activeFilterCount > 0 && (
              <span className="card-badge" style={{ color: 'var(--accent-cyan)' }}>
                {activeFilterCount} filter{activeFilterCount > 1 ? 's' : ''} applied
              </span>
            )}
          </div>

          {mapLoading && mapData.length === 0 ? (
            <div className="state-empty" style={{ minHeight: 400 }}>
              <div className="spinner" />
              Loading map data…
            </div>
          ) : (
            <AfricaMap
              data={mapData}
              onCountryClick={setSelectedCountry}
              selectedCountry={selectedCountry}
            />
          )}
        </div>

        {/* Right: sidebar */}
        <div className="map-sidebar">
          {/* Selected country detail */}
          {selectedCountry && (
            <CountryDetail country={selectedCountry} data={mapData} />
          )}

          {/* Country ranking */}
          <div className="card map-rank-card">
            <div className="card-header">
              <div className="card-title">
                <MapPin size={13} />
                Country Ranking
              </div>
              <span className="card-badge">{mapData.length} countries</span>
            </div>
            <CountryRankList
              data={mapData}
              maxCount={maxCount}
              selectedCountry={selectedCountry}
              onSelect={setSelectedCountry}
            />
          </div>

          {/* Subregion breakdown */}
          {mapData.length > 0 && (
            <div className="card">
              <div className="card-header">
                <div className="card-title">
                  <Layers size={13} />
                  Subregion Breakdown
                </div>
              </div>
              <SubregionBreakdown data={mapData} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
