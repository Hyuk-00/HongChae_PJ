// 예산 사용률이 높은 카테고리를 골라 홈 경고 배너에 보여 줄 목록을 만든다.
// - 초과(over): 쓴 돈이 한도를 넘음 → 빨강
// - 주의(warning): 사용률이 기준(기본 80%) 이상 → 주황
// 초과가 먼저, 같은 단계에서는 사용률이 높은 순서로 정렬한다.

export const WARNING_RATE = 80

/**
 * @param {{category: string, rate: number, over: boolean}[]} budgets getBudgetStatus 결과
 * @param {number} warningRate 이 % 이상이면 주의
 * @returns {{category: string, rate: number, level: 'over' | 'warning'}[]}
 */
export function budgetAlerts(budgets, warningRate = WARNING_RATE) {
  return budgets
    .filter((budget) => budget.over || budget.rate >= warningRate)
    .map(({ category, rate, over }) => ({
      category,
      rate,
      level: over ? 'over' : 'warning',
    }))
    .sort((a, b) => {
      if (a.level !== b.level) return a.level === 'over' ? -1 : 1
      return b.rate - a.rate
    })
}
