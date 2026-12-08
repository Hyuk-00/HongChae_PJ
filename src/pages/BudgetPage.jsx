import { useEffect, useState } from 'react'
import { getBudgetStatus } from '../services/budgetService'
import { getCategory } from '../constants/categories'
import { currentMonth, formatMonthLabel, formatWon } from '../utils/format'
import './BudgetPage.css'

/**
 * 예산 화면
 * - 지금 단계: getBudgetStatus로 이번 달 예산 현황을 불러와 글자로 표시
 */
export default function BudgetPage() {
  const month = currentMonth()
  const [result, setResult] = useState({ month: null, budgets: [] })

  // 이 달의 예산 현황 불러오기 (화면이 사라진 뒤 도착한 결과는 무시)
  useEffect(() => {
    let ignore = false
    getBudgetStatus(month).then((budgets) => {
      if (!ignore) setResult({ month, budgets })
    })
    return () => {
      ignore = true
    }
  }, [month])

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>예산</h1>
          <p className="page-subtitle">
            카테고리별 예산을 정하고 사용률을 확인해요.
          </p>
        </div>
      </header>

      <div className="month-nav">
        <strong>{formatMonthLabel(month)}</strong>
      </div>

      <ul className="bp-temp">
        {result.budgets.map((b) => (
          <li key={b.category}>
            {getCategory(b.category).label}: {formatWon(b.spent)} /{' '}
            {formatWon(b.limit)} ({b.rate}%)
          </li>
        ))}
      </ul>
    </div>
  )
}
