import { afterEach, describe, expect, it, vi } from 'vitest'
import { withErrorLog } from './withErrorLog'

// Decorator: 원래 함수의 결과·에러는 그대로 두고, 실패할 때 기록만 덧붙이는지 확인
describe('withErrorLog', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('성공하면 원래 결과를 그대로 돌려주고 기록을 남기지 않는다', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const fn = vi.fn().mockResolvedValue({ id: 'a1' })
    const wrapped = withErrorLog(fn, 'addTransaction')

    await expect(wrapped({ amount: 3000 })).resolves.toEqual({ id: 'a1' })
    expect(fn).toHaveBeenCalledWith({ amount: 3000 })
    expect(log).not.toHaveBeenCalled()
  })

  it('실패하면 이름과 함께 기록을 남기고, 같은 에러를 그대로 던진다', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const error = { code: 'INVALID_AMOUNT', message: '금액은 1원 이상 1,000만 원 이하로 입력해 주세요.' }
    const wrapped = withErrorLog(vi.fn().mockRejectedValue(error), 'setBudget')

    await expect(wrapped({ limit: 0 })).rejects.toBe(error)
    expect(log).toHaveBeenCalledOnce()
    expect(log.mock.calls[0][0]).toBe('[setBudget] 실패')
  })
})
