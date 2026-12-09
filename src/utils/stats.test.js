import { afterEach, describe, expect, it, vi } from 'vitest'
import { buildCalendar, categoryShares, daysInMonth, fillDays, fillMonths, yearRange } from './stats.js'
import { currentMonth, formatMonthLabel, monthRange, shiftMonth } from './format.js'

describe('daysInMonth', () => {
  it('달마다 마지막 날짜를 돌려준다 (윤년 포함)', () => {
    expect(daysInMonth('2026-11')).toBe(30)
    expect(daysInMonth('2026-12')).toBe(31)
    expect(daysInMonth('2026-02')).toBe(28)
    expect(daysInMonth('2028-02')).toBe(29)
  })
})

describe('fillDays', () => {
  it('거래 없는 날도 0원으로 채워 1일부터 말일까지 만든다', () => {
    const days = fillDays('2026-11', [
      { key: '2026-11-03', income: 0, expense: 5000 },
      { key: '2026-11-30', income: 0, expense: 1200 },
    ])
    expect(days).toHaveLength(30)
    expect(days[0]).toEqual({ date: '2026-11-01', day: 1, income: 0, expense: 0 })
    expect(days[2]).toEqual({ date: '2026-11-03', day: 3, income: 0, expense: 5000 })
    expect(days[29].expense).toBe(1200)
  })

  it('거래가 하나도 없으면 수입·지출 모두 0원이다', () => {
    const days = fillDays('2026-12', [])
    expect(days).toHaveLength(31)
    expect(days.every((d) => d.expense === 0 && d.income === 0)).toBe(true)
  })
})

describe('categoryShares', () => {
  const items = [
    { key: 'food', income: 0, expense: 30000 },
    { key: 'transport', income: 0, expense: 10000 },
    { key: 'shopping', income: 0, expense: 60000 },
    { key: 'salary', income: 500000, expense: 0 }, // 수입만 있는 항목은 제외
  ]

  it('지출 많은 순으로 정렬하고 수입만 있는 항목은 뺀다', () => {
    const shares = categoryShares(items)
    expect(shares.map((s) => s.value)).toEqual(['shopping', 'food', 'transport'])
  })

  it('이름·색·비율이 붙고 비율 합이 약 100%다', () => {
    const shares = categoryShares(items)
    expect(shares[0]).toMatchObject({ label: '쇼핑', rate: 60, expense: 60000 })
    expect(shares[0].color).toMatch(/^#/)
    const sum = shares.reduce((total, s) => total + s.rate, 0)
    expect(sum).toBeGreaterThan(99.5)
    expect(sum).toBeLessThan(100.5)
  })

  it('같은 카테고리는 순위가 바뀌어도 같은 색이다', () => {
    const a = categoryShares([{ key: 'food', income: 0, expense: 100 }, { key: 'etc', income: 0, expense: 1 }])
    const b = categoryShares([{ key: 'food', income: 0, expense: 1 }, { key: 'etc', income: 0, expense: 100 }])
    const colorOf = (shares, value) => shares.find((s) => s.value === value).color
    expect(colorOf(a, 'food')).toBe(colorOf(b, 'food'))
  })

  it('지출이 없으면 빈 목록이다', () => {
    expect(categoryShares([])).toEqual([])
    expect(categoryShares([{ key: 'salary', income: 1000, expense: 0 }])).toEqual([])
  })
})

describe('buildCalendar', () => {
  it('한 주는 7칸이고, 1일은 그 요일 칸에서 시작한다', () => {
    // 2026-12-01 은 화요일(2)
    const weeks = buildCalendar('2026-12', fillDays('2026-12'))
    expect(weeks.every((week) => week.length === 7)).toBe(true)
    expect(weeks[0].slice(0, 2)).toEqual([null, null])
    expect(weeks[0][2].day).toBe(1)
  })

  it('말일까지 빠짐없이 들어가고 뒤쪽은 빈 칸으로 채운다', () => {
    const weeks = buildCalendar('2026-12', fillDays('2026-12'))
    const filled = weeks.flat().filter(Boolean)
    expect(filled).toHaveLength(31)
    expect(filled[30].day).toBe(31)
    expect(weeks.flat().length % 7).toBe(0)
  })

  it('수입·지출 금액이 날짜 칸에 그대로 담긴다', () => {
    const days = fillDays('2026-12', [{ key: '2026-12-08', income: 30000, expense: 48000 }])
    const cell = buildCalendar('2026-12', days).flat().find((c) => c && c.day === 8)
    expect(cell.income).toBe(30000)
    expect(cell.expense).toBe(48000)
  })
})

describe('yearRange / fillMonths', () => {
  it('올해 전체 기간은 1월 1일부터 12월 31일까지다', () => {
    expect(yearRange('2026')).toEqual({ from: '2026-01-01', to: '2026-12-31' })
  })

  it('거래 없는 달도 0원으로 채워 12칸을 만든다', () => {
    const months = fillMonths('2026', [
      { key: '2026-03', income: 0, expense: 70000 },
      { key: '2026-12', income: 500000, expense: 1200 },
    ])
    expect(months).toHaveLength(12)
    expect(months[0]).toEqual({ key: '2026-01', month: 1, income: 0, expense: 0 })
    expect(months[2]).toEqual({ key: '2026-03', month: 3, income: 0, expense: 70000 })
    expect(months[11]).toEqual({ key: '2026-12', month: 12, income: 500000, expense: 1200 })
  })
})

describe('해가 바뀔 때 (2026년 12월 → 2027년 1월)', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('2026년 12월 31일 밤에는 아직 "2026년 12월"이다', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59, 59))
    expect(formatMonthLabel(currentMonth())).toBe('2026년 12월')
  })

  it('2027년 1월 1일 0시가 되면 "2027년 1월"로 바뀌고 지난달은 "2026년 12월"이다', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2027, 0, 1, 0, 0, 1))
    const thisMonth = currentMonth()
    expect(formatMonthLabel(thisMonth)).toBe('2027년 1월')
    expect(formatMonthLabel(shiftMonth(thisMonth, -1))).toBe('2026년 12월')
    expect(monthRange(thisMonth)).toEqual({ from: '2027-01-01', to: '2027-01-31' })
  })

  it('올해 버튼도 2027년이 되면 2027년 전체 기간을 본다', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2027, 0, 1, 0, 0, 1))
    expect(yearRange(currentMonth().slice(0, 4))).toEqual({ from: '2027-01-01', to: '2027-12-31' })
  })
})
