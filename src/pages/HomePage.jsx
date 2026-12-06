import { useEffect, useState } from 'react'
import { getSummary } from '../services/summaryService'
import SummaryCards from '../components/home/SummaryCards'
import { currentMonth, formatMonthLabel, monthRange } from '../utils/format'
import './HomePage.css'

/**
 * 홈 화면
 * - 지금 단계: 이번 달 수입/지출/잔액 카드
 */
export default function HomePage() {
  const month = currentMonth()
  const [summary, setSummary] = useState({ data: null })

  // 이번 달 합계 불러오기 (화면이 사라진 뒤 도착한 결과는 무시)
  useEffect(() => {
    let ignore = false
    getSummary({ ...monthRange(month), groupBy: 'category' }).then((data) => {
      if (!ignore) setSummary({ data })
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

      {summary.data && <SummaryCards current={summary.data} />}
    </div>
  )
}
