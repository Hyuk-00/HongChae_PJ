/**
 * 거래 목록을 조건으로 거른다. (화면 표시용, 원래 목록은 바꾸지 않음)
 * @param {Array} list 거래 목록
 * @param {object} filters
 *   - type: 'all' | 'income' | 'expense'
 *   - category: 카테고리 값 (빈 문자열이면 전체)
 */
export function filterTransactions(list, { type = 'all', category = '' } = {}) {
  return list.filter((t) => {
    if (type !== 'all' && t.type !== type) return false
    if (category && t.category !== category) return false
    return true
  })
}
