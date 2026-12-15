// 이번 달 지출을 지난달 같은 일수와 비교하는 계산 도우미 (화면과 상관없는 순수 함수)
import { daysInMonth } from './stats.js'
import { shiftMonth } from './format.js'

function pad(number) {
  return String(number).padStart(2, '0')
}

/**
 * 오늘이 몇 일이면, 이번 달 1일~오늘과 지난달 1일~같은 날짜를 비교할 기간을 만든다.
 * 지난달이 더 짧아서 그 날짜가 없으면(예: 3월 31일 → 2월) 지난달 말일까지로 맞춘다.
 * @param {string} todayString "YYYY-MM-DD"
 * @returns {{days: number, previousDays: number, current: {from: string, to: string}, previous: {from: string, to: string}}}
 */
export function sameDaysRanges(todayString) {
  const month = todayString.slice(0, 7)
  const day = Number(todayString.slice(8, 10))
  const previousMonth = shiftMonth(month, -1)
  const previousDays = Math.min(day, daysInMonth(previousMonth))
  return {
    days: day,
    previousDays,
    current: { from: `${month}-01`, to: todayString },
    previous: { from: `${previousMonth}-01`, to: `${previousMonth}-${pad(previousDays)}` },
  }
}

/**
 * 두 기간의 지출을 비교한다.
 * - state: 'more' 더 씀 / 'less' 덜 씀 / 'same' 똑같음 / 'none' 둘 다 0원
 * - diff: 차이 금액 (항상 0 이상)
 * - percent: 지난달 대비 %, 소수점 없이 반올림. 지난달이 0원이면 계산할 수 없어 null
 * @param {number} current 이번 달 지출
 * @param {number} previous 지난달 같은 일수 지출
 */
export function compareSpending(current, previous) {
  if (current === 0 && previous === 0) return { state: 'none', diff: 0, percent: null }
  const diff = current - previous
  if (diff === 0) return { state: 'same', diff: 0, percent: 0 }
  return {
    state: diff > 0 ? 'more' : 'less',
    diff: Math.abs(diff),
    percent: previous > 0 ? Math.round((Math.abs(diff) / previous) * 100) : null,
  }
}
