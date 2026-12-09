/**
 * 거래 목록을 조건으로 거른다. (화면 표시용, 원래 목록은 바꾸지 않음)
 * @param {Array} list 거래 목록
 * @param {object} filters
 *   - type: 'all' | 'income' | 'expense'
 */
export function filterTransactions(list, { type = 'all' } = {}) {
  return list.filter((t) => {
    if (type !== 'all' && t.type !== type) return false
    return true
  })
}
