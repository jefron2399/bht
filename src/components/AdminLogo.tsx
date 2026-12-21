import React from 'react'

export function AdminLogo() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
      <img
        src="/bht/logo.webp"
        alt="BHT Hardware"
        style={{ height: '42px', width: 'auto', objectFit: 'contain' }}
      />
      <span
        style={{
          color: '#163b8c',
          fontWeight: 800,
          fontSize: '13px',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          borderLeft: '2px solid #c6172d',
          paddingLeft: '10px',
          lineHeight: '1.25',
          display: 'inline-block',
        }}
      >
        Admin Panel
      </span>
    </div>
  )
}
