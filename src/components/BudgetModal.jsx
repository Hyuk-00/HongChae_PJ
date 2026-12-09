import { useEffect, useState } from 'react'
import { formatMonthLabel } from '../utils/format'
import ConfirmDialog from './ConfirmDialog'
import './TransactionModal.css'
import '../pages/BudgetPage.css'

/**
 * 예산 설정 창
 * - category: { value, label, icon } / month: "2026-12"
 * - initialLimit: 이미 정한 예산 (없으면 빈칸)
 * - onSave(limit): 실패하면 계약서 에러를 던진다 → message를 창 안에 표시
 * - onDelete(): 이미 정한 예산일 때만 받는다. 확인 창에 '삭제 명령'으로 맡긴다. (Command)
 * - 모양은 거래 창(TransactionModal.css)과 같은 클래스를 쓴다.
 */
export default function BudgetModal({
  category,
  month,
  initialLimit,
  onSave,
  onDelete,
  onClose,
}) {
  const [limit, setLimit] = useState(initialLimit ? String(initialLimit) : '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  // 삭제 확인 창이 떠 있는지
  const [confirming, setConfirming] = useState(false)

  // Esc 키로 닫기 (저장 중이거나 확인 창이 떠 있으면 닫지 않음)
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !busy && !confirming) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [busy, confirming, onClose])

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

  // 확인 창에 맡길 '삭제 명령'. 확인 창은 execute()만 부른다. (Command 패턴)
  const deleteCommand = {
    title: '예산 삭제',
    message: `${formatMonthLabel(month)} ${category.label} 예산을 삭제할까요?`,
    confirmLabel: '삭제',
    execute: onDelete,
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy && !confirming) {
          onClose()
        }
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
            {onDelete && (
              <button
                type="button"
                className="btn-delete"
                onClick={() => setConfirming(true)}
                disabled={busy}
              >
                삭제
              </button>
            )}
            <button type="submit" className="btn-save" disabled={!canSave}>
              {busy ? '저장 중...' : '저장'}
            </button>
          </div>
        </form>
      </div>

      {confirming && (
        <ConfirmDialog
          command={deleteCommand}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  )
}
