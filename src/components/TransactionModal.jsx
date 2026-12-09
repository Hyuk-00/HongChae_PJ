import { useEffect, useState } from 'react'
import { CATEGORIES } from '../constants/categories'
import { today } from '../utils/format'
import ConfirmDialog from './ConfirmDialog'
import './TransactionModal.css'

const MEMO_MAX = 30

/**
 * 거래 추가 / 수정 창
 * - mode: 'add' 또는 'edit'
 * - initial: 수정할 거래 (edit일 때만)
 * - onSave(data), onDelete(): 실패하면 계약서 에러를 던진다 → message를 창 안에 표시
 * - 삭제는 확인 창(ConfirmDialog)에 '삭제 명령(command)'을 맡겨서 실행한다.
 * - 금액 범위, 미래 날짜 같은 '규칙 검사'는 서비스(B)가 하고, 화면은 결과만 보여준다.
 */
export default function TransactionModal({
  mode,
  initial,
  onSave,
  onDelete,
  onClose,
}) {
  const isEdit = mode === 'edit'

  const [type, setType] = useState(initial?.type ?? 'expense')
  const [amount, setAmount] = useState(initial ? String(initial.amount) : '')
  const [category, setCategory] = useState(initial?.category ?? '')
  const [date, setDate] = useState(initial?.date ?? today())
  const [memo, setMemo] = useState(initial?.memo ?? '')

  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false) // false / 'save'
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
  const canSave = amount !== '' && category !== '' && date !== '' && !busy

  async function handleSubmit(event) {
    event.preventDefault()
    if (!canSave) return

    setError('')
    setBusy('save')
    try {
      await onSave({
        type,
        amount: Number(amount),
        category,
        date,
        memo: memo.trim(),
      })
      // 성공하면 부모가 창을 닫는다.
    } catch (err) {
      setError(err?.message ?? '저장하지 못했어요. 잠시 후 다시 시도해 주세요.')
      setBusy(false)
    }
  }

  // 확인 창에 맡길 '삭제 명령'. 확인 창은 execute()만 부른다. (Command 패턴)
  const deleteCommand = {
    title: '거래 삭제',
    message: '이 거래를 삭제할까요? 삭제하면 되돌릴 수 없어요.',
    confirmLabel: '삭제',
    execute: onDelete, // 실패하면 확인 창이 에러 메시지를 보여준다
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        // 창 바깥(어두운 배경)을 누르면 닫기
        if (event.target === event.currentTarget && !busy && !confirming) {
          onClose()
        }
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tx-modal-title"
      >
        <header className="modal-header">
          <h2 id="tx-modal-title">{isEdit ? '거래 수정' : '거래 추가'}</h2>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            disabled={Boolean(busy)}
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
              disabled={Boolean(busy)}
            >
              지출
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={type === 'income'}
              className={`type-option${type === 'income' ? ' is-income' : ''}`}
              onClick={() => changeType('income')}
              disabled={Boolean(busy)}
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
                disabled={Boolean(busy)}
                autoFocus={!isEdit}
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
                  disabled={Boolean(busy)}
                >
                  <span aria-hidden="true">{c.icon}</span>
                  {c.label}
                </button>
              ))}
            </div>
          </fieldset>

          {/* 날짜 */}
          <label className="mfield">
            <span className="mfield-label">날짜</span>
            <input
              className="mfield-input"
              type="date"
              value={date}
              max={today()}
              onChange={(event) => setDate(event.target.value)}
              disabled={Boolean(busy)}
            />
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
              placeholder="예: 떡볶이"
              value={memo}
              maxLength={MEMO_MAX}
              onChange={(event) => setMemo(event.target.value)}
              disabled={Boolean(busy)}
            />
          </label>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="modal-actions">
            {isEdit && (
              <button
                type="button"
                className="btn-delete"
                onClick={() => setConfirming(true)}
                disabled={Boolean(busy)}
              >
                삭제
              </button>
            )}
            <button type="submit" className="btn-save" disabled={!canSave}>
              {busy === 'save' ? '저장 중...' : '저장'}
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
