import { useEffect } from 'react'
import { useMarketplace } from '../../hooks/useMarketplace'

export function ConfirmModal() {
  const { confirmState, closeConfirm } = useMarketplace()

  useEffect(() => {
    if (!confirmState) return undefined
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeConfirm()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [confirmState, closeConfirm])

  if (!confirmState) return null

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={closeConfirm}
    >
      <div
        className="modal-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-desc"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="confirm-title">{confirmState.title}</h3>
        <p id="confirm-desc">{confirmState.message}</p>
        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={closeConfirm}
          >
            Cancel
          </button>
          <button
            type="button"
            className={`btn btn-sm ${confirmState.danger ? 'btn-danger' : ''}`}
            onClick={() => {
              confirmState.onConfirm?.()
              closeConfirm()
            }}
          >
            {confirmState.confirmLabel || 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  )
}
