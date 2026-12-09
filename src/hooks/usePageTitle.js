import { useEffect } from 'react'

const APP_NAME = '가계부'

/**
 * 브라우저 탭 제목을 "화면 이름 · 가계부"로 바꾼다.
 * @param {string} title 화면 이름 (빈 값이면 "가계부"만)
 */
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${APP_NAME}` : APP_NAME
  }, [title])
}
