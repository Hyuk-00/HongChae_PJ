import { useEffect, useState } from 'react'
import { CATEGORIES } from '../constants/categories'
import './TransactionModal.css'
import './RecurringModal.css'

const MEMO_MAX = 30

/**
 * 고정 지출 추가 / 수정 창 (거래 창과 같은 모양)
 * - 매달 같은 날 자동으로 들어가는 거래를 등록한다. (월세, 구독료, 용돈 등)
 * - initial이 있으면 수정 창이다. 수정한 값은 앞으로 만들 거래부터 적용된다.
 * - onSave({ type, amount, category, day, memo }): 실패하면 계약서 에러를 던진다 → message를 창 안에 표시
 * - 금액 범위, 날짜(1~31) 같은 '규칙 검사'는 서비스(B)가 하고, 화면은 결과만 보여준다.
 */
export default function RecurringModal({ initial, onSave, onClose }) {
  const isEdit = Boolean(initial)
  const [type, setType] = useState(initial?.type ?? 'expense')
  const [amount, setAmount] = useState(initial ? String(initial.amount) : '')
  const [category, setCategory] = useState(initial?.category ?? '')
  const [day, setDay] = useState(initial ? String(initial.day) : '')
  const [memo, setMemo] = useState(initial?.memo ?? '')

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

  // 수입 ↔ 지출을 바꾸면 카테고리 목록이 달라지므로 선택을 지운다.
  function changeType(nextType) {
    if (nextType === type) return
    setType(nextType)
    setCategory('')
  }

  // 숫자만 남긴다. (화면에는 450,000처럼 쉼표를 찍어서 보여줌)
  function handleAmountChange(event) {
    setAmount(event.target.value.replace(/[^0-9]/g, ''))
  }

  // 날짜는 숫자만, 최대 두 자리
  function handleDayChange(event) {
    setDay(event.target.value.replace(/[^0-9]/g, '').slice(0, 2))
  }

  const displayAmount = amount === '' ? '' : Number(amount).toLocaleString('ko-KR')
  const canSave = amount !== '' && category !== '' && day !== '' && !busy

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
        day: Number(day),
        memo: memo.trim(),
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
        if (event.target === event.currentTarget && !busy) onClose()
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rc-modal-title"
      >
        <header className="modal-header">
          <h2 id="rc-modal-title">{isEdit ? '고정 지출 수정' : '고정 지출 추가'}</h2>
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

          {/* 매달 며칠 */}
          <label className="mfield">
            <span className="mfield-label">매달</span>
            <span className="amount-input rc-day-input">
              <input
                inputMode="numeric"
                placeholder="25"
                value={day}
                onChange={handleDayChange}
                disabled={busy}
              />
              <span className="amount-unit">일</span>
            </span>
            <small className="rc-hint">
              그날이 되면 거래가 자동으로 들어가요. 31일처럼 없는 날짜는 그 달 말일에 들어가요.
            </small>
          </label>

          {/* 메모 */}
          <label className="mfield">
            <span className="mfield-label">
              메모{' '}
              <small className="mfield-hint">
                (선택, {memo.length}/{MEMO_MAX})
              </small>
            </span>
            <input
              className="mfield-input"
              type="text"
              placeholder="예: 월세"
              value={memo}
              maxLength={MEMO_MAX}
              onChange={(event) => setMemo(event.target.value)}
              disabled={busy}
            />
          </label>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="modal-actions">
            <button type="submit" className="btn-save" disabled={!canSave}>
              {busy ? '저장 중...' : isEdit ? '수정' : '저장'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
