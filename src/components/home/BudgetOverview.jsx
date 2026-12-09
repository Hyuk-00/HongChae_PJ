import { useNavigate } from 'react-router-dom'
import { getCategory } from '../../constants/categories'
import { formatWon } from '../../utils/format'
import AsyncContent from '../AsyncContent'

const WARNING_RATE = 80 // 이 % 이상이면 주황색
const SHOW_COUNT = 3 // 사용률이 높은 순으로 3개만

/**
 * 홈 - 예산 사용률 요약
 * - budgets: getBudgetStatus 결과 [{ category, limit, spent, rate, over }]
 * - loading: 불러오는 중이면 true
 * - error: 실패 메시지
 */
export default function BudgetOverview({ loading, error, budgets }) {
  const navigate = useNavigate()
  const top = [...budgets].sort((a, b) => b.rate - a.rate).slice(0, SHOW_COUNT)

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
        isEmpty={top.length === 0}
        stateClassName="home-state"
        empty={
          <div className="home-empty">
            <p>이번 달 예산이 아직 없어요.</p>
            <button
              type="button"
              className="btn-primary-sm"
              onClick={() => navigate('/budget')}
            >
              예산 설정하러 가기
            </button>
          </div>
        }
      >
        <ul className="budget-list">
          {top.map((b) => {
            const category = getCategory(b.category)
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
