import { useEffect, useState } from 'react'
import './TransactionModal.css'
import './ConfirmDialog.css'

/**
 * 확인 창 (Command 패턴)
 * - 실행할 일을 command 객체 하나로 받는다: { title, message, confirmLabel, execute }
 * - 확인 창은 '무엇을 하는지' 몰라도 된다. 확인을 누르면 command.execute()만 부른다.
 * - 그래서 거래 삭제, 예산 삭제 등 어떤 일에도 같은 확인 창을 쓸 수 있다.
 *
 * @param {{ title: string, message: string, confirmLabel?: string, execute: () => Promise<void> }} command
 * @param {() => void} onCancel 취소하거나 닫을 때
 */
export default function ConfirmDialog({ command, onCancel }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // Esc 키로 취소 (실행 중에는 막음)
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !busy) {
        event.stopPropagation()
        onCancel()
      }
    }
    window.addEventListener('keydown', handleKeyDown, true)
    return () => window.removeEventListener('keydown', handleKeyDown, true)
  }, [busy, onCancel])

  async function handleConfirm() {
    setError('')
    setBusy(true)
    try {
      await command.execute()
      // 성공하면 command를 맡긴 쪽이 창을 닫는다.
    } catch (err) {
      setError(err?.message ?? '처리하지 못했어요. 잠시 후 다시 시도해 주세요.')
      setBusy(false)
    }
  }

  return (
    <div
      className="modal-backdrop confirm-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onCancel()
      }}
    >
      <div
        className="modal confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
      >
        <h2 id="confirm-title">{command.title}</h2>
        <p id="confirm-message" className="confirm-message">
          {command.message}
        </p>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="modal-actions">
          <button
            type="button"
            className="btn-cancel"
            onClick={onCancel}
            disabled={busy}
          >
            취소
          </button>
          <button
            type="button"
            className="btn-delete is-confirm"
            onClick={handleConfirm}
            disabled={busy}
          >
            {busy ? '처리 중...' : command.confirmLabel ?? '확인'}
          </button>
        </div>
      </div>
    </div>
  )
}
