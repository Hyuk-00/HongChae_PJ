import { useEffect, useState } from 'react'
import { getBudgetStatus, getSummary } from '../services/summaryService'
import { addTransaction } from '../services/transactionService'
import SummaryCards from '../components/home/SummaryCards'
import RecentTransactions from '../components/home/RecentTransactions'
import BudgetOverview from '../components/home/BudgetOverview'
import TransactionModal from '../components/TransactionModal'
import {
  currentMonth,
  formatMonthLabel,
  monthRange,
  shiftMonth,
} from '../utils/format'
import './HomePage.css'

/**
 * 홈 화면
 * - 지금 단계: 최근 거래와 예산을 2열로
 * - 최근 거래는 subscribeTransactions 구독이라 자동으로 갱신된다.
 */
export default function HomePage() {
  const month = currentMonth()
  const [summary, setSummary] = useState({ data: null, error: '' })
  const [budgets, setBudgets] = useState({ loaded: false, data: [], error: '' })
  const [modalOpen, setModalOpen] = useState(false)

  // 이번 달 + 지난달 합계 불러오기 (화면이 사라진 뒤 도착한 결과는 무시)
  useEffect(() => {
    let ignore = false
    Promise.all([
      getSummary({ ...monthRange(month), groupBy: 'category' }),
      getSummary({ ...monthRange(shiftMonth(month, -1)), groupBy: 'category' }),
    ])
      .then(([current, previous]) => {
        if (!ignore) setSummary({ data: { current, previous }, error: '' })
      })
      .catch((err) => {
        if (!ignore) {
          setSummary({
            data: null,
            error: err?.message ?? '합계를 불러오지 못했어요.',
          })
        }
      })
    return () => {
      ignore = true
    }
  }, [month])

  // 이번 달 예산 사용률 불러오기
  useEffect(() => {
    let ignore = false
    getBudgetStatus(month)
      .then((data) => {
        if (!ignore) setBudgets({ loaded: true, data, error: '' })
      })
      .catch((err) => {
        if (!ignore) {
          setBudgets({
            loaded: true,
            data: [],
            error: err?.message ?? '예산을 불러오지 못했어요.',
          })
        }
      })
    return () => {
      ignore = true
    }
  }, [month])

  // 저장이 실패하면 에러가 그대로 창(TransactionModal)으로 전달되어 표시된다.
  async function handleSave(data) {
    await addTransaction(data)
    setModalOpen(false)
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>홈</h1>
          <p className="page-subtitle">{formatMonthLabel(month)} 한눈에 보기</p>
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

      <SummaryCards
        loading={summary.data === null && !summary.error}
        error={summary.error}
        current={summary.data?.current}
        previous={summary.data?.previous}
      />

      <div className="home-grid">
        <RecentTransactions month={month} onAdd={() => setModalOpen(true)} />
        <BudgetOverview
          loading={!budgets.loaded}
          error={budgets.error}
          budgets={budgets.data}
        />
      </div>

      {modalOpen && (
        <TransactionModal
          mode="add"
          onSave={handleSave}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  )
}
