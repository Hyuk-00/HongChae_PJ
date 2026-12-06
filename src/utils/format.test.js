import { describe, expect, it } from 'vitest'
import { formatWon } from './format'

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