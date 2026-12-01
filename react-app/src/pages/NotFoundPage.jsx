import React from 'react'
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div
      className="container"
      style={{
        textAlign: 'center',
        padding: '120px 20px',
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <i
        className="fa-solid fa-triangle-exclamation"
        style={{ fontSize: '4rem', color: 'var(--accent)', marginBottom: 24 }}
      ></i>
      <h1 style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: 12 }}>404</h1>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 12 }}>Page Not Found</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: 32, maxWidth: 400 }}>
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link
        to="/"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          background: 'var(--primary)',
          color: 'white',
          padding: '14px 32px',
          borderRadius: 'var(--radius-full)',
          fontWeight: 700,
          fontSize: '1rem',
          textDecoration: 'none',
        }}
      >
        <i className="fa-solid fa-house"></i> Back to Home
      </Link>
    </div>
  )
}
