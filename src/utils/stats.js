// 통계 화면용 계산 도우미 (화면과 상관없는 순수 함수라 테스트하기 쉽다)
import { getCategory } from '../constants/categories.js'
import { getCategoryColor } from '../constants/categoryColors.js'

// "2026-11" → 30 (그 달의 마지막 날짜)
export function daysInMonth(month) {
  const [year, monthNumber] = month.split('-').map(Number)
  return new Date(year, monthNumber, 0).getDate()
}

// getSummary({ groupBy: 'day' }).items 는 거래가 있는 날만 들어 있다.
// 1일부터 말일까지 모든 날을 만들고, 거래 없는 날은 0원으로 채운다.
// → [{ date: '2026-11-01', day: 1, income: 0, expense: 0 }, ...]
export function fillDays(month, items = []) {
  const byDate = new Map(items.map((item) => [item.key, item]))
  return Array.from({ length: daysInMonth(month) }, (_, index) => {
    const day = index + 1
    const date = `${month}-${String(day).padStart(2, '0')}`
    const found = byDate.get(date)
    return { date, day, income: found?.income ?? 0, expense: found?.expense ?? 0 }
  })
}

// "2026" → { from: "2026-01-01", to: "2026-12-31" } (올해 전체 기간)
export function yearRange(year) {
  return { from: `${year}-01-01`, to: `${year}-12-31` }
}

// getSummary({ groupBy: 'month' }).items 는 거래가 있는 달만 들어 있다.
// 1월~12월 12칸을 만들고, 거래 없는 달은 0원으로 채운다.
// → [{ key: '2026-01', month: 1, income: 0, expense: 0 }, ...]
export function fillMonths(year, items = []) {
  const byKey = new Map(items.map((item) => [item.key, item]))
  return Array.from({ length: 12 }, (_, index) => {
    const month = index + 1
    const key = `${year}-${String(month).padStart(2, '0')}`
    const found = byKey.get(key)
    return { key, month, income: found?.income ?? 0, expense: found?.expense ?? 0 }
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

// 달력 칸 만들기: fillDays 결과(1일~말일)를 일~토 7칸씩 한 주로 묶는다.
// 1일 앞과 말일 뒤의 빈 칸은 null 이다.
// → [[null, null, {date, day, income, expense}, ...], ...]
export function buildCalendar(month, days = []) {
  const [year, monthNumber] = month.split('-').map(Number)
  const firstWeekday = new Date(year, monthNumber - 1, 1).getDay() // 0=일 ~ 6=토
  const cells = [...Array(firstWeekday).fill(null), ...days]
  while (cells.length % 7 !== 0) cells.push(null)
  const weeks = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}
