import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { subscribeTransactions } from '../../services/transactionService'
import { getCategory } from '../../constants/categories'
import { formatDateLabel, formatWon, monthRange } from '../../utils/format'

const RECENT_COUNT = 5

/**
 * 홈 - 이번 달 최근 거래 5건
 * - month: "2026-12"
 * - onAdd: 빈 상태에서 "거래 추가하기"를 누르면 실행
 */
export default function RecentTransactions({ month, onAdd }) {
  const navigate = useNavigate()
  const [result, setResult] = useState({ month: null, list: [], error: '' })

    // 이번 달 거래를 구독 (추가·수정·삭제되면 자동으로 다시 받음)
  useEffect(() => {
    try {
      return subscribeTransactions(monthRange(month), (list) => {
        setResult({ month, list, error: '' })
      })
    } catch (err) {
      // 구독 시작이 실패하면 에러를 표시한다.
      // effect 안에서 setState를 바로 부르지 않도록 한 박자 늦춘다. (react-hooks/set-state-in-effect)
      let cancelled = false
      Promise.resolve().then(() => {
        if (!cancelled) {
          setResult({
            month,
            list: [],
            error: err?.message ?? '최근 거래를 불러오지 못했어요.',
          })
        }
      })
      return () => {
        cancelled = true
      }
    }
  }, [month])

  const loading = result.month !== month
  // 최신 날짜 순으로 5건
  const recent = [...result.list]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, RECENT_COUNT)

  return (
    <section className="card home-panel">
      <header className="home-panel-header">
        <h2>최근 거래</h2>
        <button
          type="button"
          className="link-button"
          onClick={() => navigate('/transactions')}
        >
          전체 보기 ›
        </button>
      </header>

      {loading ? (
        <p className="home-state">불러오는 중...</p>
      ) : result.error ? (
        <p className="home-state is-error" role="alert">
          {result.error}
        </p>
      ) : recent.length === 0 ? (
        <div className="home-empty">
          <p>이번 달 기록이 아직 없어요.</p>
          <button type="button" className="btn-primary-sm" onClick={onAdd}>
            거래 추가하기
          </button>
        </div>
      ) : (
        <ul className="recent-list">
          {recent.map((t) => {
            const category = getCategory(t.category)
            const isIncome = t.type === 'income'
            return (
              <li key={t.id}>
                <button
                type="button"
                className="recent-item"
                onClick={() => navigate('/transactions')}
              >
                <span className="tx-icon" aria-hidden="true">
                  {category.icon}
                </span>
                <span className="tx-info">
                  <span className="tx-title">{t.memo || category.label}</span>
                  <span className="tx-sub">
                    {formatDateLabel(t.date)} · {category.label}
                  </span>
                </span>
                <span
                  className={`tx-amount ${isIncome ? 'is-income' : 'is-expense'}`}
                >
                  {isIncome ? '+' : '-'} {formatWon(t.amount)}
                </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
