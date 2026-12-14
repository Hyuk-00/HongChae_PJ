import { useEffect, useState } from 'react'
import { getSummary } from '../services/summaryService'
import { getBudgetStatus } from '../services/budgetService'
import { addTransaction } from '../services/transactionService'
import SummaryCards from '../components/home/SummaryCards'
import RecentTransactions from '../components/home/RecentTransactions'
import BudgetOverview from '../components/home/BudgetOverview'
import UpcomingRecurring from '../components/home/UpcomingRecurring'
import BudgetAlerts from '../components/home/BudgetAlerts'
import TransactionModal from '../components/TransactionModal'
import { withErrorLog } from '../utils/withErrorLog'
import { usePageTitle } from '../hooks/usePageTitle'
import { useToast } from '../hooks/useToast'
import {
  currentMonth,
  formatMonthLabel,
  monthRange,
  shiftMonth,
} from '../utils/format'
import './HomePage.css'

// 실패하면 콘솔에 기록이 남도록 감싼 서비스 함수 (Decorator)
const loadSummary = withErrorLog(getSummary, 'getSummary')
const loadBudgetStatus = withErrorLog(getBudgetStatus, 'getBudgetStatus')
const addTx = withErrorLog(addTransaction, 'addTransaction')

/**
 * 홈 화면
 * - 이번 달 합계, 지난달 대비 지출, 최근 거래, 예산 사용률, 빠른 거래 추가
 * - 최근 거래는 subscribeTransactions 구독이라 자동으로 갱신된다.
 */
export default function HomePage() {
  usePageTitle('홈')
  const { showToast } = useToast()
  const month = currentMonth()
  const [summary, setSummary] = useState({ data: null, error: '' })
  const [budgets, setBudgets] = useState({ loaded: false, data: [], error: '' })
  const [modalOpen, setModalOpen] = useState(false)
  // 값이 바뀌면 합계·예산을 다시 불러온다
  const [reloadKey, setReloadKey] = useState(0)

  // 이번 달 + 지난달 합계 불러오기 (화면이 사라진 뒤 도착한 결과는 무시)
  useEffect(() => {
    let ignore = false
    Promise.all([
      loadSummary({ ...monthRange(month), groupBy: 'category' }),
      loadSummary({ ...monthRange(shiftMonth(month, -1)), groupBy: 'category' }),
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
  }, [month, reloadKey])

  // 이번 달 예산 사용률 불러오기
  useEffect(() => {
    let ignore = false
    loadBudgetStatus(month)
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
  }, [month, reloadKey])

  // 저장이 실패하면 에러가 그대로 창(TransactionModal)으로 전달되어 표시된다.
  // getSummary·getBudgetStatus는 구독이 아니라서, 저장 뒤 직접 다시 불러온다.
  async function handleSave(data) {
    await addTx(data)
    showToast('거래를 추가했어요')
    setModalOpen(false)
    setReloadKey((key) => key + 1)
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

      <BudgetAlerts budgets={budgets.data} />

      <SummaryCards
        loading={summary.data === null && !summary.error}
        error={summary.error}
        current={summary.data?.current}
        previous={summary.data?.previous}
      />

      <div className="home-grid">
        {/* 왼쪽 칸: 최근 거래 아래에 다가오는 고정 지출을 같은 너비로 쌓는다 */}
        <div className="home-col">
          <RecentTransactions month={month} onAdd={() => setModalOpen(true)} />
          <UpcomingRecurring />
        </div>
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
