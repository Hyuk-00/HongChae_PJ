// 예산을 지키려면 남은 기간 동안 하루에 얼마까지 쓸 수 있는지 계산한다. (화면 모양은 다루지 않는다)

/**
 * 오늘을 포함해 이번 달에 남은 일수. ("2026-12-14" → 18, 말일이면 1)
 * @param {string} dateString "YYYY-MM-DD"
 */
export function daysLeftInMonth(dateString) {
  const [year, month, day] = dateString.split('-').map(Number)
  const lastDay = new Date(year, month, 0).getDate() // 다음 달 0일 = 이번 달 마지막 날
  return lastDay - day + 1
}

/**
 * 예산 하나(또는 합계)에서 하루에 쓸 수 있는 금액을 구한다.
 * - state: 'ok' 남음 / 'used' 딱 다 씀 / 'over' 넘김
 * - remaining: 남은 금액 (넘겼으면 음수)
 * - perDay: 하루 사용 가능 금액 (원 단위로 내림, 남지 않았으면 0)
 * @param {number} limit 예산
 * @param {number} spent 이미 쓴 금액
 * @param {number} daysLeft 오늘 포함 남은 일수
 */
export function dailyAllowance(limit, spent, daysLeft) {
  const remaining = limit - spent
  if (remaining < 0) return { state: 'over', remaining, perDay: 0 }
  if (remaining === 0) return { state: 'used', remaining, perDay: 0 }
  return { state: 'ok', remaining, perDay: Math.floor(remaining / Math.max(daysLeft, 1)) }
}

/**
 * 예산을 정한 카테고리 전체를 합쳐서 계산한다. 예산이 하나도 없으면 null.
 * @param {{limit: number, spent: number}[]} budgets getBudgetStatus 결과
 * @param {number} daysLeft 오늘 포함 남은 일수
 */
export function totalAllowance(budgets, daysLeft) {
  if (budgets.length === 0) return null
  const limit = budgets.reduce((sum, budget) => sum + budget.limit, 0)
  const spent = budgets.reduce((sum, budget) => sum + budget.spent, 0)
  return { limit, spent, ...dailyAllowance(limit, spent, daysLeft) }
}
