import { useNavigate } from 'react-router-dom'
import { formatWon, today } from '../../utils/format'
import AsyncContent from '../AsyncContent'
import BudgetTotal from './BudgetTotal'
import { budgetRows } from '../../utils/budgetRows'
import {
  dailyAllowance,
  daysLeftInMonth,
  totalAllowance,
} from '../../utils/dailyAllowance'
import './BudgetOverview.css'

const WARNING_RATE = 80 // 이 % 이상이면 주황색

// 카테고리 줄 아래에 작게 보여 줄 글자
function dailyText(allowance, daysLeft) {
  if (allowance.state === 'over') return `예산을 ${formatWon(-allowance.remaining)} 넘었어요`
  if (allowance.state === 'used') return '예산을 모두 썼어요'
  return `하루 ${formatWon(allowance.perDay)} · 남은 ${daysLeft}일`
}

/**
 * 홈 - 예산 사용률 요약
 * - 지출 카테고리 5개가 항상 나온다. 예산을 안 정한 곳은 "미설정"으로 보여준다.
 * - 맨 위에는 예산 합계로 계산한 하루 사용 가능 금액, 각 줄에는 카테고리별 하루 사용 가능 금액을 보여준다.
 * - budgets: getBudgetStatus 결과 [{ category, limit, spent, rate, over }]
 * - loading: 불러오는 중이면 true
 * - error: 실패 메시지
 */
export default function BudgetOverview({ loading, error, budgets }) {
  const navigate = useNavigate()
  const rows = budgetRows(budgets)
  const daysLeft = daysLeftInMonth(today())
  const total = totalAllowance(budgets, daysLeft)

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
        <BudgetTotal total={total} daysLeft={daysLeft} />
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
                <div className="budget-daily">
                  {dailyText(dailyAllowance(b.limit, b.spent, daysLeft), daysLeft)}
                </div>
              </li>
            )
          })}
        </ul>
      </AsyncContent>
    </section>
  )
}
