import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { useMarketplace } from '../../hooks/useMarketplace'

export function ToastContainer() {
  const { toasts, dismissToast } = useMarketplace()
  if (!toasts.length) return null

  return (
    <div className="toast-container" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'error'
              ? AlertCircle
              : Info
        return (
          <div key={toast.id} role="status" className={`toast ${toast.type}`}>
            <Icon size={17} strokeWidth={2.2} aria-hidden="true" />
            <span>{toast.message}</span>
            <button
              type="button"
              className="toast-close"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(toast.id)}
            >
              <X size={15} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
