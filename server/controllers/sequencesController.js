/**
 * Sequences Controller
 * All query logic against public."mpoxSequence"
 */
import pool from '../db/pool.js'

const TABLE = 'public."mpoxSequence"'

/**
 * GET /api/sequences
 * Paginated list with optional filters
 */
export async function getSequences(req, res, next) {
  try {
    const {
      page     = 1,
      limit    = 50,
      country,
      variant,
      subregion,
      year,
      search,
    } = req.query

    const offset = (parseInt(page) - 1) * parseInt(limit)
    const params = []
    const where  = []

    if (country)   { params.push(country);   where.push(`country = $${params.length}`) }
    if (variant)   { params.push(variant);   where.push(`mpox_variant = $${params.length}`) }
    if (subregion) { params.push(subregion); where.push(`afro_subregion = $${params.length}`) }
    if (year)      { params.push(year);      where.push(`epiyear = $${params.length}`) }
    if (search) {
      params.push(`%${search}%`)
      const i = params.length
      where.push(`(country ILIKE $${i} OR mpox_variant ILIKE $${i} OR "EPI_Value" ILIKE $${i})`)
    }

    const whereSQL = where.length ? `WHERE ${where.join(' AND ')}` : ''

    const countSql = `SELECT COUNT(*) AS total FROM ${TABLE} ${whereSQL}`
    const dataSql  = `
      SELECT
        "EPI_Value"       AS epi_value,
        country,
        mpox_variant,
        afro_subregion,
        collection_date,
        epiweek,
        epimonth,
        epiyear
      FROM ${TABLE}
      ${whereSQL}
      ORDER BY collection_date DESC NULLS LAST
      LIMIT $${params.length + 1}
      OFFSET $${params.length + 2}
    `

    const [countResult, dataResult] = await Promise.all([
      pool.query(countSql, params),
      pool.query(dataSql, [...params, parseInt(limit), offset]),
    ])

    res.json({
      success: true,
      data: dataResult.rows,
      pagination: {
        total:    parseInt(countResult.rows[0].total),
        page:     parseInt(page),
        limit:    parseInt(limit),
        pages:    Math.ceil(countResult.rows[0].total / limit),
      },
    })
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/sequences/stats
 * Aggregated summary statistics
 */
export async function getStats(req, res, next) {
  try {
    const sql = `
      SELECT
        COUNT(*)                                      AS total_sequences,
        COUNT(DISTINCT country)                       AS total_countries,
        COUNT(DISTINCT mpox_variant)                  AS total_variants,
        COUNT(DISTINCT afro_subregion)                AS total_subregions,
        MIN(collection_date)                          AS earliest_date,
        MAX(collection_date)                          AS latest_date
      FROM ${TABLE}
    `
    const { rows } = await pool.query(sql)
    res.json({ success: true, data: rows[0] })
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/sequences/by-country
 * Sequence counts grouped by country
 */
export async function getByCountry(req, res, next) {
  try {
    const { limit = 20 } = req.query
    const sql = `
      SELECT
        country,
        afro_subregion,
        COUNT(*) AS sequences,
        COUNT(DISTINCT mpox_variant) AS variant_count,
        MAX(collection_date) AS latest_date
      FROM ${TABLE}
      WHERE country IS NOT NULL
      GROUP BY country, afro_subregion
      ORDER BY sequences DESC
      LIMIT $1
    `
    const { rows } = await pool.query(sql, [parseInt(limit)])
    res.json({ success: true, data: rows })
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/sequences/by-variant
 * Sequence counts grouped by variant/clade
 */
export async function getByVariant(req, res, next) {
  try {
    const sql = `
      SELECT
        mpox_variant,
        COUNT(*) AS sequences,
        COUNT(DISTINCT country) AS countries,
        MIN(collection_date) AS first_seen,
        MAX(collection_date) AS last_seen
      FROM ${TABLE}
      WHERE mpox_variant IS NOT NULL
      GROUP BY mpox_variant
      ORDER BY sequences DESC
    `
    const { rows } = await pool.query(sql)
    res.json({ success: true, data: rows })
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/sequences/by-year
 * Yearly trend data
 */
export async function getByYear(req, res, next) {
  try {
    const sql = `
      SELECT
        epiyear         AS year,
        COUNT(*)        AS sequences,
        COUNT(DISTINCT country)       AS countries,
        COUNT(DISTINCT mpox_variant)  AS variants
      FROM ${TABLE}
      WHERE epiyear IS NOT NULL
      GROUP BY epiyear
      ORDER BY epiyear ASC
    `
    const { rows } = await pool.query(sql)
    res.json({ success: true, data: rows })
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/sequences/by-subregion
 * Subregion breakdown
 */
export async function getBySubregion(req, res, next) {
  try {
    const sql = `
      SELECT
        afro_subregion          AS subregion,
        COUNT(*)                AS sequences,
        COUNT(DISTINCT country) AS countries,
        COUNT(DISTINCT mpox_variant) AS variants
      FROM ${TABLE}
      WHERE afro_subregion IS NOT NULL
      GROUP BY afro_subregion
      ORDER BY sequences DESC
    `
    const { rows } = await pool.query(sql)
    res.json({ success: true, data: rows })
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/sequences/lineage-by-country
 * Variant proportions per country (for lineage stacked bar)
 */
export async function getLineageByCountry(req, res, next) {
  try {
    const { limit = 20 } = req.query
    const sql = `
      WITH country_totals AS (
        SELECT country, COUNT(*) AS total
        FROM ${TABLE}
        WHERE country IS NOT NULL AND mpox_variant IS NOT NULL
        GROUP BY country
        ORDER BY total DESC
        LIMIT $1
      )
      SELECT
        s.country,
        s.mpox_variant,
        COUNT(*) AS count,
        ct.total AS country_total,
        ROUND((COUNT(*) * 100.0 / ct.total), 1) AS percentage
      FROM ${TABLE} s
      JOIN country_totals ct ON s.country = ct.country
      WHERE s.mpox_variant IS NOT NULL
      GROUP BY s.country, s.mpox_variant, ct.total
      ORDER BY ct.total DESC, count DESC
    `
    const { rows } = await pool.query(sql, [parseInt(limit)])
    res.json({ success: true, data: rows })
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/sequences/map-data
 * Per-country sequence counts with optional filters (variant, year, subregion)
 */
export async function getMapData(req, res, next) {
  try {
    const { variant, year, subregion } = req.query
    const params = []
    const where  = ['country IS NOT NULL']

    if (variant)   { params.push(variant);        where.push(`mpox_variant = $${params.length}`) }
    if (year)      { params.push(parseInt(year)); where.push(`epiyear = $${params.length}`) }
    if (subregion) { params.push(subregion);      where.push(`afro_subregion = $${params.length}`) }

    const whereSQL = `WHERE ${where.join(' AND ')}`

    const sql = `
      SELECT
        country,
        afro_subregion,
        COUNT(*)                      AS sequences,
        COUNT(DISTINCT mpox_variant)  AS variant_count,
        MIN(collection_date)          AS earliest_date,
        MAX(collection_date)          AS latest_date
      FROM ${TABLE}
      ${whereSQL}
      GROUP BY country, afro_subregion
      ORDER BY sequences DESC
    `
    const { rows } = await pool.query(sql, params)
    res.json({ success: true, data: rows })
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/sequences/filters
 * Returns distinct values for filter dropdowns
 */
export async function getFilterOptions(req, res, next) {
  try {
    const [countries, variants, subregions, years] = await Promise.all([
      pool.query(`SELECT DISTINCT country FROM ${TABLE} WHERE country IS NOT NULL ORDER BY country`),
      pool.query(`SELECT DISTINCT mpox_variant FROM ${TABLE} WHERE mpox_variant IS NOT NULL ORDER BY mpox_variant`),
      pool.query(`SELECT DISTINCT afro_subregion FROM ${TABLE} WHERE afro_subregion IS NOT NULL ORDER BY afro_subregion`),
      pool.query(`SELECT DISTINCT epiyear FROM ${TABLE} WHERE epiyear IS NOT NULL ORDER BY epiyear DESC`),
    ])
    res.json({
      success: true,
      data: {
        countries:  countries.rows.map(r => r.country),
        variants:   variants.rows.map(r => r.mpox_variant),
        subregions: subregions.rows.map(r => r.afro_subregion),
        years:      years.rows.map(r => r.epiyear),
      },
    })
  } catch (err) {
    next(err)
  }
}
