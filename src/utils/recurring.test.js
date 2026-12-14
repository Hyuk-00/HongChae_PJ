import { describe, expect, it } from 'vitest'
import {
  addMonths,
  dateInMonth,
  daysBetween,
  dueDates,
  firstMonth,
  laterMonth,
  nextDueDate,
  upcomingRecurrings,
} from './recurring.js'

describe('addMonths', () => {
  it('해가 바뀌어도 맞게 더한다', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01')
    expect(addMonths('2026-01', -1)).toBe('2025-12')
    expect(addMonths('2026-05', 0)).toBe('2026-05')
  })
})

describe('laterMonth', () => {
  it('더 나중 달을 고른다', () => {
    expect(laterMonth('2026-12', '2027-01')).toBe('2027-01')
    expect(laterMonth('2027-03', '2026-12')).toBe('2027-03')
    expect(laterMonth('2026-12', '2026-12')).toBe('2026-12')
  })
})

describe('dateInMonth', () => {
  it('그 달에 없는 날짜는 말일로 맞춘다', () => {
    expect(dateInMonth('2026-02', 31)).toBe('2026-02-28')
    expect(dateInMonth('2028-02', 30)).toBe('2028-02-29')
    expect(dateInMonth('2026-04', 31)).toBe('2026-04-30')
    expect(dateInMonth('2026-12', 25)).toBe('2026-12-25')
  })
})

describe('firstMonth', () => {
  it('이번 달 날짜가 아직 안 왔으면 이번 달부터', () => {
    expect(firstMonth(25, '2026-12-09')).toBe('2026-12')
  })

  it('오늘이 그 날짜면 이번 달부터', () => {
    expect(firstMonth(9, '2026-12-09')).toBe('2026-12')
  })

  it('이번 달 날짜가 이미 지났으면 다음 달부터 (직접 적은 거래와 겹치지 않게)', () => {
    expect(firstMonth(1, '2026-12-09')).toBe('2027-01')
  })

  it('말일로 맞춰지는 날짜도 계산한다', () => {
    expect(firstMonth(31, '2026-02-10')).toBe('2026-02') // 2월 28일이 아직 안 옴
    expect(firstMonth(31, '2026-02-28')).toBe('2026-02') // 오늘이 2월 말일
  })
})

describe('dueDates', () => {
  it('날짜가 아직 안 왔으면 아무것도 만들지 않는다', () => {
    const result = dueDates('2026-12', 25, '2026-12-09')
    expect(result.dates).toEqual([])
    expect(result.nextMonth).toBe('2026-12')
  })

  it('날짜가 되면 그 달 거래를 만들고 다음 달로 넘어간다', () => {
    const result = dueDates('2026-12', 25, '2026-12-25')
    expect(result.dates).toEqual([{ month: '2026-12', date: '2026-12-25' }])
    expect(result.nextMonth).toBe('2027-01')
  })

  it('앱을 안 연 달들을 한꺼번에 채운다', () => {
    const result = dueDates('2026-10', 5, '2026-12-09')
    expect(result.dates.map((d) => d.date)).toEqual(['2026-10-05', '2026-11-05', '2026-12-05'])
    expect(result.nextMonth).toBe('2027-01')
  })

  it('해가 바뀌는 구간도 이어서 채운다', () => {
    const result = dueDates('2026-11', 15, '2027-01-20')
    expect(result.dates.map((d) => d.date)).toEqual(['2026-11-15', '2026-12-15', '2027-01-15'])
  })

  it('31일은 짧은 달에 말일로 들어간다', () => {
    const result = dueDates('2026-01', 31, '2026-03-31')
    expect(result.dates.map((d) => d.date)).toEqual(['2026-01-31', '2026-02-28', '2026-03-31'])
  })

  it('한 번에 만드는 개수에 상한이 있고, 남은 달은 다음에 이어서 한다', () => {
    const result = dueDates('2020-01', 1, '2026-12-09', 24)
    expect(result.dates).toHaveLength(24)
    expect(result.nextMonth).toBe('2022-01')
  })

  it('같은 입력이면 같은 결과다 (두 번 불러도 같은 거래 날짜)', () => {
    const a = dueDates('2026-10', 5, '2026-12-09')
    const b = dueDates('2026-10', 5, '2026-12-09')
    expect(a).toEqual(b)
  })
})

describe('daysBetween', () => {
  it('날짜 사이의 일 수를 센다 (달·해가 바뀌어도)', () => {
    expect(daysBetween('2026-12-09', '2026-12-10')).toBe(1)
    expect(daysBetween('2026-12-28', '2027-01-03')).toBe(6)
    expect(daysBetween('2026-02-27', '2026-03-01')).toBe(2)
    expect(daysBetween('2026-12-09', '2026-12-09')).toBe(0)
  })
})

describe('nextDueDate', () => {
  it('오늘보다 뒤인 첫 날짜를 고른다', () => {
    expect(nextDueDate('2026-12', 25, '2026-12-09')).toBe('2026-12-25')
  })

  it('오늘 날짜는 이미 거래로 채워지므로 건너뛰고 다음 달 날짜를 고른다', () => {
    expect(nextDueDate('2026-12', 9, '2026-12-09')).toBe('2027-01-09')
  })

  it('아직 채워지지 않은 지난 달은 건너뛴다', () => {
    expect(nextDueDate('2026-10', 5, '2026-12-09')).toBe('2027-01-05')
  })
})

describe('upcomingRecurrings', () => {
  const today = '2026-12-09'
  const item = (id, day, nextMonth = '2026-12', amount = 1000) => ({ id, day, nextMonth, amount })

  it('내일부터 7일 안의 고정 지출만 가까운 순서로 돌려준다', () => {
    const result = upcomingRecurrings(
      [item('a', 16), item('b', 10), item('c', 17), item('d', 9), item('e', 12)],
      today,
    )
    expect(result.map((r) => r.id)).toEqual(['b', 'e', 'a']) // 10일, 12일, 16일 (17일은 8일 뒤, 9일은 오늘)
    expect(result.map((r) => r.daysLeft)).toEqual([1, 3, 7])
  })

  it('말일로 맞춰지는 날짜와 해가 바뀌는 구간도 계산한다', () => {
    const result = upcomingRecurrings([item('x', 31, '2026-12'), item('y', 2, '2027-01')], '2026-12-29')
    expect(result.map((r) => r.date)).toEqual(['2026-12-31', '2027-01-02'])
  })

  it('고정 지출이 없거나 7일 안에 없으면 빈 목록', () => {
    expect(upcomingRecurrings([], today)).toEqual([])
    expect(upcomingRecurrings([item('a', 25)], today)).toEqual([])
  })
})
