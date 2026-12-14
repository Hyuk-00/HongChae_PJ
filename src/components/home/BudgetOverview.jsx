import { useNavigate } from 'react-router-dom'
import { formatWon } from '../../utils/format'
import AsyncContent from '../AsyncContent'
import { budgetRows } from '../../utils/budgetRows'
import './BudgetOverview.css'

const WARNING_RATE = 80 // 이 % 이상이면 주황색

/**
 * 홈 - 예산 사용률 요약
 * - 지출 카테고리 5개가 항상 나온다. 예산을 안 정한 곳은 "미설정"으로 보여준다.
 * - budgets: getBudgetStatus 결과 [{ category, limit, spent, rate, over }]
 * - loading: 불러오는 중이면 true
 * - error: 실패 메시지
 */
export default function BudgetOverview({ loading, error, budgets }) {
  const navigate = useNavigate()
  const rows = budgetRows(budgets)

  return (
    <section className="card home-panel">
      <header className="home-panel-header">
        <h2>예산 사용률</h2>
        <button
          type="button"
          className="link-button"
          onClick={() => navigate('/budget')}
        >
          예산 관리 ›
        </button>
      </header>
      <AsyncContent
        loading={loading}
        error={error}
        stateClassName="home-state"
      >
        <ul className="budget-list">
          {rows.map(({ category, status: b }) => {
            if (!b) {
              return (
                <li key={category.value} className="budget-item is-unset">
                  <div className="budget-row">
                    <span>
                      {category.icon} {category.label}
                    </span>
                    <span className="budget-rate">미설정</span>
                  </div>
                  <div className="budget-bar" />
                </li>
              )
            }
            const tone = b.over
              ? 'is-over'
              : b.rate >= WARNING_RATE
                ? 'is-warning'
                : ''
            return (
              <li key={b.category} className={`budget-item ${tone}`}>
                <div className="budget-row">
                  <span>
                    {category.icon} {category.label}
                  </span>
                  <span className="budget-rate">{b.rate}%</span>
                </div>
                <div className="budget-bar">
                  <span style={{ width: `${Math.min(b.rate, 100)}%` }} />
                </div>
                <div className="budget-detail">
                  {formatWon(b.spent)} / {formatWon(b.limit)}
                </div>
              </li>
            )
          })}
        </ul>
      </AsyncContent>
    </section>
  )
}
