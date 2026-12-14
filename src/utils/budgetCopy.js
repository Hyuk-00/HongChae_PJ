// 지난달 예산을 이번 달로 가져올 때, 실제로 새로 저장할 예산만 골라낸다.
// - 이번 달에 이미 정해 둔 카테고리는 덮어쓰지 않는다. (사용자가 직접 정한 값을 지키기 위해)
// - 한도가 없거나 0 이하인 항목은 가져오지 않는다.

/**
 * @param {{category: string, limit: number}[]} previous 지난달 예산 목록
 * @param {{category: string}[]} current 이번 달에 이미 있는 예산 목록
 * @returns {{category: string, limit: number}[]} 이번 달로 가져올 예산
 */
export function budgetsToCopy(previous, current) {
  const taken = new Set(current.map((budget) => budget.category))
  return previous
    .filter((budget) => budget.limit > 0 && !taken.has(budget.category))
    .map(({ category, limit }) => ({ category, limit }))
}
