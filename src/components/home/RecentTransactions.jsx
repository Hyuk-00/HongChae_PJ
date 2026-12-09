import { useNavigate } from 'react-router-dom'
import { useTransactions } from '../../hooks/useTransactions'
import AsyncContent from '../AsyncContent'
import { getCategory } from '../../constants/categories'
import { formatDateLabel, formatWon } from '../../utils/format'

const RECENT_COUNT = 5

/**
 * 홈 - 이번 달 최근 거래 5건
 * - month: "2026-12"
 * - onAdd: 빈 상태에서 "거래 추가하기"를 누르면 실행
 */
export default function RecentTransactions({ month, onAdd }) {
  const navigate = useNavigate()
  // 이번 달 거래 (Observer: 추가·수정·삭제되면 자동으로 다시 받음)
  const { list, loading, error } = useTransactions(
    month,
    '최근 거래를 불러오지 못했어요.',
  )

  // 최신 날짜 순으로 5건
  const recent = [...list]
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

      <AsyncContent
        loading={loading}
        error={error}
        isEmpty={recent.length === 0}
        stateClassName="home-state"
        empty={
          <div className="home-empty">
            <p>이번 달 기록이 아직 없어요.</p>
            <button type="button" className="btn-primary-sm" onClick={onAdd}>
              거래 추가하기
            </button>
          </div>
        }
      >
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
      </AsyncContent>
    </section>
  )
}
