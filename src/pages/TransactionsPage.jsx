import { useState } from 'react'
import { currentMonth, formatMonthLabel, shiftMonth } from '../utils/format'
import './TransactionsPage.css'

/**
 * 거래 내역 화면
 * - 지금 단계: 월 이동만
 */
export default function TransactionsPage() {
  const [month, setMonth] = useState(currentMonth())

  // 이번 달보다 미래로는 못 가게
  const isCurrentMonth = month >= currentMonth()

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>거래 내역</h1>
          <p className="page-subtitle">수입과 지출을 기록하고 확인해요.</p>
        </div>
      </header>

      <div className="month-nav">
        <button
          type="button"
          onClick={() => setMonth((m) => shiftMonth(m, -1))}
          aria-label="이전 달"
        >
          ‹
        </button>
        <strong>{formatMonthLabel(month)}</strong>
        <button
          type="button"
          onClick={() => setMonth((m) => shiftMonth(m, 1))}
          disabled={isCurrentMonth}
          aria-label="다음 달"
        >
          ›
        </button>
      </div>
    </div>
  )
}
