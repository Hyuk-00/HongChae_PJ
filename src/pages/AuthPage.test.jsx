// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom/vitest'
import AuthPage from './AuthPage'

describe('로그인 화면', () => {
  beforeEach(() => {
    localStorage.clear() // "이메일 기억하기"로 저장된 값이 테스트에 섞이지 않게
  })
  afterEach(() => {
    cleanup()
  })

  it('빈 칸이 있으면 로그인 버튼이 비활성화된다', async () => {
    const user = userEvent.setup()
    render(<AuthPage onLogin={vi.fn()} onSignUp={vi.fn()} />)
    const button = screen.getByRole('button', { name: '로그인' })

    // 둘 다 비어 있음
    expect(button).toBeDisabled()

    // 이메일만 입력
    await user.type(screen.getByPlaceholderText('you@example.com'), 'a@b.com')
    expect(button).toBeDisabled()

    // 비밀번호까지 입력하면 활성화
    await user.type(screen.getByPlaceholderText('비밀번호'), 'secret1')
    expect(button).toBeEnabled()
  })

  it('비밀번호를 잊으셨나요? → 이메일만 넣고 재설정 메일을 보낼 수 있다', async () => {
    const user = userEvent.setup()
    const onResetPassword = vi.fn().mockResolvedValue(undefined)
    render(
      <AuthPage
        onLogin={vi.fn()}
        onSignUp={vi.fn()}
        onResetPassword={onResetPassword}
      />,
    )

    await user.click(screen.getByRole('button', { name: '비밀번호를 잊으셨나요?' }))
    // 재설정 화면에는 비밀번호 칸이 없다
    expect(screen.queryByPlaceholderText('비밀번호')).toBeNull()

    const send = screen.getByRole('button', { name: '재설정 메일 보내기' })
    expect(send).toBeDisabled() // 이메일이 비어 있음

    await user.type(screen.getByPlaceholderText('you@example.com'), 'a@b.com')
    expect(send).toBeEnabled()

    await user.click(send)
    expect(onResetPassword).toHaveBeenCalledWith('a@b.com')
    expect(await screen.findByRole('status')).toHaveTextContent('a@b.com')
  })

  it('재설정 메일 전송이 실패하면 에러 메시지를 보여준다', async () => {
    const user = userEvent.setup()
    const onResetPassword = vi
      .fn()
      .mockRejectedValue({ code: 'INVALID_EMAIL', message: '이메일 형식이 올바르지 않아요.' })
    render(
      <AuthPage
        onLogin={vi.fn()}
        onSignUp={vi.fn()}
        onResetPassword={onResetPassword}
      />,
    )

    await user.click(screen.getByRole('button', { name: '비밀번호를 잊으셨나요?' }))
    await user.type(screen.getByPlaceholderText('you@example.com'), 'abc')
    await user.click(screen.getByRole('button', { name: '재설정 메일 보내기' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('이메일 형식이 올바르지 않아요.')
  })
})
