import { NavLink, Outlet } from 'react-router-dom'
import './AppLayout.css'

// 사이드바 메뉴
const NAV_ITEMS = [
  { to: '/', label: '홈', icon: '🏠', end: true },
  { to: '/transactions', label: '거래 내역', icon: '🧾' },
  { to: '/stats', label: '통계', icon: '📊' },
  { to: '/budget', label: '예산', icon: '🎯' },
]

/**
 * 로그인한 뒤 모든 화면을 감싸는 기본 틀
 * - 왼쪽: 사이드바 메뉴
 * - 오른쪽: 지금 주소에 맞는 화면 (<Outlet />)
 */
export default function AppLayout() {
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span className="sidebar-mark">₩</span>
          가계부
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              // 지금 보고 있는 메뉴에는 is-active를 붙여서 색을 바꾼다
              className={({ isActive }) =>
                `nav-item${isActive ? ' is-active' : ''}`
              }
            >
              <span className="nav-icon" aria-hidden="true">
                {item.icon}
              </span>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="layout-main">
        <Outlet />
      </main>
    </div>
  )
}
