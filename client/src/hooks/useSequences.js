/**
 * useSequences — Manages filters, pagination and data for the sequence table
 */
import { useState, useEffect, useCallback } from 'react'
import { api } from '../services/api.js'

const DEFAULT_FILTERS = {
  search:    '',
  country:   '',
  variant:   '',
  subregion: '',
  year:      '',
  page:      1,
  limit:     50,
}

export function useSequences() {
  const [filters,    setFilters]    = useState(DEFAULT_FILTERS)
  const [data,       setData]       = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading,    setLoading]    = useState(true)
  const [error,      setError]      = useState(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await api.sequences.list(filters)
      setData(result.data)
      setPagination(result.pagination)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => { fetch() }, [fetch])

  const updateFilter = (key, value) =>
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }))

  const setPage = (page) =>
    setFilters(prev => ({ ...prev, page }))

  const resetFilters = () =>
    setFilters(DEFAULT_FILTERS)

  return {
    data, pagination, loading, error,
    filters, updateFilter, setPage, resetFilters,
    refetch: fetch,
  }
}
