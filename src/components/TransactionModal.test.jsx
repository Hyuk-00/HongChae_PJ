// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom/vitest'
import TransactionModal from './TransactionModal'

function renderAddModal(onSave = vi.fn()) {
  render(
    <TransactionModal
      mode="add"
      onSave={onSave}
      onDelete={vi.fn()}
      onClose={vi.fn()}
    />,
  )
  return onSave
}

describe('거래 추가 창', () => {
  afterEach(() => {
    cleanup()
  })

  it('카테고리를 고르기 전에는 저장할 수 없다', async () => {
    const user = userEvent.setup()
    renderAddModal()
    const saveButton = screen.getByRole('button', { name: '저장' })

    await user.type(screen.getByPlaceholderText('0'), '3000')
    expect(saveButton).toBeDisabled()

    await user.click(screen.getByRole('button', { name: '식비' }))
    expect(saveButton).toBeEnabled()
  })

  it('저장에 실패하면 서비스가 준 에러 메시지를 보여준다', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn().mockRejectedValue({
      code: 'INVALID_AMOUNT',
      message: '금액은 1원 이상 1,000만 원 이하로 입력해 주세요.',
    })
    renderAddModal(onSave)

    await user.type(screen.getByPlaceholderText('0'), '99999999')
    await user.click(screen.getByRole('button', { name: '식비' }))
    await user.click(screen.getByRole('button', { name: '저장' }))

    expect(onSave).toHaveBeenCalledOnce()
    expect(await screen.findByRole('alert')).toHaveTextContent(
      '금액은 1원 이상 1,000만 원 이하로 입력해 주세요.',
    )
    // 실패했으니 다시 저장할 수 있어야 한다
    expect(screen.getByRole('button', { name: '저장' })).toBeEnabled()
  })
})
