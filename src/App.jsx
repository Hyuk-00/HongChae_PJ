import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AuthPage from './pages/AuthPage'
import AppLayout from './layouts/AppLayout'
import TransactionsPage from './pages/TransactionsPage'
import HomePage from './pages/HomePage'
import BudgetPage from './pages/BudgetPage'
import StatsPage from './pages/StatsPage'
import RecurringPage from './pages/RecurringPage'
import NotFoundPage from './pages/NotFoundPage'
import AuthProvider from './contexts/AuthProvider'
import ToastProvider from './contexts/ToastProvider'
import { useAuth } from './hooks/useAuth'

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </AuthProvider>
  )
}

// 로그인 상태에 따라 보여줄 화면을 고른다.
function AppRoutes() {
  const { user, signIn, signUp, resetPassword } = useAuth()

  if (user === undefined) {
    return <p style={{ padding: 40, color: '#8a97a6' }}>불러오는 중...</p>
  }

  // 로그인 안 한 상태 → 로그인 화면만
  if (user === null) {
    return (
      <AuthPage
        onLogin={signIn}
        onSignUp={signUp}
        onResetPassword={resetPassword}
      />
    )
  }

  // 로그인한 상태 → 사이드바 틀 안에서 주소에 맞는 화면
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="transactions" element={<TransactionsPage />} />
          <Route path="stats" element={<StatsPage />} />
          <Route path="budget" element={<BudgetPage />} />
          <Route path="recurring" element={<RecurringPage />} />
          {/* 없는 주소로 들어오면 404 화면 */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
