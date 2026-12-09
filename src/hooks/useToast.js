import { useContext } from 'react'
import { ToastContext } from '../contexts/toastContext'

const NO_TOAST = { showToast: () => {} }

/**
 * 알림을 띄우는 함수를 꺼내 쓰는 훅
 * - ToastProvider 밖(예: 화면 하나만 따로 그리는 테스트)에서는 아무것도 하지 않는 함수를 돌려준다.
 * @returns {{ showToast: (message: string) => void }}
 */
export function useToast() {
  return useContext(ToastContext) ?? NO_TOAST
}
