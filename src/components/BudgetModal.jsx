import { useEffect, useState } from 'react'
import { formatMonthLabel } from '../utils/format'
import './TransactionModal.css'
import '../pages/BudgetPage.css'

/**
 * 예산 설정 창
 * - category: { value, label, icon } / month: "2026-12"
 * - initialLimit: 이미 정한 예산 (없으면 빈칸)
 * - onSave(limit): 실패하면 계약서 에러를 던진다 → message를 창 안에 표시
 * - 모양은 거래 창(TransactionModal.css)과 같은 클래스를 쓴다.
 */
export default function BudgetModal({
  category,
  month,
  initialLimit,
  onSave,
  onClose,
}) {
  const [limit, setLimit] = useState(initialLimit ? String(initialLimit) : '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // Esc 키로 닫기 (저장 중에는 닫지 않음)
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !busy) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [busy, onClose])

  // 숫자만 남기고, 맨 앞의 0은 지운다. (화면에는 150,000처럼 쉼표)
  function handleChange(event) {
    setLimit(event.target.value.replace(/[^0-9]/g, '').replace(/^0+(?=\d)/, ''))
  }

  const displayLimit = limit === '' ? '' : Number(limit).toLocaleString('ko-KR')
  const canSave = limit !== '' && !busy

  async function handleSubmit(event) {
    event.preventDefault()
    if (!canSave) return

    setError('')
    setBusy(true)
    try {
      await onSave(Number(limit))
      // 성공하면 부모가 창을 닫는다.
    } catch (err) {
      setError(err?.message ?? '저장하지 못했어요. 잠시 후 다시 시도해 주세요.')
      setBusy(false)
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose()
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="budget-modal-title"
      >
        <header className="modal-header">
          <h2 id="budget-modal-title">
            {category.icon} {category.label} 예산
          </h2>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            disabled={busy}
            aria-label="닫기"
          >
            ×
          </button>
        </header>
        <p className="bp-modal-sub">{formatMonthLabel(month)} 한 달 동안 쓸 금액</p>

        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          <label className="mfield">
            <span className="mfield-label">예산</span>
            <span className="amount-input">
              <input
                inputMode="numeric"
                placeholder="0"
                value={displayLimit}
                onChange={handleChange}
                disabled={busy}
                autoFocus
              />
              <span className="amount-unit">원</span>
            </span>
          </label>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="modal-actions">
            <button type="submit" className="btn-save" disabled={!canSave}>
              {busy ? '저장 중...' : '저장'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
