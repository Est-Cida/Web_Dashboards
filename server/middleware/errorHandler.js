/**
 * Global Error Handler Middleware
 * Catches all unhandled errors and returns a consistent JSON response
 */

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const status = err.status || err.statusCode || 500
  const isDev  = process.env.NODE_ENV === 'development'

  console.error(`[ERROR] ${req.method} ${req.path} →`, err.message)

  res.status(status).json({
    success: false,
    error: {
      message: err.message || 'Internal Server Error',
      ...(isDev && { stack: err.stack }),
    },
  })
}

/**
 * 404 handler — must be registered after all routes
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: { message: `Route not found: ${req.method} ${req.path}` },
  })
}
