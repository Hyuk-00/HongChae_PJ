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
})
