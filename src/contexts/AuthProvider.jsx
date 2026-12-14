import { useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContext'
import { onAuthChange, resetPassword, signIn, signOut, signUp } from '../services/authService'

/**
 * 로그인 상태를 한 곳에서 관리하고 앱 전체에 나눠 준다. (Provider 패턴)
 * - onAuthChange 구독은 앱 전체에서 여기 한 번만 한다. (로그인 상태의 단일 출처 = Singleton처럼 동작)
 * - 화면은 props로 user를 내려받지 않고, useAuth()로 꺼내 쓴다.
 *
 * user 값: undefined = 아직 확인 중 / null = 로그인 안 함 / { uid, email } = 로그인함
 */
export default function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined)

  // 로그인 상태 구독 (새로고침해도 로그인 유지). 화면이 사라지면 구독 해제.
  useEffect(() => onAuthChange(setUser), [])

  const value = useMemo(() => ({ user, signIn, signUp, signOut, resetPassword }), [user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
