// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import AsyncContent from './AsyncContent'

// Template Method: 불러오는 중 → 에러 → 빈 상태 → 내용 순서가 지켜지는지 확인
describe('AsyncContent', () => {
  afterEach(() => {
    cleanup()
  })

  it('불러오는 중이면 다른 것보다 먼저 "불러오는 중"을 보여준다', () => {
    render(
      <AsyncContent loading error="실패" isEmpty empty={<p>비었음</p>}>
        <p>내용</p>
      </AsyncContent>,
    )
    expect(screen.getByText('불러오는 중...')).toBeInTheDocument()
    expect(screen.queryByText('실패')).not.toBeInTheDocument()
    expect(screen.queryByText('내용')).not.toBeInTheDocument()
  })

  it('에러가 있으면 빈 상태보다 에러를 먼저 보여준다', () => {
    render(
      <AsyncContent loading={false} error="불러오지 못했어요." isEmpty empty={<p>비었음</p>}>
        <p>내용</p>
      </AsyncContent>,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('불러오지 못했어요.')
    expect(screen.queryByText('비었음')).not.toBeInTheDocument()
  })

  it('비어 있으면 빈 상태를 보여준다', () => {
    render(
      <AsyncContent loading={false} error="" isEmpty empty={<p>비었음</p>}>
        <p>내용</p>
      </AsyncContent>,
    )
    expect(screen.getByText('비었음')).toBeInTheDocument()
    expect(screen.queryByText('내용')).not.toBeInTheDocument()
  })

  it('문제가 없으면 내용을 보여준다', () => {
    render(
      <AsyncContent loading={false} error="" isEmpty={false} empty={<p>비었음</p>}>
        <p>내용</p>
      </AsyncContent>,
    )
    expect(screen.getByText('내용')).toBeInTheDocument()
  })

  it('상태 문구에 화면마다 다른 클래스를 붙인다', () => {
    render(
      <AsyncContent loading stateClassName="home-state">
        <p>내용</p>
      </AsyncContent>,
    )
    expect(screen.getByText('불러오는 중...')).toHaveClass('home-state')
  })
})
