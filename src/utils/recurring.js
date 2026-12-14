// 고정 지출(매달 같은 날 자동으로 들어가는 거래)의 날짜 계산. 화면·서버와 상관없는 순수 함수라 테스트하기 쉽다.

const pad = (number) => String(number).padStart(2, '0')

// ("2026-12", 1) → "2027-01"
export function addMonths(month, diff) {
  const [year, monthNumber] = month.split('-').map(Number)
  const date = new Date(year, monthNumber - 1 + diff, 1)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`
}

// ("2026-02", 31) → "2026-02-28"  (그 달에 없는 날짜는 말일로 맞춘다)
export function dateInMonth(month, day) {
  const [year, monthNumber] = month.split('-').map(Number)
  const lastDay = new Date(year, monthNumber, 0).getDate()
  return `${month}-${pad(Math.min(day, lastDay))}`
}

// 두 달 중 더 나중 달 ("2026-12", "2027-01" → "2027-01")
export function laterMonth(a, b) {
  return a >= b ? a : b
}

// 고정 지출을 새로 등록했을 때 첫 거래가 들어갈 달.
// 이번 달의 해당 날짜가 아직 오지 않았거나 오늘이면 이번 달, 이미 지났으면 다음 달부터 시작한다.
// (이미 직접 적어 둔 이번 달 거래와 겹쳐서 두 번 들어가지 않게)
export function firstMonth(day, today) {
  const thisMonth = today.slice(0, 7)
  return dateInMonth(thisMonth, day) >= today ? thisMonth : addMonths(thisMonth, 1)
}

// nextMonth부터 오늘까지, 아직 들어가지 않은 거래 날짜를 모두 구한다.
// → { dates: [{ month, date }], nextMonth: 다음에 이어서 볼 달 }
// - 앱을 몇 달 안 열었어도 빠진 달을 한꺼번에 채운다. (한 번에 최대 24달)
// - 아직 오지 않은 날짜는 만들지 않는다.
export function dueDates(nextMonth, day, today, limit = 24) {
  const thisMonth = today.slice(0, 7)
  const dates = []
  let month = nextMonth
  while (month <= thisMonth && dates.length < limit) {
    const date = dateInMonth(month, day)
    if (date > today) break
    dates.push({ month, date })
    month = addMonths(month, 1)
  }
  return { dates, nextMonth: month }
}

// 두 날짜("2026-12-09") 사이의 일 수. (b가 더 나중이면 양수)
export function daysBetween(a, b) {
  const toTime = (value) => {
    const [year, month, day] = value.split('-').map(Number)
    return new Date(year, month - 1, day).getTime()
  }
  return Math.round((toTime(b) - toTime(a)) / 86400000)
}

// 오늘 '다음에' 들어올 거래 날짜. 오늘 이전·오늘 날짜는 앱을 열 때 이미 거래에 채워지므로 건너뛴다.
export function nextDueDate(nextMonth, day, today, limit = 24) {
  let month = nextMonth
  for (let i = 0; i < limit; i += 1) {
    const date = dateInMonth(month, day)
    if (date > today) return date
    month = addMonths(month, 1)
  }
  return null
}

// 앞으로 N일 안(내일부터)에 들어올 고정 지출을 가까운 날짜 순으로 돌려준다.
// → [{ ...고정 지출, date, daysLeft }]
export function upcomingRecurrings(items, today, days = 7) {
  return items
    .map((item) => {
      const date = nextDueDate(item.nextMonth, item.day, today)
      return date ? { ...item, date, daysLeft: daysBetween(today, date) } : null
    })
    .filter((item) => item && item.daysLeft >= 1 && item.daysLeft <= days)
    .sort((a, b) => a.date.localeCompare(b.date) || b.amount - a.amount)
}
