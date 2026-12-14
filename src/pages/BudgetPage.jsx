import { useEffect, useState } from 'react'
import { getBudgetStatus, setBudget } from '../services/budgetService'
import BudgetModal from '../components/BudgetModal'
import { CATEGORIES } from '../constants/categories'
import { withErrorLog } from '../utils/withErrorLog'
import { budgetsToCopy } from '../utils/budgetCopy'
import { usePageTitle } from '../hooks/usePageTitle'
import { useToast } from '../hooks/useToast'
import {
  currentMonth,
  formatMonthLabel,
  formatWon,
  shiftMonth,
} from '../utils/format'
import './BudgetPage.css'

// 실패하면 콘솔에 기록이 남도록 감싼 서비스 함수 (Decorator)
const loadBudgetStatus = withErrorLog(getBudgetStatus, 'getBudgetStatus')
const saveBudget = withErrorLog(setBudget, 'setBudget')

// 지출 카테고리 전체에 예산 현황을 붙인다. 예산이 없는 카테고리는 status: null
function mergeWithCategories(budgets) {
  return CATEGORIES.expense.map((category) => ({
    category,
    status: budgets.find((b) => b.category === category.value) ?? null,
  }))
}

const WARNING_RATE = 80 // 이 % 이상이면 주황색

// 사용률에 따른 표시: 초과 → 빨강 "초과", 80% 이상 → 주황 "주의"
function toneOf(status) {
  if (!status) return { className: '', label: null }
  if (status.over) return { className: 'is-over', label: '초과' }
  if (status.rate >= WARNING_RATE) {
    return { className: 'is-warning', label: '주의' }
  }
  return { className: '', label: null }
}

/**
 * 예산 화면
 * - 카테고리별 예산 현황, 설정, 월 이동, 불러오는 중 / 빈 상태 / 에러
 */
export default function BudgetPage() {
  usePageTitle('예산')
  const { showToast } = useToast()
  const [month, setMonth] = useState(currentMonth())
  // 저장한 뒤 값을 바꿔서 예산 현황을 다시 불러온다 (getBudgetStatus는 구독이 아님)
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState({ month: null, budgets: [], error: '' })
  // null: 창 닫힘 / { category, status }: 그 카테고리 예산 설정 중
  const [editing, setEditing] = useState(null)
  // 지난달 예산 가져오기 진행 중 여부와 실패 메시지
  const [copying, setCopying] = useState(false)
  const [copyError, setCopyError] = useState('')

  // 이 달의 예산 현황 불러오기 (화면이 사라진 뒤 도착한 결과는 무시)
  useEffect(() => {
    let ignore = false
    loadBudgetStatus(month)
      .then((budgets) => {
        if (!ignore) setResult({ month, budgets, error: '' })
      })
      .catch((err) => {
        if (!ignore) {
          setResult({
            month,
            budgets: [],
            error: err?.message ?? '예산을 불러오지 못했어요.',
          })
        }
      })
    return () => {
      ignore = true
    }
  }, [month, reloadKey])

  const loading = result.month !== month
  const rows = mergeWithCategories(result.budgets)
  const isCurrentMonth = month >= currentMonth()

  // 저장이 실패하면 에러가 그대로 창(BudgetModal)으로 전달되어 표시된다.
  async function handleSave(limit) {
    await saveBudget({ month, category: editing.category.value, limit })
    showToast(`${editing.category.label} 예산을 저장했어요`)
    setEditing(null)
    setReloadKey((key) => key + 1)
  }

  // 지난달 예산을 이번 달로 가져온다. 이번 달에 이미 정한 카테고리는 그대로 둔다.
  async function handleCopyPrevious() {
    setCopying(true)
    setCopyError('')
    try {
      const previous = await loadBudgetStatus(shiftMonth(month, -1))
      const targets = budgetsToCopy(previous, result.budgets)
      if (targets.length === 0) {
        showToast(
          previous.length === 0
            ? '지난달에 정해 둔 예산이 없어요'
            : '가져올 예산이 없어요. 이미 모두 정해져 있어요',
        )
        return
      }
      await Promise.all(
        targets.map(({ category, limit }) => saveBudget({ month, category, limit })),
      )
      showToast(`지난달 예산 ${targets.length}개를 가져왔어요`)
      setReloadKey((key) => key + 1)
    } catch (err) {
      setCopyError(err?.message ?? '지난달 예산을 가져오지 못했어요.')
    } finally {
      setCopying(false)
    }
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>예산</h1>
          <p className="page-subtitle">
            카테고리별 예산을 정하고 사용률을 확인해요.
          </p>
        </div>
        <button
          type="button"
          className="bp-copy-btn"
          onClick={handleCopyPrevious}
          disabled={loading || copying}
        >
          {copying ? '가져오는 중...' : '지난달 예산 가져오기'}
        </button>
      </header>

      {copyError && (
        <p className="bp-copy-error" role="alert">
          {copyError}
        </p>
      )}

      <div className="month-nav">
        <button
          type="button"
          onClick={() => setMonth((m) => shiftMonth(m, -1))}
          aria-label="이전 달"
        >
          ‹
        </button>
        <strong>{formatMonthLabel(month)}</strong>
        <button
          type="button"
          onClick={() => setMonth((m) => shiftMonth(m, 1))}
          disabled={isCurrentMonth}
          aria-label="다음 달"
        >
          ›
        </button>
      </div>

      {loading ? (
        <section className="card bp-state">불러오는 중...</section>
      ) : result.error ? (
        <section className="card bp-state is-error" role="alert">
          {result.error}
        </section>
      ) : (
        <>
          {result.budgets.length === 0 && (
            <p className="bp-hint">
              {formatMonthLabel(month)} 예산이 아직 없어요. 카테고리를 눌러
              예산을 정해 보세요.
            </p>
          )}
          <section className="bp-grid">
            {rows.map(({ category, status }) => {
              const tone = toneOf(status)
              return (
                <button
                  key={category.value}
                  type="button"
                  className={`card bp-card ${tone.className}`}
                  onClick={() => setEditing({ category, status })}
                >
                  <div className="bp-card-head">
                    <span className="bp-card-name">
                      <span aria-hidden="true">{category.icon}</span>{' '}
                      {category.label}
                    </span>
                    {tone.label && <span className="bp-badge">{tone.label}</span>}
                  </div>
                  {status ? (
                    <>
                      <div className="bp-card-rate">{status.rate}%</div>
                      <div className="bp-bar">
                        <span
                          style={{ width: `${Math.min(status.rate, 100)}%` }}
                        />
                      </div>
                      <div className="bp-card-detail">
                        {formatWon(status.spent)} / {formatWon(status.limit)}
                      </div>
                    </>
                  ) : (
                    <p className="bp-card-empty">예산 미설정 · 눌러서 정하기</p>
                  )}
                </button>
              )
            })}
          </section>
        </>
      )}

      {editing && (
        <BudgetModal
          category={editing.category}
          month={month}
          initialLimit={editing.status?.limit}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
