import { useNavigate } from 'react-router-dom'
import { getCategory } from '../../constants/categories'
import { budgetAlerts } from '../../utils/budgetAlerts'

const SHOW_COUNT = 3 // 가장 심한 것부터 3개만

// 경고 한 줄의 문장
function messageOf({ category, rate, level }) {
  const label = getCategory(category).label
  return level === 'over'
    ? `${label} 예산을 초과했어요 (${rate}%)`
    : `${label} 예산의 ${rate}%를 썼어요`
}

/**
 * 홈 맨 위 예산 경고 배너
 * - budgets: getBudgetStatus 결과. 80% 이상이거나 초과한 카테고리가 없으면 아무것도 그리지 않는다.
 */
export default function BudgetAlerts({ budgets }) {
  const navigate = useNavigate()
  const alerts = budgetAlerts(budgets)
  if (alerts.length === 0) return null

  const shown = alerts.slice(0, SHOW_COUNT)
  const rest = alerts.length - shown.length
  // 하나라도 초과면 빨강, 아니면 주황
  const tone = shown[0].level === 'over' ? 'is-over' : 'is-warning'

  return (
    <section className={`budget-alert ${tone}`} aria-label="예산 알림">
      <span className="budget-alert-icon" aria-hidden="true">
        ⚠️
      </span>
      <ul className="budget-alert-list">
        {shown.map((alert) => (
          <li key={alert.category}>{messageOf(alert)}</li>
        ))}
        {rest > 0 && <li>그 밖에 {rest}개 예산도 확인해 주세요</li>}
      </ul>
      <button
        type="button"
        className="link-button"
        onClick={() => navigate('/budget')}
      >
        예산 보기 ›
      </button>
    </section>
  )
}
