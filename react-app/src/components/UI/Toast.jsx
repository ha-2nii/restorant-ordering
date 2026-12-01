import React from 'react'
import { useToast } from '../../context/ToastContext.jsx'

const ICONS = {
  success: 'fa-circle-check',
  error: 'fa-triangle-exclamation',
  info: 'fa-circle-info',
  warning: 'fa-triangle-exclamation',
}

export default function Toast() {
  const { toasts } = useToast()

  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`}>
          <i className={`fa-solid ${ICONS[t.type] || ICONS.info}`}></i>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  )
}
