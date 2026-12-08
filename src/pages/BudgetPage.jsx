import { currentMonth, formatMonthLabel } from '../utils/format'
import './BudgetPage.css'

/**
 * 예산 화면
 * - 지금 단계: 제목과 이번 달 표시
 */
export default function BudgetPage() {
  const month = currentMonth()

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
    </div>
  )
}
