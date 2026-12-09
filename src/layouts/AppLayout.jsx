import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { applyRecurring } from '../services/recurringService'
import { withErrorLog } from '../utils/withErrorLog'
import NavTree from '../components/NavTree'
import { NAV_TREE } from '../constants/navigation'
import './AppLayout.css'

// 날짜가 된 고정 지출을 거래로 채운다. 실패해도 화면은 그대로 쓰고, 콘솔에만 기록한다.
const fillRecurring = withErrorLog(applyRecurring, 'applyRecurring')

/**
 * 로그인한 뒤 모든 화면을 감싸는 기본 틀
 * - 왼쪽: 사이드바 (메뉴, 내 이메일, 로그아웃)
 * - 오른쪽: 지금 주소에 맞는 화면 (<Outlet />)
 * - 로그인 정보는 props 대신 useAuth()로 꺼내 쓴다.
 */
export default function AppLayout() {
  const { user, signOut } = useAuth()
  const [signingOut, setSigningOut] = useState(false)
  const [error, setError] = useState('')

  // 로그인한 뒤 화면이 처음 열릴 때 한 번, 날짜가 된 고정 지출을 거래 내역에 채운다.
  useEffect(() => {
    fillRecurring().catch(() => {})
  }, [])

  async function handleSignOut() {
    setError('')
    setSigningOut(true)
    try {
      await signOut()
    } catch (err) {
      setError(err?.message ?? '로그아웃하지 못했어요.')
      setSigningOut(false)
    }
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span className="sidebar-mark">₩</span>
          가계부
        </div>

        <nav className="sidebar-nav" aria-label="메뉴">
          <NavTree nodes={NAV_TREE} />
        </nav>

        <div className="sidebar-footer">
          <p className="sidebar-user" title={user.email}>
            {user.email}
          </p>
          {error && (
            <p className="sidebar-error" role="alert">
              {error}
            </p>
          )}
          <button
            type="button"
            className="btn-ghost"
            onClick={handleSignOut}
            disabled={signingOut}
          >
            {signingOut ? '로그아웃 중...' : '로그아웃'}
          </button>
        </div>
      </aside>

      <main className="layout-main">
        <Outlet />
      </main>
    </div>
  )
}
