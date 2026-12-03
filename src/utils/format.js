// 화면 표시용 날짜·금액 도우미 (계산 규칙이 아니라 '보여주는 모양'만 다룬다)

const wonFormatter = new Intl.NumberFormat('ko-KR')
const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토']

function pad(number) {
  return String(number).padStart(2, '0')
}

// 3000 → "3,000원"
export function formatWon(amount) {
  return `${wonFormatter.format(amount)}원`
}

// Date → "2026-11-25" (내 컴퓨터 시간, 한국이면 KST 기준)
export function toDateString(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

// 오늘 → "2026-11-25"
export function today() {
  return toDateString(new Date())
}

// 이번 달 → "2026-11"
export function currentMonth() {
  return today().slice(0, 7)
}

// ("2026-11", -1) → "2026-10"
export function shiftMonth(month, diff) {
  const [year, monthNumber] = month.split('-').map(Number)
  const date = new Date(year, monthNumber - 1 + diff, 1)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`
}

// "2026-11" → { from: "2026-11-01", to: "2026-11-30" } (subscribeTransactions에 넣는 기간)
export function monthRange(month) {
  const [year, monthNumber] = month.split('-').map(Number)
  const lastDay = new Date(year, monthNumber, 0).getDate()
  return { from: `${month}-01`, to: `${month}-${pad(lastDay)}` }
}

// "2026-11" → "2026년 11월"
export function formatMonthLabel(month) {
  const [year, monthNumber] = month.split('-')
  return `${year}년 ${Number(monthNumber)}월`
}

// "2026-11-25" → "11월 25일 (수)"
export function formatDateLabel(dateString) {
  const date = new Date(`${dateString}T00:00:00`)
  return `${date.getMonth() + 1}월 ${date.getDate()}일 (${DAY_NAMES[date.getDay()]})`
}
