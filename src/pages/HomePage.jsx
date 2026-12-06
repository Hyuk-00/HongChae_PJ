import { useEffect, useState } from 'react'
import { getSummary } from '../services/summaryService'
import SummaryCards from '../components/home/SummaryCards'
import RecentTransactions from '../components/home/RecentTransactions'
import {
  currentMonth,
  formatMonthLabel,
  monthRange,
  shiftMonth,
} from '../utils/format'
import './HomePage.css'

/**
 * 홈 화면
 * - 지금 단계: 합계 카드 + 최근 거래 5건
 */
export default function HomePage() {
  const month = currentMonth()
  const [summary, setSummary] = useState({ data: null })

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

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>홈</h1>
          <p className="page-subtitle">{formatMonthLabel(month)} 한눈에 보기</p>
        </div>
      </header>

      {summary.data && (
        <SummaryCards
          current={summary.data.current}
          previous={summary.data.previous}
        />
      )}

      <RecentTransactions month={month} />
    </div>
  )
}
