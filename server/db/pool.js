/**
 * PostgreSQL Connection Pool
 * Manages all DB connections via pg.Pool using .env credentials
 */
import pg from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const { Pool } = pg

const pool = new Pool({
  user:                 process.env.DB_USER,
  password:             process.env.DB_PASSWORD,
  host:                 process.env.DB_HOST,
  port:                 parseInt(process.env.DB_PORT, 10),
  database:             process.env.DB_NAME,
  max:                  10,
  idleTimeoutMillis:    30_000,
  connectionTimeoutMillis: 2_000,
})

pool.on('error', (err) => {
  console.error('[DB] Unexpected client error:', err.message)
})

/**
 * Verify connectivity on startup.
 * @returns {Promise<boolean>}
 */
export async function testConnection() {
  try {
    const client = await pool.connect()
    const { rows } = await client.query('SELECT NOW() AS now, current_database() AS db')
    console.log(`[DB] ✓ Connected — database: "${rows[0].db}" — server time: ${rows[0].now}`)
    client.release()
    return true
  } catch (err) {
    console.error('[DB] ✗ Connection failed:', err.message)
    return false
  }
}

export default pool
