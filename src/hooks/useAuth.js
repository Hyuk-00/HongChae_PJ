import { useContext } from 'react'
import { AuthContext } from '../contexts/authContext'

/**
 * 로그인 상태와 로그인 함수를 꺼내 쓰는 훅
 * @returns {{ user: object|null|undefined, signIn: Function, signUp: Function, signOut: Function }}
 */
export function useAuth() {
  const value = useContext(AuthContext)
  if (value === null) {
    throw new Error('useAuth는 <AuthProvider> 안에서만 쓸 수 있어요.')
  }
  return value
}
