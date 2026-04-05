/**
 * AfricaMap.jsx
 * Choropleth SVG map of Africa using react-simple-maps.
 * Colors each country by sequence count from the filtered map-data API.
 */
import React, { useState, useMemo } from 'react'
import { ComposableMap, Geographies, Geography } from 'react-simple-maps'

const GEO_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json'

// All 54 African countries by numeric ISO 3166-1 code (used in world-atlas)
const AFRICA_ISO = new Set([
  12, 24, 204, 72, 854, 108, 120, 132, 140, 148, 174, 178, 180,
  262, 818, 226, 232, 748, 231, 266, 270, 288, 324, 384, 624, 404,
  426, 430, 434, 450, 454, 466, 478, 480, 504, 508, 516, 562, 566,
  646, 678, 686, 690, 694, 706, 710, 728, 729, 834, 768, 788, 800,
  894, 716,
])

// ISO numeric → display name (for tooltip)
const ISO_TO_NAME = {
  12: 'Algeria', 24: 'Angola', 204: 'Benin', 72: 'Botswana',
  854: 'Burkina Faso', 108: 'Burundi', 120: 'Cameroon', 132: 'Cape Verde',
  140: 'Central African Republic', 148: 'Chad', 174: 'Comoros',
  178: 'Congo', 180: 'DR Congo', 262: 'Djibouti', 818: 'Egypt',
  226: 'Equatorial Guinea', 232: 'Eritrea', 748: 'Eswatini',
  231: 'Ethiopia', 266: 'Gabon', 270: 'Gambia', 288: 'Ghana',
  324: 'Guinea', 384: "Côte d'Ivoire", 624: 'Guinea-Bissau',
  404: 'Kenya', 426: 'Lesotho', 430: 'Liberia', 434: 'Libya',
  450: 'Madagascar', 454: 'Malawi', 466: 'Mali', 478: 'Mauritania',
  480: 'Mauritius', 504: 'Morocco', 508: 'Mozambique', 516: 'Namibia',
  562: 'Niger', 566: 'Nigeria', 646: 'Rwanda', 678: 'São Tomé & Príncipe',
  686: 'Senegal', 690: 'Seychelles', 694: 'Sierra Leone', 706: 'Somalia',
  710: 'South Africa', 728: 'South Sudan', 729: 'Sudan', 834: 'Tanzania',
  768: 'Togo', 788: 'Tunisia', 800: 'Uganda', 894: 'Zambia', 716: 'Zimbabwe',
}

// DB country name → ISO numeric (handles common name variants)
export const NAME_TO_ISO = {
  'Algeria': 12, 'Angola': 24, 'Benin': 204, 'Botswana': 72,
  'Burkina Faso': 854, 'Burundi': 108, 'Cameroon': 120,
  'Cape Verde': 132, 'Cabo Verde': 132,
  'Central African Republic': 140, 'Chad': 148, 'Comoros': 174,
  'Congo': 178, 'Republic of Congo': 178, 'Congo-Brazzaville': 178,
  'Democratic Republic of the Congo': 180,
  'Congo, the Democratic Republic of the': 180,
  'DR Congo': 180, 'DRC': 180,
  'Djibouti': 262, 'Egypt': 818,
  'Equatorial Guinea': 226, 'Eritrea': 232,
  'Eswatini': 748, 'Swaziland': 748,
  'Ethiopia': 231, 'Gabon': 266, 'Gambia': 270, 'Ghana': 288,
  'Guinea': 324, 'Guinea-Bissau': 624,
  "Côte d'Ivoire": 384, "Cote d'Ivoire": 384, 'Ivory Coast': 384,
  'Kenya': 404, 'Lesotho': 426, 'Liberia': 430, 'Libya': 434,
  'Madagascar': 450, 'Malawi': 454, 'Mali': 466, 'Mauritania': 478,
  'Mauritius': 480, 'Morocco': 504, 'Mozambique': 508, 'Namibia': 516,
  'Niger': 562, 'Nigeria': 566, 'Rwanda': 646,
  'São Tomé and Príncipe': 678, 'Sao Tome and Principe': 678,
  'Senegal': 686, 'Seychelles': 690, 'Sierra Leone': 694, 'Somalia': 706,
  'South Africa': 710, 'South Sudan': 728, 'Sudan': 729,
  'Tanzania': 834, 'United Republic of Tanzania': 834,
  'Togo': 768, 'Tunisia': 788, 'Uganda': 800, 'Zambia': 894,
  'Zimbabwe': 716,
}

// Sqrt-scaled choropleth: transparent → bright cyan
function choroplethFill(count, max, isSelected, isHovered) {
  if (!count) {
    if (isSelected) return 'rgba(0,229,255,0.18)'
    if (isHovered)  return 'rgba(255,255,255,0.10)'
    return 'rgba(255,255,255,0.04)'
  }
  const t = Math.sqrt(count / Math.max(max, 1))
  const alpha = isHovered || isSelected
    ? Math.min(1, 0.25 + t * 0.75 + 0.15)
    : 0.15 + t * 0.75
  return `rgba(0,229,255,${alpha.toFixed(3)})`
}

const LEGEND_STEPS = [0, 0.2, 0.4, 0.6, 0.8, 1.0]

export function AfricaMap({ data = [], onCountryClick, selectedCountry }) {
  const [hovered, setHovered]   = useState(null) // { name, count, x, y }
  const [tooltip, setTooltip]   = useState(null)

  const { countByIso, maxCount } = useMemo(() => {
    const map = {}
    let max = 0
    data.forEach(row => {
      const iso = NAME_TO_ISO[row.country]
      if (iso) {
        const n = parseInt(row.sequences)
        map[iso] = n
        if (n > max) max = n
      }
    })
    return { countByIso: map, maxCount: max }
  }, [data])

  const selectedIso = selectedCountry ? NAME_TO_ISO[selectedCountry] : null

  return (
    <div className="africa-map-root">
      <ComposableMap
        projection="geoMercator"
        projectionConfig={{ center: [22, 0], scale: 390 }}
        width={800}
        height={700}
        style={{ width: '100%', height: 'auto', display: 'block' }}
      >
        <Geographies geography={GEO_URL}>
          {({ geographies }) =>
            geographies
              .filter(geo => AFRICA_ISO.has(Number(geo.id)))
              .map(geo => {
                const isoNum  = Number(geo.id)
                const count   = countByIso[isoNum] || 0
                const name    = ISO_TO_NAME[isoNum] || ''
                const isHov   = hovered?.iso === isoNum
                const isSel   = selectedIso === isoNum
                const fill    = choroplethFill(count, maxCount, isSel, isHov)
                const stroke  = isSel
                  ? 'rgba(0,229,255,0.9)'
                  : isHov
                  ? 'rgba(255,255,255,0.5)'
                  : 'rgba(255,255,255,0.14)'

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isSel ? 1.2 : 0.5}
                    style={{
                      default: { outline: 'none', transition: 'fill 0.18s, stroke 0.18s' },
                      hover:   { outline: 'none', cursor: count ? 'pointer' : 'default' },
                      pressed: { outline: 'none' },
                    }}
                    onMouseEnter={e => {
                      setHovered({ iso: isoNum, name, count })
                      setTooltip({ name, count, x: e.clientX, y: e.clientY })
                    }}
                    onMouseMove={e => {
                      setTooltip(prev => prev ? { ...prev, x: e.clientX, y: e.clientY } : null)
                    }}
                    onMouseLeave={() => {
                      setHovered(null)
                      setTooltip(null)
                    }}
                    onClick={() => {
                      if (onCountryClick) onCountryClick(count ? name : null)
                    }}
                  />
                )
              })
          }
        </Geographies>
      </ComposableMap>

      {/* Hover tooltip — fixed to cursor */}
      {tooltip && (
        <div
          className="map-tooltip"
          style={{ left: tooltip.x + 14, top: tooltip.y - 48 }}
        >
          <div className="map-tooltip-name">{tooltip.name}</div>
          {tooltip.count > 0
            ? <div className="map-tooltip-count">{tooltip.count.toLocaleString()} sequences</div>
            : <div className="map-tooltip-nodata">No data</div>
          }
        </div>
      )}

      {/* Choropleth legend */}
      <div className="map-legend">
        <span className="map-legend-label">Low</span>
        <div className="map-legend-bar">
          {LEGEND_STEPS.map((t, i) => (
            <div
              key={i}
              className="map-legend-swatch"
              style={{ background: `rgba(0,229,255,${(0.15 + t * 0.75).toFixed(2)})` }}
            />
          ))}
        </div>
        <span className="map-legend-label">High</span>
        {maxCount > 0 && (
          <span className="map-legend-max">max {maxCount.toLocaleString()}</span>
        )}
      </div>
    </div>
  )
}
