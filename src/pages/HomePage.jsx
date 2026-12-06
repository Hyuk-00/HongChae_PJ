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
 * - 지금 단계: 빈 상태 안내
 */
export default function HomePage() {
  const month = currentMonth()
  const [summary, setSummary] = useState({ data: null })
  const [budgets, setBudgets] = useState({ loaded: false, data: [] })
  const [modalOpen, setModalOpen] = useState(false)

  // 이번 달 + 지난달 합계 불러오기 (화면이 사라진 뒤 도착한 결과는 무시)
  useEffect(() => {
    let ignore = false
    Promise.all([
      getSummary({ ...monthRange(month), groupBy: 'category' }),
      getSummary({ ...monthRange(shiftMonth(month, -1)), groupBy: 'category' }),
    ]).then(([current, previous]) => {
      if (!ignore) setSummary({ data: { current, previous } })
    })
    return () => {
      ignore = true
    }
  }, [month])

  // 이번 달 예산 사용률 불러오기
  useEffect(() => {
    let ignore = false
    getBudgetStatus(month).then((data) => {
      if (!ignore) setBudgets({ loaded: true, data })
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
        loading={summary.data === null}
        current={summary.data?.current}
        previous={summary.data?.previous}
      />

      <RecentTransactions month={month} onAdd={() => setModalOpen(true)} />
      <BudgetOverview loading={!budgets.loaded} budgets={budgets.data} />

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
