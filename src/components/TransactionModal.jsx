import { useState } from 'react'
import { CATEGORIES } from '../constants/categories'
import { today } from '../utils/format'
import './TransactionModal.css'

/**
 * 거래 추가 창
 * - 지금 단계: 지출/수입, 금액, 카테고리 (날짜는 오늘, 메모는 빈칸으로 저장)
 * - onSave(data): 실패하면 계약서 에러를 던진다 → message를 창 안에 표시
 * - 금액 범위 같은 '규칙 검사'는 서비스(B)가 하고, 화면은 결과만 보여준다.
 */
export default function TransactionModal({ onSave, onClose }) {
  const [type, setType] = useState('expense')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('')

  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // 수입 ↔ 지출을 바꾸면 카테고리 목록이 달라지므로 선택을 지운다.
  function changeType(nextType) {
    if (nextType === type) return
    setType(nextType)
    setCategory('')
  }

  // 숫자만 남긴다. (화면에는 3,000처럼 쉼표를 찍어서 보여줌)
  function handleAmountChange(event) {
    setAmount(event.target.value.replace(/[^0-9]/g, ''))
  }

  const displayAmount =
    amount === '' ? '' : Number(amount).toLocaleString('ko-KR')
  const canSave = amount !== '' && category !== '' && !busy

  async function handleSubmit(event) {
    event.preventDefault()
    if (!canSave) return

    setError('')
    setBusy(true)
    try {
      await onSave({
        type,
        amount: Number(amount),
        category,
        date: today(),
        memo: '',
      })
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
        // 창 바깥(어두운 배경)을 누르면 닫기
        if (event.target === event.currentTarget && !busy) onClose()
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tx-modal-title"
      >
        <header className="modal-header">
          <h2 id="tx-modal-title">거래 추가</h2>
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

        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          {/* 지출 / 수입 */}
          <div className="type-toggle" role="radiogroup" aria-label="수입 또는 지출">
            <button
              type="button"
              role="radio"
              aria-checked={type === 'expense'}
              className={`type-option${type === 'expense' ? ' is-expense' : ''}`}
              onClick={() => changeType('expense')}
              disabled={busy}
            >
              지출
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={type === 'income'}
              className={`type-option${type === 'income' ? ' is-income' : ''}`}
              onClick={() => changeType('income')}
              disabled={busy}
            >
              수입
            </button>
          </div>

          {/* 금액 */}
          <label className="mfield">
            <span className="mfield-label">금액</span>
            <span className="amount-input">
              <input
                inputMode="numeric"
                placeholder="0"
                value={displayAmount}
                onChange={handleAmountChange}
                disabled={busy}
                autoFocus
              />
              <span className="amount-unit">원</span>
            </span>
          </label>

          {/* 카테고리 */}
          <fieldset className="mfield category-field">
            <legend className="mfield-label">카테고리</legend>
            <div className="category-grid">
              {CATEGORIES[type].map((c) => (
                <button
                  type="button"
                  key={c.value}
                  className={`category-chip${category === c.value ? ' is-selected' : ''}`}
                  aria-pressed={category === c.value}
                  onClick={() => setCategory(c.value)}
                  disabled={busy}
                >
                  <span aria-hidden="true">{c.icon}</span>
                  {c.label}
                </button>
              ))}
            </div>
          </fieldset>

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
