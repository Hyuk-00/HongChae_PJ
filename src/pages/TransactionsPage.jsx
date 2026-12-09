import { useMemo, useState } from 'react'
import {
  addTransaction,
  deleteTransaction,
  updateTransaction,
} from '../services/transactionService'
import { useTransactions } from '../hooks/useTransactions'
import TransactionModal from '../components/TransactionModal'
import AsyncContent from '../components/AsyncContent'
import { CATEGORIES, getCategory } from '../constants/categories'
import { withErrorLog } from '../utils/withErrorLog'
import { filterTransactions } from '../utils/filterTransactions'
import { usePageTitle } from '../hooks/usePageTitle'
import { useToast } from '../hooks/useToast'
import {
  currentMonth,
  formatDateLabel,
  formatMonthLabel,
  formatWon,
  shiftMonth,
} from '../utils/format'
import './TransactionsPage.css'

// 실패하면 콘솔에 기록이 남도록 감싼 서비스 함수 (Decorator)
const addTx = withErrorLog(addTransaction, 'addTransaction')
const updateTx = withErrorLog(updateTransaction, 'updateTransaction')
const deleteTx = withErrorLog(deleteTransaction, 'deleteTransaction')

// 날짜 옆에 보여줄 그날 합계: "-12,000원 · +50,000원"
function formatDayTotal(items) {
  let income = 0
  let expense = 0
  for (const t of items) {
    if (t.type === 'income') income += t.amount
    else expense += t.amount
  }
  const parts = []
  if (expense > 0) parts.push(`-${formatWon(expense)}`)
  if (income > 0) parts.push(`+${formatWon(income)}`)
  return parts.join(' · ')
}

// 수입/지출 탭
const TYPE_TABS = [
  { value: 'all', label: '전체' },
  { value: 'expense', label: '지출' },
  { value: 'income', label: '수입' },
]

/**
 * 거래 내역 화면
 * - 월을 고르면 그 달의 거래를 useTransactions 훅으로 구독한다. (목록이 바뀌면 자동 갱신)
 * - 거래를 누르면 수정 창, + 버튼을 누르면 추가 창이 열린다.
 */
export default function TransactionsPage() {
  usePageTitle('거래 내역')
  const { showToast } = useToast()
  const [month, setMonth] = useState(currentMonth())
  const [typeFilter, setTypeFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [query, setQuery] = useState('')
  // null: 창 닫힘 / { mode: 'add' } / { mode: 'edit', transaction }
  const [modal, setModal] = useState(null)

  // 이 달의 거래 목록 (Observer: 바뀌면 자동으로 다시 받음)
  const { list, loading, error } = useTransactions(
    month,
    '목록을 불러오지 못했어요.',
  )

  // 화면 위쪽 카드에 보여줄 이 달의 합계
  const totals = useMemo(
    () =>
      list.reduce(
        (sum, t) => {
          if (t.type === 'income') sum.income += t.amount
          else sum.expense += t.amount
          return sum
        },
        { income: 0, expense: 0 },
      ),
    [list],
  )

  // 탭·필터로 걸러진 목록 (위쪽 합계 카드는 걸러지지 않은 전체 기준)
  const visible = useMemo(
    () =>
      filterTransactions(list, {
        type: typeFilter,
        category: categoryFilter,
        query,
      }),
    [list, typeFilter, categoryFilter, query],
  )

  // 날짜별로 묶기 (최신 날짜가 위로)
  const groups = useMemo(() => {
    const sorted = [...visible].sort((a, b) => b.date.localeCompare(a.date))
    const byDate = new Map()
    for (const t of sorted) {
      if (!byDate.has(t.date)) byDate.set(t.date, [])
      byDate.get(t.date).push(t)
    }
    return [...byDate.entries()]
  }, [visible])

  // 저장 / 삭제가 실패하면 에러가 그대로 창(TransactionModal)으로 전달되어 표시된다.
  async function handleSave(data) {
    if (modal.mode === 'add') {
      await addTx(data)
      showToast('거래를 추가했어요')
    } else {
      await updateTx(modal.transaction.id, data)
      showToast('거래를 수정했어요')
    }
    setModal(null)
  }

  async function handleDelete() {
    await deleteTx(modal.transaction.id)
    showToast('거래를 삭제했어요')
    setModal(null)
  }

  const isCurrentMonth = month >= currentMonth()

  // 고른 탭에 맞는 카테고리만 고를 수 있게
  const categoryOptions =
    typeFilter === 'all'
      ? [...CATEGORIES.expense, ...CATEGORIES.income]
      : CATEGORIES[typeFilter]

  // 탭을 바꾸면 그 탭에 없는 카테고리가 남지 않도록 카테고리 선택을 지운다
  function changeType(nextType) {
    setTypeFilter(nextType)
    setCategoryFilter('')
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>거래 내역</h1>
          <p className="page-subtitle">수입과 지출을 기록하고 확인해요.</p>
        </div>
        <button
          type="button"
          className="btn-add"
          onClick={() => setModal({ mode: 'add' })}
          aria-label="거래 추가"
        >
          +
        </button>
      </header>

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
        {!isCurrentMonth && (
          <button
            type="button"
            className="month-today"
            onClick={() => setMonth(currentMonth())}
          >
            이번 달로
          </button>
        )}
      </div>

      <section className="summary-cards">
        <div className="card summary-card">
          <span>수입</span>
          <strong className="is-income">{formatWon(totals.income)}</strong>
        </div>
        <div className="card summary-card">
          <span>지출</span>
          <strong className="is-expense">{formatWon(totals.expense)}</strong>
        </div>
        <div className="card summary-card">
          <span>잔액</span>
          <strong>{formatWon(totals.income - totals.expense)}</strong>
        </div>
      </section>

      <div className="tx-filters">
        <div className="type-tabs" role="tablist" aria-label="거래 종류">
          {TYPE_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={typeFilter === tab.value}
              className={`type-tab${typeFilter === tab.value ? ' is-active' : ''}`}
              onClick={() => changeType(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select
          className="filter-select"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="카테고리"
        >
          <option value="">전체 카테고리</option>
          {categoryOptions.map((c) => (
            <option key={c.value} value={c.value}>
              {c.icon} {c.label}
            </option>
          ))}
        </select>

        <input
          className="filter-search"
          type="search"
          placeholder="메모 검색"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="메모 검색"
        />
      </div>

      <section className="card tx-card">
        <AsyncContent
          loading={loading}
          error={error}
          isEmpty={groups.length === 0}
          empty={
            list.length === 0 ? (
                <div className="empty">
                  <p className="empty-icon" aria-hidden="true">
                    🗒️
                  </p>
                  <p>{formatMonthLabel(month)}에는 아직 기록이 없어요.</p>
                  <button
                    type="button"
                    className="btn-primary-sm"
                    onClick={() => setModal({ mode: 'add' })}
                  >
                    첫 거래 추가하기
                  </button>
                </div>
            ) : (
              <p className="state-text">조건에 맞는 거래가 없어요.</p>
            )
          }
        >
          {groups.map(([date, items]) => (
            <div key={date} className="tx-group">
              <h3 className="tx-date">
                <span>{formatDateLabel(date)}</span>
                <span className="tx-date-total">{formatDayTotal(items)}</span>
              </h3>
              <ul className="tx-list">
                {items.map((t) => {
                  const category = getCategory(t.category)
                  const isIncome = t.type === 'income'
                  return (
                    <li key={t.id}>
                      <button
                        type="button"
                        className="tx-item"
                        onClick={() =>
                          setModal({ mode: 'edit', transaction: t })
                        }
                      >
                        <span className="tx-icon" aria-hidden="true">
                          {category.icon}
                        </span>
                        <span className="tx-info">
                          <span className="tx-title">
                            {t.memo || category.label}
                          </span>
                          <span className="tx-sub">{category.label}</span>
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
            </div>
          ))}
        </AsyncContent>
      </section>

      {modal && (
        <TransactionModal
          mode={modal.mode}
          initial={modal.transaction}
          onSave={handleSave}
          onDelete={handleDelete}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  )
}
