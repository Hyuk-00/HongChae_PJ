import { describe, expect, it } from 'vitest'
import { CATEGORIES } from '../constants/categories.js'
import { budgetRows } from './budgetRows.js'

const status = (category, rate) => ({ category, limit: 100000, spent: rate * 1000, rate, over: rate > 100 })

describe('budgetRows', () => {
  it('예산이 하나도 없어도 지출 카테고리 5개가 모두 나온다', () => {
    const rows = budgetRows([])

    expect(rows).toHaveLength(CATEGORIES.expense.length)
    expect(rows.map((row) => row.category.value)).toEqual(CATEGORIES.expense.map((c) => c.value))
    expect(rows.every((row) => row.status === null)).toBe(true)
  })

  it('예산을 정한 카테고리가 먼저 나오고, 사용률이 높은 순서다', () => {
    const rows = budgetRows([status('transport', 30), status('food', 85)])

    expect(rows.map((row) => row.category.value).slice(0, 2)).toEqual(['food', 'transport'])
    expect(rows[0].status.rate).toBe(85)
  })

  it('정하지 않은 카테고리는 뒤에 목록 순서대로 나오고 status가 null이다', () => {
    const rows = budgetRows([status('shopping', 50)])

    expect(rows.map((row) => row.category.value)).toEqual(['shopping', 'food', 'transport', 'culture', 'etc'])
    expect(rows.slice(1).every((row) => row.status === null)).toBe(true)
  })

  it('모든 카테고리에 예산이 있으면 모두 사용률 순서로 나온다', () => {
    const budgets = CATEGORIES.expense.map((c, i) => status(c.value, (i + 1) * 10))
    const rows = budgetRows(budgets)

    expect(rows.map((row) => row.status.rate)).toEqual([50, 40, 30, 20, 10])
  })

  it('받은 목록을 바꾸지 않는다', () => {
    const budgets = [status('food', 10), status('etc', 90)]
    const before = JSON.stringify(budgets)
    budgetRows(budgets)

    expect(JSON.stringify(budgets)).toBe(before)
  })
})
