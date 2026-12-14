import { describe, expect, it } from 'vitest'
import { dailyAllowance, daysLeftInMonth, totalAllowance } from './dailyAllowance.js'

describe('daysLeftInMonth', () => {
  it('오늘을 포함해서 센다', () => {
    expect(daysLeftInMonth('2026-12-14')).toBe(18)
  })

  it('1일이면 그 달의 일수 전체, 말일이면 1', () => {
    expect(daysLeftInMonth('2026-12-01')).toBe(31)
    expect(daysLeftInMonth('2026-12-31')).toBe(1)
    expect(daysLeftInMonth('2026-11-30')).toBe(1)
  })

  it('2월은 평년 28일, 윤년 29일로 계산한다', () => {
    expect(daysLeftInMonth('2026-02-28')).toBe(1)
    expect(daysLeftInMonth('2028-02-10')).toBe(20)
  })
})

describe('dailyAllowance', () => {
  it('남은 금액을 남은 일수로 나눈다', () => {
    expect(dailyAllowance(100000, 40000, 10)).toEqual({
      state: 'ok',
      remaining: 60000,
      perDay: 6000,
    })
  })

  it('나누어떨어지지 않으면 원 단위로 내린다', () => {
    expect(dailyAllowance(100000, 0, 3).perDay).toBe(33333)
  })

  it('딱 다 썼으면 used, 하루 0원', () => {
    expect(dailyAllowance(50000, 50000, 5)).toEqual({ state: 'used', remaining: 0, perDay: 0 })
  })

  it('넘겼으면 over, 남은 금액은 음수, 하루 0원', () => {
    expect(dailyAllowance(50000, 70000, 5)).toEqual({
      state: 'over',
      remaining: -20000,
      perDay: 0,
    })
  })

  it('남은 일수가 0 이하여도 0으로 나누지 않는다', () => {
    expect(dailyAllowance(10000, 0, 0).perDay).toBe(10000)
  })
})

describe('totalAllowance', () => {
  it('예산이 하나도 없으면 null', () => {
    expect(totalAllowance([], 10)).toBeNull()
  })

  it('예산과 쓴 금액을 모두 합쳐서 계산한다', () => {
    const budgets = [
      { limit: 100000, spent: 30000 },
      { limit: 50000, spent: 20000 },
    ]
    expect(totalAllowance(budgets, 10)).toEqual({
      limit: 150000,
      spent: 50000,
      state: 'ok',
      remaining: 100000,
      perDay: 10000,
    })
  })

  it('카테고리 하나가 넘겨도 합계가 남아 있으면 ok', () => {
    const budgets = [
      { limit: 100000, spent: 120000 },
      { limit: 100000, spent: 0 },
    ]
    expect(totalAllowance(budgets, 10).state).toBe('ok')
  })
})
