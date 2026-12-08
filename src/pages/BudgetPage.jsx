import { useEffect, useState } from 'react'
import { getBudgetStatus } from '../services/budgetService'
import { CATEGORIES } from '../constants/categories'
import {
  currentMonth,
  formatMonthLabel,
  formatWon,
} from '../utils/format'
import './BudgetPage.css'

// 지출 카테고리 전체에 예산 현황을 붙인다. 예산이 없는 카테고리는 status: null
function mergeWithCategories(budgets) {
  return CATEGORIES.expense.map((category) => ({
    category,
    status: budgets.find((b) => b.category === category.value) ?? null,
  }))
}

/**
 * 예산 화면
 * - 지금 단계: 카테고리별 예산 카드와 사용률 막대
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
  const rows = mergeWithCategories(result.budgets)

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

        <section className="bp-grid">
          {rows.map(({ category, status }) => {
            return (
              <button
                key={category.value}
                type="button"
                className={'card bp-card'}
              >
                <div className="bp-card-head">
                  <span className="bp-card-name">
                    <span aria-hidden="true">{category.icon}</span>{' '}
                    {category.label}
                  </span>
                </div>
                {status ? (
                  <>
                    <div className="bp-card-rate">{status.rate}%</div>
                    <div className="bp-bar">
                      <span
                        style={{ width: `${Math.min(status.rate, 100)}%` }}
                      />
                    </div>
                    <div className="bp-card-detail">
                      {formatWon(status.spent)} / {formatWon(status.limit)}
                    </div>
                  </>
                ) : (
                  <p className="bp-card-empty">예산 미설정 · 눌러서 정하기</p>
                )}
              </button>
            )
          })}
        </section>
    </div>
  )
}
