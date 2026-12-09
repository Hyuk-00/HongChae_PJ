import { createContext } from 'react'

// 짧은 알림(토스트)을 띄우는 함수를 앱 전체에 나눠 주는 통로. 값은 ToastProvider가 채운다.
export const ToastContext = createContext(null)
