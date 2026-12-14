import { describe, expect, it } from 'vitest'
import { budgetsToCopy } from './budgetCopy.js'

describe('budgetsToCopy', () => {
  const previous = [
    { category: 'food', limit: 300000, spent: 120000, rate: 40, over: false },
    { category: 'transport', limit: 50000, spent: 60000, rate: 120, over: true },
  ]

  it('이번 달에 예산이 없으면 지난달 예산을 모두 가져온다 (한도만 남긴다)', () => {
    expect(budgetsToCopy(previous, [])).toEqual([
      { category: 'food', limit: 300000 },
      { category: 'transport', limit: 50000 },
    ])
  })

  it('이번 달에 이미 정한 카테고리는 덮어쓰지 않는다', () => {
    const current = [{ category: 'food', limit: 100000 }]

    expect(budgetsToCopy(previous, current)).toEqual([{ category: 'transport', limit: 50000 }])
  })

  it('이번 달에 모두 정해져 있으면 가져올 것이 없다', () => {
    const current = [{ category: 'food' }, { category: 'transport' }]

    expect(budgetsToCopy(previous, current)).toEqual([])
  })

  it('지난달 예산이 없으면 가져올 것이 없다', () => {
    expect(budgetsToCopy([], [{ category: 'food' }])).toEqual([])
  })

  it('한도가 0 이하이거나 없는 항목은 가져오지 않는다', () => {
    const list = [
      { category: 'food', limit: 0 },
      { category: 'transport', limit: -1 },
      { category: 'health' },
      { category: 'shopping', limit: 20000 },
    ]

    expect(budgetsToCopy(list, [])).toEqual([{ category: 'shopping', limit: 20000 }])
  })

  it('받은 목록을 바꾸지 않는다', () => {
    const before = JSON.stringify(previous)
    budgetsToCopy(previous, [{ category: 'food' }])

    expect(JSON.stringify(previous)).toBe(before)
  })
})
