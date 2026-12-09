import { getCategory } from '../constants/categories'

/**
 * 거래 목록을 조건으로 거른다. (화면 표시용, 원래 목록은 바꾸지 않음)
 * @param {Array} list 거래 목록
 * @param {object} filters
 *   - type: 'all' | 'income' | 'expense'
 *   - category: 카테고리 값 (빈 문자열이면 전체)
 *   - query: 검색어 (메모나 카테고리 이름에 들어 있으면 남김, 대소문자 무시)
 */
export function filterTransactions(list, { type = 'all', category = '', query = '' } = {}) {
  const keyword = query.trim().toLowerCase()
  return list.filter((t) => {
    if (type !== 'all' && t.type !== type) return false
    if (category && t.category !== category) return false
    if (keyword) {
      const text = `${t.memo ?? ''} ${getCategory(t.category).label}`.toLowerCase()
      if (!text.includes(keyword)) return false
    }
    return true
  })
}
