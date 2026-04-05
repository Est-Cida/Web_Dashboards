/**
 * SequenceTable.jsx
 * Paginated, filterable data table for public."mpoxSequence"
 * Uses useSequences hook which talks to GET /api/sequences
 */
import React, { useEffect, useState } from 'react'
import { Database, Search, Filter, ChevronDown, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import { useSequences } from '../../hooks/useSequences.js'
import { api }          from '../../services/api.js'
import { CladeTag }     from '../ui/CladeTag.jsx'

export function SequenceTable() {
  const {
    data, pagination, loading, error,
    filters, updateFilter, setPage, resetFilters,
  } = useSequences()

  const [filterOpts, setFilterOpts] = useState({ countries: [], variants: [], subregions: [], years: [] })

  // Load dropdown options once
  useEffect(() => {
    api.sequences.filters()
      .then(r => setFilterOpts(r.data))
      .catch(() => {})
  }, [])

  return (
    <div className="card row-full">
      <div className="card-header">
        <div className="card-title">
          <Database size={14} />
          Sequence Database
          <span className="mono" style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 400 }}>
            public.mpoxSequence
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-bar" style={{ marginBottom: 'var(--space-3)' }}>
        {/* Search */}
        <div className="input-wrap" style={{ flex: 1, minWidth: 180 }}>
          <Search size={12} />
          <input
            className="input-field"
            placeholder="Search ID, country, variant…"
            value={filters.search}
            onChange={e => updateFilter('search', e.target.value)}
          />
        </div>

        {/* Country */}
        <div className="select-wrap">
          <Filter size={12} style={{ color: 'var(--text-muted)' }} />
          <select
            className="select-field"
            value={filters.country}
            onChange={e => updateFilter('country', e.target.value)}
          >
            <option value="">All Countries</option>
            {filterOpts.countries.map(c => <option key={c}>{c}</option>)}
          </select>
          <ChevronDown size={11} style={{ color: 'var(--text-muted)' }} />
        </div>

        {/* Variant */}
        <div className="select-wrap">
          <select
            className="select-field"
            value={filters.variant}
            onChange={e => updateFilter('variant', e.target.value)}
          >
            <option value="">All Variants</option>
            {filterOpts.variants.map(v => <option key={v}>{v}</option>)}
          </select>
          <ChevronDown size={11} style={{ color: 'var(--text-muted)' }} />
        </div>

        {/* Subregion */}
        <div className="select-wrap">
          <select
            className="select-field"
            value={filters.subregion}
            onChange={e => updateFilter('subregion', e.target.value)}
          >
            <option value="">All Subregions</option>
            {filterOpts.subregions.map(s => <option key={s}>{s}</option>)}
          </select>
          <ChevronDown size={11} style={{ color: 'var(--text-muted)' }} />
        </div>

        {/* Year */}
        <div className="select-wrap">
          <select
            className="select-field"
            value={filters.year}
            onChange={e => updateFilter('year', e.target.value)}
          >
            <option value="">All Years</option>
            {filterOpts.years.map(y => <option key={y}>{y}</option>)}
          </select>
          <ChevronDown size={11} style={{ color: 'var(--text-muted)' }} />
        </div>

        {/* Reset */}
        <button className="btn btn-ghost filter-reset" onClick={resetFilters}>
          <RotateCcw size={12} /> Reset
        </button>
      </div>

      {/* Table */}
      {loading && <div className="state-empty"><div className="spinner" /></div>}
      {error   && <div className="state-error">⚠ {error}</div>}

      {!loading && !error && (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>EPI Value</th>
                <th>Country</th>
                <th>Mpox Variant</th>
                <th>Subregion</th>
                <th>Collection Date</th>
                <th>Epi Week</th>
                <th>Epi Year</th>
              </tr>
            </thead>
            <tbody>
              {data.map(row => (
                <tr key={row.epi_value}>
                  <td className="col-epi">{row.epi_value}</td>
                  <td>{row.country}</td>
                  <td><CladeTag clade={row.mpox_variant} /></td>
                  <td className="col-sub">{row.afro_subregion}</td>
                  <td className="col-date">{row.collection_date?.slice(0, 10) ?? '—'}</td>
                  <td className="col-date">{row.epiweek ?? '—'}</td>
                  <td className="col-date">{row.epiyear ?? '—'}</td>
                </tr>
              ))}
              {data.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                    No records match the current filters
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer: count + pagination */}
      {pagination && (
        <div className="table-footer">
          <span>
            Showing {((pagination.page - 1) * pagination.limit) + 1}–
            {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
            {pagination.total.toLocaleString()} sequences ·
            DB: labdata · localhost:5432
          </span>

          <div className="pagination">
            <button
              className="page-btn"
              onClick={() => setPage(pagination.page - 1)}
              disabled={pagination.page <= 1}
            >
              <ChevronLeft size={14} />
            </button>

            <span className="page-info">
              {pagination.page} / {pagination.pages}
            </span>

            <button
              className="page-btn"
              onClick={() => setPage(pagination.page + 1)}
              disabled={pagination.page >= pagination.pages}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
