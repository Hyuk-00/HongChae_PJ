import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AuthPage from './pages/AuthPage'
import AppLayout from './layouts/AppLayout'
import PlaceholderPage from './pages/PlaceholderPage'
import { signIn, signUp, signOut, onAuthChange } from './services/authService'

export default function App() {
  // undefined: 아직 확인 중 / null: 로그인 안 함 / { uid, email }: 로그인함
  const [user, setUser] = useState(undefined)

  // 로그인 상태 구독 (새로고침해도 로그인 유지). 화면이 사라지면 구독 해제.
  useEffect(() => onAuthChange(setUser), [])

  if (user === undefined) {
    return <p style={{ padding: 40, color: '#8a97a6' }}>불러오는 중...</p>
  }

  // 로그인 안 한 상태 → 로그인 화면만
  if (user === null) {
    return <AuthPage onLogin={signIn} onSignUp={signUp} />
  }

  // 로그인한 상태 → 사이드바 틀 안에서 주소에 맞는 화면
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout user={user} onSignOut={signOut} />}>
          <Route
            index
            element={
              <PlaceholderPage
                title="홈"
                description="이번 달 수입과 지출을 한눈에 볼 수 있어요."
              />
            }
          />
          <Route
            path="transactions"
            element={
              <PlaceholderPage
                title="거래 내역"
                description="수입과 지출을 기록하고 확인해요."
              />
            }
          />
          <Route
            path="stats"
            element={
              <PlaceholderPage
                title="통계"
                description="카테고리별, 날짜별로 지출을 분석해요."
              />
            }
          />
          <Route
            path="budget"
            element={
              <PlaceholderPage
                title="예산"
                description="카테고리별 예산을 정하고 사용률을 확인해요."
              />
            }
          />
          {/* 없는 주소로 들어오면 홈으로 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
