import { formatWon } from '../../utils/format'

// 지난달 지출과 비교한 문구 (지난달 지출이 없으면 표시하지 않음)
function expenseChange(current, previous) {
  if (!previous) return null
  const diff = current - previous
  if (diff === 0) return { text: '지난달과 같아요', tone: 'same' }
  const rate = Math.round((Math.abs(diff) / previous) * 100)
  return diff > 0
    ? { text: `지난달보다 ${rate}% 더 썼어요`, tone: 'up' }
    : { text: `지난달보다 ${rate}% 덜 썼어요`, tone: 'down' }
}

/**
 * 홈 - 이번 달 수입 / 지출 / 잔액 카드
 * - current, previous: getSummary 결과 { income, expense, balance }
 * - loading: 아직 불러오는 중이면 true / error: 실패 메시지
 */
export default function SummaryCards({ loading, error, current, previous }) {
  if (loading) {
    return <section className="card home-state">합계를 불러오는 중...</section>
  }
  if (error) {
    return (
      <section className="card home-state is-error" role="alert">
        {error}
      </section>
    )
  }

  const change = expenseChange(current.expense, previous?.expense)

  return (
    <section className="summary-cards">
      <div className="card summary-card">
        <span>이번 달 수입</span>
        <strong className="is-income">{formatWon(current.income)}</strong>
      </div>
      <div className="card summary-card">
        <span>이번 달 지출</span>
        <strong className="is-expense">{formatWon(current.expense)}</strong>
        {change && (
          <small className={`summary-change is-${change.tone}`}>
            {change.text}
          </small>
        )}
      </div>
      <div className="card summary-card">
        <span>잔액</span>
        <strong>{formatWon(current.balance)}</strong>
      </div>
    </section>
  )
}
