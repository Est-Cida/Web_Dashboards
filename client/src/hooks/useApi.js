/**
 * useApi — Generic data-fetching hook
 * Wraps any async API function with loading / error / data state
 *
 * @param {() => Promise<{data: unknown}>} fetchFn  - API call to execute
 * @param {unknown[]} [deps=[]]                     - Re-fetch when these change
 *
 * @example
 *   const { data, loading, error, refetch } = useApi(api.sequences.stats, [])
 */
import { useState, useEffect, useCallback, useRef } from 'react'

export function useApi(fetchFn, deps = []) {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  // Avoid stale closure issues with a ref
  const fetchRef = useRef(fetchFn)
  fetchRef.current = fetchFn

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchRef.current()
      setData(result.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  useEffect(() => { load() }, [load])

  return { data, loading, error, refetch: load }
}
