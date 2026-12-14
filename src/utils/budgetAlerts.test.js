import { describe, expect, it } from 'vitest'
import { budgetAlerts } from './budgetAlerts.js'

const budget = (category, rate, over = false) => ({ category, limit: 100000, spent: rate * 1000, rate, over })

describe('budgetAlerts', () => {
  it('80% 미만인 예산은 경고하지 않는다', () => {
    expect(budgetAlerts([budget('food', 79.9), budget('transport', 10)])).toEqual([])
  })

  it('80% 이상이면 주의, 한도를 넘으면 초과로 표시한다', () => {
    const result = budgetAlerts([budget('food', 85), budget('transport', 120, true)])

    expect(result).toEqual([
      { category: 'transport', rate: 120, level: 'over' },
      { category: 'food', rate: 85, level: 'warning' },
    ])
  })

  it('정확히 80%는 주의에 포함한다', () => {
    expect(budgetAlerts([budget('food', 80)])).toEqual([{ category: 'food', rate: 80, level: 'warning' }])
  })

  it('한도와 같은 100%는 아직 초과가 아니라 주의다', () => {
    expect(budgetAlerts([budget('food', 100, false)])[0].level).toBe('warning')
  })

  it('초과가 먼저, 같은 단계에서는 사용률이 높은 순서로 정렬한다', () => {
    const result = budgetAlerts([
      budget('a', 90),
      budget('b', 150, true),
      budget('c', 95),
      budget('d', 110, true),
    ])

    expect(result.map((r) => r.category)).toEqual(['b', 'd', 'c', 'a'])
  })

  it('기준 사용률을 바꿀 수 있다', () => {
    expect(budgetAlerts([budget('food', 60)], 50)).toHaveLength(1)
    expect(budgetAlerts([budget('food', 60)], 70)).toHaveLength(0)
  })

  it('예산이 없으면 빈 목록이다', () => {
    expect(budgetAlerts([])).toEqual([])
  })
})
