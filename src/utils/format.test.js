import { describe, expect, it } from 'vitest'
import { formatWon, monthRange } from './format'

describe('formatWon', () => {
  it('천 단위 쉼표와 "원"을 붙인다', () => {
    expect(formatWon(3000)).toBe('3,000원')
  })

  it('0원도 표시한다', () => {
    expect(formatWon(0)).toBe('0원')
  })

  it('최대 금액(1,000만 원)을 표시한다', () => {
    expect(formatWon(10000000)).toBe('10,000,000원')
  })
})

describe('monthRange', () => {
  it('30일까지 있는 달', () => {
    expect(monthRange('2026-11')).toEqual({ from: '2026-11-01', to: '2026-11-30' })
  })

  it('31일까지 있는 달', () => {
    expect(monthRange('2026-12')).toEqual({ from: '2026-12-01', to: '2026-12-31' })
  })

  it('평년 2월은 28일까지', () => {
    expect(monthRange('2026-02')).toEqual({ from: '2026-02-01', to: '2026-02-28' })
  })

  it('윤년 2월은 29일까지', () => {
    expect(monthRange('2028-02')).toEqual({ from: '2028-02-01', to: '2028-02-29' })
  })
})
