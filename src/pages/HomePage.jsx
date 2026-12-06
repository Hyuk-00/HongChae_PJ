import { useEffect, useState } from 'react'
import { getSummary } from '../services/summaryService'
import {
  currentMonth,
  formatMonthLabel,
  formatWon,
  monthRange,
} from '../utils/format'
import './HomePage.css'

/**
 * 홈 화면
 * - 지금 단계: 이번 달 합계를 getSummary로 불러와 글자로 표시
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

      {summary.data && (
        <p className="home-temp">
          수입 {formatWon(summary.data.income)} · 지출{' '}
          {formatWon(summary.data.expense)} · 잔액{' '}
          {formatWon(summary.data.balance)}
        </p>
      )}
    </div>
  )
}
