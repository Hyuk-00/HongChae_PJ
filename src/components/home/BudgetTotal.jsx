import { formatWon } from '../../utils/format'
import './BudgetTotal.css'

// 큰 글자로 보여 줄 값
function valueText(total) {
  if (total.state === 'over') return `${formatWon(-total.remaining)} 초과`
  if (total.state === 'used') return '모두 사용'
  return formatWon(total.perDay)
}

/**
 * 홈 예산 카드 맨 위 - 예산 합계로 계산한 하루 사용 가능 금액
 * - total: totalAllowance 결과 (예산이 하나도 없으면 null → 아무것도 그리지 않는다)
 * - daysLeft: 오늘 포함 이번 달 남은 일수
 */
export default function BudgetTotal({ total, daysLeft }) {
  if (!total) return null

  return (
    <div className={`budget-total is-${total.state}`}>
      <span className="budget-total-label">
        {total.state === 'ok' ? '하루에 쓸 수 있는 금액' : '예산 합계'}
      </span>
      <strong className="budget-total-value">{valueText(total)}</strong>
      <span className="budget-total-sub">
        남은 예산 {formatWon(Math.max(total.remaining, 0))} · 남은 {daysLeft}일
      </span>
    </div>
  )
}
