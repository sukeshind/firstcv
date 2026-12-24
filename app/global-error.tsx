'use client';

import React from 'react';

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en-IN">
      <body
        style={{
          background: '#0B0B0F',
          color: '#FFFFFF',
          fontFamily: 'Inter, system-ui, sans-serif',
          minHeight: '100svh',
          display: 'grid',
          placeItems: 'center',
          padding: '1.5rem',
        }}
      >
        <div style={{ maxWidth: '28rem', textAlign: 'center' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>FirstCV ran into an error</h1>
          <p style={{ color: '#B4B4C0', marginTop: '0.75rem', fontSize: '0.95rem' }}>
            Please refresh the page. If this keeps happening, contact sukeshd.me@gmail.com.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: '1.25rem',
              padding: '0.75rem 1.5rem',
              borderRadius: '0.75rem',
              background: 'linear-gradient(135deg, #FF5A1F, #FFA23D)',
              color: '#0B0B0F',
              fontWeight: 700,
              border: 0,
              cursor: 'pointer',
            }}
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
