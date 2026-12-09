import { createContext } from 'react'

// 로그인 상태를 앱 전체에 나눠 주는 통로. 값은 AuthProvider가 채운다.
export const AuthContext = createContext(null)
