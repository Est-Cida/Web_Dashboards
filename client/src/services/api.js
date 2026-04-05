/**
 * API Service
 * Centralised fetch wrapper for all backend endpoints.
 * Uses VITE_API_URL from .env (default: http://localhost:3001/api)
 */

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

/**
 * Generic fetch helper — throws on non-2xx responses
 * @param {string} path
 * @param {RequestInit} [opts]
 */
async function apiFetch(path, opts = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  })

  const json = await res.json()

  if (!res.ok || !json.success) {
    throw new Error(json?.error?.message || `API error ${res.status}`)
  }

  return json
}

/**
 * Build query string from an object, omitting empty/null values
 * @param {Record<string,unknown>} params
 */
function qs(params = {}) {
  const p = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') p.set(k, v)
  })
  const s = p.toString()
  return s ? `?${s}` : ''
}

// ── Endpoints ───────────────────────────────────────────────────────────────

export const api = {
  /** Health ping */
  health: () =>
    apiFetch('/health'),

  sequences: {
    /** Paginated & filtered sequence list */
    list: (params = {}) =>
      apiFetch(`/sequences${qs(params)}`),

    /** Summary KPI stats */
    stats: () =>
      apiFetch('/sequences/stats'),

    /** Sequences per country */
    byCountry: (limit = 20) =>
      apiFetch(`/sequences/by-country${qs({ limit })}`),

    /** Sequences per variant/clade */
    byVariant: () =>
      apiFetch('/sequences/by-variant'),

    /** Yearly trend */
    byYear: () =>
      apiFetch('/sequences/by-year'),

    /** Subregion breakdown */
    bySubregion: () =>
      apiFetch('/sequences/by-subregion'),

    /** Lineage proportions per country */
    lineageByCountry: (limit = 16) =>
      apiFetch(`/sequences/lineage-by-country${qs({ limit })}`),

    /** Per-country counts for map choropleth (filterable) */
    mapData: (params = {}) =>
      apiFetch(`/sequences/map-data${qs(params)}`),

    /** Filter dropdown options */
    filters: () =>
      apiFetch('/sequences/filters'),
  },
}
