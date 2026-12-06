import { formatWon } from '../../utils/format'

/**
 * 홈 - 이번 달 수입 / 지출 / 잔액 카드
 * - current: getSummary 결과 { income, expense, balance }
 */
export default function SummaryCards({ current }) {
  return (
    <section className="summary-cards">
      <div className="card summary-card">
        <span>이번 달 수입</span>
        <strong className="is-income">{formatWon(current.income)}</strong>
      </div>
      <div className="card summary-card">
        <span>이번 달 지출</span>
        <strong className="is-expense">{formatWon(current.expense)}</strong>
      </div>
      <div className="card summary-card">
        <span>잔액</span>
        <strong>{formatWon(current.balance)}</strong>
      </div>
    </section>
  )
}
