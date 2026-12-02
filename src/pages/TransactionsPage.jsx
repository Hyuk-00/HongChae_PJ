import { useEffect, useMemo, useState } from 'react'
import { subscribeTransactions } from '../services/transactionService'
import {
  currentMonth,
  formatMonthLabel,
  formatWon,
  monthRange,
  shiftMonth,
} from '../utils/format'
import './TransactionsPage.css'

const EMPTY_LIST = []

/**
 * 거래 내역 화면
 * - 지금 단계: 월 이동 + 그 달의 수입/지출/잔액 합계
 * - 월을 고르면 그 달의 거래를 subscribeTransactions로 구독한다. (목록이 바뀌면 자동 갱신)
 */
export default function TransactionsPage() {
  const [month, setMonth] = useState(currentMonth())
  // 어떤 달의 결과인지 같이 저장해서, 달을 바꾸면 자동으로 '불러오는 중'이 된다.
  const [result, setResult] = useState({ month: null, list: [], error: '' })

  useEffect(() => {
    try {
      // 돌려받은 '구독 해제 함수'를 그대로 반환 → 달이 바뀌거나 화면이 사라지면 해제
      return subscribeTransactions(monthRange(month), (list) => {
        setResult({ month, list, error: '' })
      })
    } catch (err) {
      setResult({
        month,
        list: [],
        error: err?.message ?? '목록을 불러오지 못했어요.',
      })
    }
  }, [month])

  const loading = result.month !== month
  const list = loading ? EMPTY_LIST : result.list

  // 화면 위쪽 카드에 보여줄 이 달의 합계
  const totals = useMemo(
    () =>
      list.reduce(
        (sum, t) => {
          if (t.type === 'income') sum.income += t.amount
          else sum.expense += t.amount
          return sum
        },
        { income: 0, expense: 0 },
      ),
    [list],
  )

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

      <section className="summary-cards">
        <div className="card summary-card">
          <span>수입</span>
          <strong className="is-income">{formatWon(totals.income)}</strong>
        </div>
        <div className="card summary-card">
          <span>지출</span>
          <strong className="is-expense">{formatWon(totals.expense)}</strong>
        </div>
        <div className="card summary-card">
          <span>잔액</span>
          <strong>{formatWon(totals.income - totals.expense)}</strong>
        </div>
      </section>
    </div>
  )
}
