import { describe, expect, it } from 'vitest'
import { formatDateLabel, formatWon, monthRange, shiftMonth } from './format'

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

describe('shiftMonth', () => {
  it('지난달로 가면서 연도가 바뀐다', () => {
    expect(shiftMonth('2026-01', -1)).toBe('2025-12')
  })

  it('다음 달로 가면서 연도가 바뀐다', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
  })

  it('같은 해 안에서 이동한다', () => {
    expect(shiftMonth('2026-06', 2)).toBe('2026-08')
  })
})

describe('formatDateLabel', () => {
  it('"월 일 (요일)" 모양으로 바꾼다', () => {
    expect(formatDateLabel('2026-12-09')).toBe('12월 9일 (수)')
  })

  it('일요일도 맞게 표시한다', () => {
    expect(formatDateLabel('2026-12-06')).toBe('12월 6일 (일)')
  })
})
