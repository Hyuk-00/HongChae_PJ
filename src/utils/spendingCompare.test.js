import { describe, expect, it } from 'vitest'
import { compareSpending, sameDaysRanges } from './spendingCompare.js'

describe('sameDaysRanges', () => {
  it('이번 달 1일~오늘과 지난달 1일~같은 날짜를 만든다', () => {
    expect(sameDaysRanges('2026-12-14')).toEqual({
      days: 14,
      previousDays: 14,
      current: { from: '2026-12-01', to: '2026-12-14' },
      previous: { from: '2026-11-01', to: '2026-11-14' },
    })
  })

  it('1월이면 지난달은 작년 12월이다', () => {
    const ranges = sameDaysRanges('2026-01-05')
    expect(ranges.previous).toEqual({ from: '2025-12-01', to: '2025-12-05' })
  })

  it('지난달에 그 날짜가 없으면 지난달 말일까지로 맞춘다', () => {
    const ranges = sameDaysRanges('2026-03-31')
    expect(ranges.days).toBe(31)
    expect(ranges.previousDays).toBe(28)
    expect(ranges.previous).toEqual({ from: '2026-02-01', to: '2026-02-28' })
  })

  it('1일이면 하루끼리 비교한다', () => {
    const ranges = sameDaysRanges('2026-12-01')
    expect(ranges.current).toEqual({ from: '2026-12-01', to: '2026-12-01' })
    expect(ranges.previous).toEqual({ from: '2026-11-01', to: '2026-11-01' })
  })
})

describe('compareSpending', () => {
  it('이번 달이 더 많으면 more, 차이와 퍼센트를 준다', () => {
    expect(compareSpending(150000, 100000)).toEqual({ state: 'more', diff: 50000, percent: 50 })
  })

  it('이번 달이 더 적으면 less, 차이는 양수로 준다', () => {
    expect(compareSpending(75000, 100000)).toEqual({ state: 'less', diff: 25000, percent: 25 })
  })

  it('퍼센트는 반올림한다', () => {
    expect(compareSpending(100000, 300000).percent).toBe(67)
  })

  it('같으면 same', () => {
    expect(compareSpending(80000, 80000)).toEqual({ state: 'same', diff: 0, percent: 0 })
  })

  it('지난달이 0원이면 퍼센트는 null', () => {
    expect(compareSpending(30000, 0)).toEqual({ state: 'more', diff: 30000, percent: null })
  })

  it('둘 다 0원이면 none', () => {
    expect(compareSpending(0, 0)).toEqual({ state: 'none', diff: 0, percent: null })
  })
})
