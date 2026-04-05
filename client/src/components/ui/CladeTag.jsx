/**
 * CladeTag.jsx
 * Colored badge for mpox variant / clade names
 */
import React from 'react'

const CLADE_COLORS = {
  'Ia':          'var(--clade-ia)',
  'Ib':          'var(--clade-ib)',
  'II':          'var(--clade-ii)',
  'IIa':         'var(--clade-iia)',
  'IIb':         'var(--clade-iib)',
  'IIb A':       'var(--clade-iib-a)',
  'IIb A.1':     '#e879f9',
  'IIb A.2':     '#c084fc',
  'IIb A.2.2':   'var(--clade-ib)',
  'IIb A.2.3':   '#818cf8',
  'IIb A.2.4':   '#6366f1',
  'IIb A.3':     '#4f46e5',
  'IIb B.1':     '#38bdf8',
  'IIb B.1.2':   '#0ea5e9',
  'IIb B.1.3':   'var(--clade-iib-b13)',
  'IIb B.1.7':   '#0369a1',
  'IIb F.2':     'var(--clade-iib-f2)',
  'IIb G.1':     'var(--clade-iib-g1)',
}

export function CladeTag({ clade }) {
  const color = CLADE_COLORS[clade] || 'var(--clade-other)'
  return (
    <span className="clade-tag" style={{ '--c': color }}>
      {clade}
    </span>
  )
}

export { CLADE_COLORS }
