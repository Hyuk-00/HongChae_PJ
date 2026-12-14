import { CATEGORIES } from '../constants/categories.js'

// 홈 예산 카드에 보여 줄 줄을 만든다. 지출 카테고리 전체가 항상 나오고, 예산을 안 정한 곳은 status가 null이다.
// 순서: 예산을 정한 카테고리를 사용률이 높은 순으로, 그다음 아직 안 정한 카테고리를 목록 순서대로.

/**
 * @param {{category: string, rate: number}[]} budgets getBudgetStatus 결과
 * @returns {{category: {value: string, label: string, icon: string}, status: object | null}[]}
 */
export function budgetRows(budgets) {
  const rows = CATEGORIES.expense.map((category) => ({
    category,
    status: budgets.find((budget) => budget.category === category.value) ?? null,
  }))
  const withBudget = rows.filter((row) => row.status).sort((a, b) => b.status.rate - a.status.rate)
  const withoutBudget = rows.filter((row) => !row.status)
  return [...withBudget, ...withoutBudget]
}
