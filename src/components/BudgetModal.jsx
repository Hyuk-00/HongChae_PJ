import { useEffect, useState } from 'react'
import { formatMonthLabel, formatWon } from '../utils/format'
import './TransactionModal.css'
import '../pages/BudgetPage.css'

/**
 * 예산 설정 창
 * - category: { value, label, icon } / month: "2026-12"
 * - initialLimit: 이미 정한 예산 (없으면 빈칸)
 * - onSave(limit): 실패하면 계약서 에러를 던진다 → message를 창 안에 표시
 * - 이미 정한 예산이 있으면 왼쪽에 '예산 삭제' 버튼이 생긴다. 누르면 화면 가운데에 확인 창이 뜨고,
   '삭제'를 누르면 onSave(0)으로 예산을 지운다.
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
  const [busy, setBusy] = useState(false) // false / 'save' / 'delete'
  const [confirmDelete, setConfirmDelete] = useState(false)

  // Esc 키: 삭제 확인 창이 떠 있으면 그 창만 닫고, 아니면 예산 창을 닫는다. (저장 중에는 닫지 않음)
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key !== 'Escape' || busy) return
      if (confirmDelete) setConfirmDelete(false)
      else onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [busy, confirmDelete, onClose])

  // 숫자만 남기고, 맨 앞의 0은 지운다. (화면에는 150,000처럼 쉼표)
  function handleChange(event) {
    setLimit(event.target.value.replace(/[^0-9]/g, '').replace(/^0+(?=\d)/, ''))
  }

  const displayLimit = limit === '' ? '' : Number(limit).toLocaleString('ko-KR')
  const hasBudget = Boolean(initialLimit)
  const canSave = limit !== '' && !busy

  // 저장과 삭제는 같은 onSave를 쓴다. (한도 0원 = 예산 삭제)
  async function run(kind, value) {
    setError('')
    setBusy(kind)
    try {
      await onSave(value)
      // 성공하면 부모가 창을 닫는다.
    } catch (err) {
      setError(err?.message ?? '저장하지 못했어요. 잠시 후 다시 시도해 주세요.')
      setBusy(false)
      setConfirmDelete(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!canSave) return
    run('save', Number(limit))
  }

  // '예산 삭제'를 누르면 확인 창을 띄우고, 확인 창에서 '삭제'를 누르면 지운다.
  function handleConfirmDelete() {
    setConfirmDelete(false)
    run('delete', 0)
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
            {hasBudget && (
              <button
                type="button"
                className="btn-delete"
                onClick={() => setConfirmDelete(true)}
                disabled={Boolean(busy)}
              >
                {busy === 'delete' ? '삭제 중...' : '예산 삭제'}
              </button>
            )}
            <button type="submit" className="btn-save" disabled={!canSave}>
              {busy === 'save' ? '저장 중...' : '저장'}
            </button>
          </div>
        </form>
      </div>

      {confirmDelete && (
        <div className="bp-confirm-backdrop">
          <div
            className="bp-confirm"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="budget-confirm-title"
          >
            <h3 id="budget-confirm-title">예산을 삭제할까요?</h3>
            <p>
              {formatMonthLabel(month)} {category.icon} {category.label} 예산
              <br />
              {formatWon(initialLimit)}이 삭제돼요.
            </p>
            <div className="bp-confirm-actions">
              <button
                type="button"
                className="bp-confirm-cancel"
                onClick={() => setConfirmDelete(false)}
                autoFocus
              >
                취소
              </button>
              <button type="button" className="bp-confirm-ok" onClick={handleConfirmDelete}>
                삭제
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
