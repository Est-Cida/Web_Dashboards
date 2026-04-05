/**
 * App.jsx
 * Root component — layout shell, DB health check, page routing
 */
import React, { useEffect, useState, Component } from 'react'
import { Header }       from './components/layout/Header.jsx'
import { Footer }       from './components/layout/Footer.jsx'
import { Dashboard }    from './pages/Dashboard.jsx'
import { MapDashboard } from './pages/MapDashboard.jsx'
import { api }          from './services/api.js'

class ErrorBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) { return { error } }
  render() {
    if (this.state.error) {
      return (
        <pre style={{ color: 'red', padding: 24, whiteSpace: 'pre-wrap' }}>
          {this.state.error.toString()}{'\n\n'}{this.state.error.stack}
        </pre>
      )
    }
    return this.props.children
  }
}

export default function App() {
  const [dbStatus, setDbStatus] = useState('checking')
  const [page, setPage]         = useState('dashboard')

  useEffect(() => {
    api.health()
      .then(() => setDbStatus('connected'))
      .catch(() => setDbStatus('unavailable'))
  }, [])

  return (
    <ErrorBoundary>
      <div className="app">
        <Header dbStatus={dbStatus} page={page} onPageChange={setPage} />
        <main className="main">
          {page === 'dashboard' && <Dashboard />}
          {page === 'map'       && <MapDashboard />}
        </main>
        <Footer />
      </div>
    </ErrorBoundary>
  )
}
