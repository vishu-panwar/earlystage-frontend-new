import { FlaskConical, ShieldCheck, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const STORAGE_KEY = 'es_testing_mode_notice_dismissed_v1'

export function TestingModePopup() {
  const [open, setOpen] = useState(() => {
    try {
      return window.sessionStorage.getItem(STORAGE_KEY) !== '1'
    } catch {
      return true
    }
  })

  const dismiss = () => {
    setOpen(false)
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1')
    } catch {
      // ignore storage errors
    }
  }

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') dismiss()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="es-test-mode-title"
      onClick={dismiss}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'grid',
        placeItems: 'center',
        padding: 18,
        background: 'rgba(15, 24, 41, 0.56)',
        backdropFilter: 'blur(5px)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(460px, 100%)',
          background: '#ffffff',
          color: '#121622',
          borderRadius: 24,
          padding: '26px 26px 22px',
          boxShadow: '0 28px 68px rgba(15, 24, 41, 0.28)',
          border: '1px solid #e6e7eb',
          position: 'relative',
          fontFamily: '"ESDM", "DM", system-ui, -apple-system, Arial, sans-serif',
        }}
      >
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close testing mode notice"
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            width: 34,
            height: 34,
            borderRadius: '50%',
            border: '1px solid #e6e7eb',
            background: '#f8f9fb',
            color: '#475467',
            display: 'grid',
            placeItems: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={16} aria-hidden="true" />
        </button>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            padding: '5px 12px',
            borderRadius: 99,
            background: '#fff1c2',
            color: '#704900',
            fontSize: 12,
            fontWeight: 760,
            marginBottom: 14,
          }}
        >
          <FlaskConical size={14} aria-hidden="true" />
          Testing Mode Live
        </div>

        <h2
          id="es-test-mode-title"
          style={{
            margin: '0 0 8px',
            fontSize: 22,
            lineHeight: 1.22,
            fontWeight: 820,
            letterSpacing: '-0.03em',
            color: '#0f1829',
          }}
        >
          EarlyStage.in is live in Testing Mode
        </h2>

        <p
          style={{
            margin: '0 0 16px',
            fontSize: 14,
            lineHeight: 1.55,
            color: '#5f6c81',
          }}
        >
          Aap abhi website ka live preview / testing version dekh rahe hain. Payments{' '}
          <strong style={{ color: '#0f1829' }}>Razorpay Test Mode</strong> mein hain —{' '}
          <strong style={{ color: '#0f1829' }}>koi real paisa charge nahi hota</strong>.
        </p>

        <div
          style={{
            background: '#f6f8fb',
            border: '1px solid #e3e6ed',
            borderRadius: 14,
            padding: '12px 14px',
            display: 'grid',
            gap: 7,
            fontSize: 13,
            color: '#344054',
            marginBottom: 18,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={15} color="#07805b" style={{ flexShrink: 0 }} aria-hidden="true" />
            <span>Kuch brand listings, orders &amp; stats testing/demo showcase data hain.</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={15} color="#07805b" style={{ flexShrink: 0 }} aria-hidden="true" />
            <span>Koi bug ya suggestion mile to Contact page se share kar sakte hain.</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={dismiss}
            style={{
              flex: 1,
              minWidth: 180,
              minHeight: 44,
              borderRadius: 12,
              border: 0,
              background: '#205bef',
              color: '#fff',
              fontSize: 14,
              fontWeight: 740,
              cursor: 'pointer',
              padding: '0 18px',
            }}
          >
            Got it, explore EarlyStage
          </button>
          <Link
            to="/contact"
            onClick={dismiss}
            style={{
              minHeight: 44,
              borderRadius: 12,
              border: '1px solid #dce0e7',
              background: '#fff',
              color: '#121622',
              fontSize: 13.5,
              fontWeight: 680,
              padding: '0 16px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              textDecoration: 'none',
            }}
          >
            Share feedback
          </Link>
        </div>
      </div>
    </div>
  )
}
