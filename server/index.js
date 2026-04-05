/**
 * Express Server — Mpox Dashboard API
 * Entry point: starts HTTP server and verifies DB connectivity
 */
import express   from 'express'
import cors      from 'cors'
import helmet    from 'helmet'
import morgan    from 'morgan'
import rateLimit from 'express-rate-limit'
import dotenv    from 'dotenv'

import { testConnection }           from './db/pool.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import sequencesRouter              from './routes/sequences.js'

dotenv.config()

const app  = express()
const PORT = process.env.PORT || 3001

// ── Security & Utility Middleware ──────────────────────────────────────────
app.use(helmet())
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:4173'] }))
app.use(morgan(process.env.NODE_ENV === 'development' ? 'dev' : 'combined'))
app.use(express.json())

// ── Rate Limiting ──────────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
})
app.use('/api', limiter)

// ── Health Check ───────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'ok',
    timestamp: new Date().toISOString(),
    db: process.env.DB_NAME,
    host: process.env.DB_HOST,
  })
})

// ── API Routes ─────────────────────────────────────────────────────────────
app.use('/api/sequences', sequencesRouter)

// ── Error Handling ─────────────────────────────────────────────────────────
app.use(notFoundHandler)
app.use(errorHandler)

// ── Start ──────────────────────────────────────────────────────────────────
async function start() {
  const dbOk = await testConnection()
  if (!dbOk) {
    console.warn('[Server] Starting without DB — check .env credentials')
  }

  app.listen(PORT, () => {
    console.log(`[Server] ✓ Running on http://localhost:${PORT}`)
    console.log(`[Server]   API → http://localhost:${PORT}/api/health`)
  })
}

start()
