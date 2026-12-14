import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchRecurrings } from '../../services/recurringService'
import AsyncContent from '../AsyncContent'
import { getCategory } from '../../constants/categories'
import { withErrorLog } from '../../utils/withErrorLog'
import { upcomingRecurrings } from '../../utils/recurring'
import { formatWon, today } from '../../utils/format'

const SHOW_COUNT = 5
const loadRecurrings = withErrorLog(fetchRecurrings, 'fetchRecurrings')

// "2026-12-17" → "12/17"
function shortDate(date) {
  const [, month, day] = date.split('-')
  return `${Number(month)}/${Number(day)}`
}

function daysLabel(daysLeft) {
  return daysLeft === 1 ? '내일' : `${daysLeft}일 뒤`
}

/**
 * 홈 - 다가오는 고정 지출 (내일부터 7일 안에 거래로 들어갈 것)
 * - 오늘 날짜인 고정 지출은 앱을 열 때 이미 거래 내역에 들어가므로 여기에 나오지 않는다.
 */
export default function UpcomingRecurring() {
  const navigate = useNavigate()
  const [state, setState] = useState({ loaded: false, items: [], error: '' })

  useEffect(() => {
    let ignore = false
    loadRecurrings()
      .then((items) => {
        if (!ignore) setState({ loaded: true, items, error: '' })
      })
      .catch((err) => {
        if (!ignore) {
          setState({
            loaded: true,
            items: [],
            error: err?.message ?? '고정 지출을 불러오지 못했어요.',
          })
        }
      })
    return () => {
      ignore = true
    }
  }, [])

  const upcoming = upcomingRecurrings(state.items, today())
  const shown = upcoming.slice(0, SHOW_COUNT)
  // 7일 동안 들어올 돈(+)과 나갈 돈(-)의 합계
  const total = upcoming.reduce(
    (sum, item) => sum + (item.type === 'income' ? item.amount : -item.amount),
    0,
  )
  const hasNoRules = state.loaded && !state.error && state.items.length === 0

  return (
    <section className="card home-panel">
      <header className="home-panel-header">
        <h2>다가오는 고정 지출</h2>
        <button
          type="button"
          className="link-button"
          onClick={() => navigate('/recurring')}
        >
          전체 보기 ›
        </button>
      </header>

      <AsyncContent
        loading={!state.loaded}
        error={state.error}
        isEmpty={shown.length === 0}
        stateClassName="home-state"
        empty={
          <div className="home-empty">
            <p>
              {hasNoRules
                ? '등록한 고정 지출이 없어요.'
                : '7일 안에 예정된 고정 지출이 없어요.'}
            </p>
            {hasNoRules && (
              <button
                type="button"
                className="btn-primary-sm"
                onClick={() => navigate('/recurring')}
              >
                고정 지출 등록하기
              </button>
            )}
          </div>
        }
      >
        <ul className="recent-list">
          {shown.map((item) => {
            const category = getCategory(item.category)
            const isIncome = item.type === 'income'
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className="recent-item"
                  onClick={() => navigate('/recurring')}
                >
                  <span className="tx-icon" aria-hidden="true">
                    {category.icon}
                  </span>
                  <span className="tx-info">
                    <span className="tx-title">{item.memo || category.label}</span>
                    <span className="tx-sub">
                      {daysLabel(item.daysLeft)} · {shortDate(item.date)} · {category.label}
                    </span>
                  </span>
                  <span className={`tx-amount ${isIncome ? 'is-income' : 'is-expense'}`}>
                    {isIncome ? '+' : '-'} {formatWon(item.amount)}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
        <p className="upcoming-total">
          <span>앞으로 7일 예정 합계</span>
          <strong className={total >= 0 ? 'is-income' : 'is-expense'}>
            {total >= 0 ? '+' : '-'} {formatWon(Math.abs(total))}
          </strong>
        </p>
      </AsyncContent>
    </section>
  )
}
