// 통계 화면용 계산 도우미 (화면과 상관없는 순수 함수라 테스트하기 쉽다)
import { getCategory } from '../constants/categories.js'
import { getCategoryColor } from '../constants/categoryColors.js'

// "2026-11" → 30 (그 달의 마지막 날짜)
export function daysInMonth(month) {
  const [year, monthNumber] = month.split('-').map(Number)
  return new Date(year, monthNumber, 0).getDate()
}

// getSummary({ groupBy: 'day' }).items 는 지출이 있는 날만 들어 있다.
// 1일부터 말일까지 모든 날을 만들고, 지출 없는 날은 0원으로 채운다.
// → [{ date: '2026-11-01', day: 1, expense: 0 }, ...]
export function fillDays(month, items = []) {
  const expenseByDate = new Map(items.map((item) => [item.key, item.expense]))
  return Array.from({ length: daysInMonth(month) }, (_, index) => {
    const day = index + 1
    const date = `${month}-${String(day).padStart(2, '0')}`
    return { date, day, expense: expenseByDate.get(date) ?? 0 }
  })
}

// getSummary({ groupBy: 'category' }).items 에서 지출이 있는 카테고리만 골라
// 많이 쓴 순으로 정렬하고, 이름·아이콘·색·비율(%, 소수점 첫째 자리)을 붙인다.
// → [{ value, label, icon, color, expense, rate }]
export function categoryShares(items = []) {
  const spending = items.filter((item) => item.expense > 0)
  const total = spending.reduce((sum, item) => sum + item.expense, 0)
  return spending
    .map((item) => ({
      ...getCategory(item.key),
      color: getCategoryColor(item.key),
      expense: item.expense,
      rate: Math.round((item.expense / total) * 1000) / 10,
    }))
    .sort((a, b) => b.expense - a.expense)
}
