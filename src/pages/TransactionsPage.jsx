import { useEffect, useMemo, useState } from 'react'
import {
  addTransaction,
  subscribeTransactions,
} from '../services/transactionService'
import TransactionModal from '../components/TransactionModal'
import { getCategory } from '../constants/categories'
import {
  currentMonth,
  formatDateLabel,
  formatMonthLabel,
  formatWon,
  monthRange,
  shiftMonth,
} from '../utils/format'
import './TransactionsPage.css'

const EMPTY_LIST = []

/**
 * 거래 내역 화면
 * - 월을 고르면 그 달의 거래를 subscribeTransactions로 구독한다. (목록이 바뀌면 자동 갱신)
 * - + 버튼을 누르면 거래 추가 창이 열린다. (수정·삭제는 다음 단계)
 */
export default function TransactionsPage() {
  const [month, setMonth] = useState(currentMonth())
  // 어떤 달의 결과인지 같이 저장해서, 달을 바꾸면 자동으로 '불러오는 중'이 된다.
  const [result, setResult] = useState({ month: null, list: [], error: '' })
  // 거래 추가 창 열림 여부
  const [modalOpen, setModalOpen] = useState(false)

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

  // 날짜별로 묶기 (최신 날짜가 위로)
  const groups = useMemo(() => {
    const sorted = [...list].sort((a, b) => b.date.localeCompare(a.date))
    const byDate = new Map()
    for (const t of sorted) {
      if (!byDate.has(t.date)) byDate.set(t.date, [])
      byDate.get(t.date).push(t)
    }
    return [...byDate.entries()]
  }, [list])

  // 저장이 실패하면 에러가 그대로 창(TransactionModal)으로 전달되어 표시된다.
  async function handleSave(data) {
    await addTransaction(data)
    setModalOpen(false)
  }

  const isCurrentMonth = month >= currentMonth()

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>거래 내역</h1>
          <p className="page-subtitle">수입과 지출을 기록하고 확인해요.</p>
        </div>
        <button
          type="button"
          className="btn-add"
          onClick={() => setModalOpen(true)}
          aria-label="거래 추가"
        >
          +
        </button>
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

      <section className="card tx-card">
        {loading ? (
          <p className="state-text">불러오는 중...</p>
        ) : result.error ? (
          <p className="state-text is-error" role="alert">
            {result.error}
          </p>
        ) : groups.length === 0 ? (
          <div className="empty">
            <p className="empty-icon" aria-hidden="true">
              🗒️
            </p>
            <p>{formatMonthLabel(month)}에는 아직 기록이 없어요.</p>
            <button
              type="button"
              className="btn-primary-sm"
              onClick={() => setModalOpen(true)}
            >
              첫 거래 추가하기
            </button>
          </div>
        ) : (
          groups.map(([date, items]) => (
            <div key={date} className="tx-group">
              <h3 className="tx-date">{formatDateLabel(date)}</h3>
              <ul className="tx-list">
                {items.map((t) => {
                  const category = getCategory(t.category)
                  const isIncome = t.type === 'income'
                  return (
                    <li key={t.id}>
                      <div className="tx-item">
                        <span className="tx-icon" aria-hidden="true">
                          {category.icon}
                        </span>
                        <span className="tx-info">
                          <span className="tx-title">
                            {t.memo || category.label}
                          </span>
                          <span className="tx-sub">{category.label}</span>
                        </span>
                        <span
                          className={`tx-amount ${isIncome ? 'is-income' : 'is-expense'}`}
                        >
                          {isIncome ? '+' : '-'} {formatWon(t.amount)}
                        </span>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))
        )}
      </section>

      {modalOpen && (
        <TransactionModal
          onSave={handleSave}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  )
}
