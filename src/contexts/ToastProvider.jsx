import { useCallback, useEffect, useMemo, useState } from 'react'
import { ToastContext } from './toastContext'
import '../components/Toast.css'

const DURATION = 2500 // 알림이 떠 있는 시간 (ms)

/**
 * 화면 아래에 잠깐 떴다 사라지는 알림
 * - showToast('거래를 추가했어요')처럼 부르면 된다.
 * - 화면이 바뀌어도(예: 회원가입 직후) 알림이 남도록 앱 전체를 감싼다.
 */
export default function ToastProvider({ children }) {
  const [toast, setToast] = useState(null) // { id, message }

  const showToast = useCallback((message) => {
    setToast({ id: Date.now(), message })
  }, [])

  // 일정 시간이 지나면 알림을 지운다. 새 알림이 오면 시간을 다시 잰다.
  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), DURATION)
    return () => clearTimeout(timer)
  }, [toast])

  const value = useMemo(() => ({ showToast }), [showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-area" role="status" aria-live="polite">
        {toast && (
          <div key={toast.id} className="toast">
            <span aria-hidden="true">✓</span> {toast.message}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}
