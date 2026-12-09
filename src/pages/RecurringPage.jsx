import { useEffect, useState } from 'react'
import {
  addRecurring,
  applyRecurring,
  deleteRecurring,
  fetchRecurrings,
  updateRecurring,
} from '../services/recurringService'
import RecurringModal from '../components/RecurringModal'
import ConfirmDialog from '../components/ConfirmDialog'
import AsyncContent from '../components/AsyncContent'
import { getCategory } from '../constants/categories'
import { withErrorLog } from '../utils/withErrorLog'
import { usePageTitle } from '../hooks/usePageTitle'
import { formatWon } from '../utils/format'
import './RecurringPage.css'

// 실패하면 콘솔에 기록이 남도록 감싼 서비스 함수 (Decorator)
const loadRecurrings = withErrorLog(fetchRecurrings, 'fetchRecurrings')
const saveRecurring = withErrorLog(addRecurring, 'addRecurring')
const changeRecurring = withErrorLog(updateRecurring, 'updateRecurring')
const removeRecurring = withErrorLog(deleteRecurring, 'deleteRecurring')
const fillRecurring = withErrorLog(applyRecurring, 'applyRecurring')

/**
 * 고정 지출 화면
 * - 월세, 구독료처럼 매달 같은 날 나가는(또는 들어오는) 거래를 한 번 등록해 둔다.
 * - 날짜가 되면 앱을 열 때 거래 내역에 자동으로 들어간다. (등록해도 이미 들어간 거래는 안 바뀜)
 */
export default function RecurringPage() {
  usePageTitle('고정 지출')
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState({ loaded: false, items: [], error: '' })
  const [adding, setAdding] = useState(false)
  // 수정 중인 고정 지출 (null이면 수정 창 닫힘)
  const [editing, setEditing] = useState(null)
  // 삭제 확인 창에 맡길 명령 (Command 패턴). null이면 닫힘
  const [deleteCommand, setDeleteCommand] = useState(null)

  // 목록 불러오기 (화면이 사라진 뒤 도착한 결과는 무시)
  useEffect(() => {
    let ignore = false
    loadRecurrings()
      .then((items) => {
        if (!ignore) setResult({ loaded: true, items, error: '' })
      })
      .catch((err) => {
        if (!ignore) {
          setResult({
            loaded: true,
            items: [],
            error: err?.message ?? '고정 지출을 불러오지 못했어요.',
          })
        }
      })
    return () => {
      ignore = true
    }
  }, [reloadKey])

  const reload = () => setReloadKey((key) => key + 1)

  // 저장이 실패하면 에러가 그대로 창(RecurringModal)으로 전달되어 표시된다.
  async function handleSave(data) {
    await saveRecurring(data)
    await fillRecurring() // 오늘이 그 날짜라면 바로 거래에 넣는다
    setAdding(false)
    reload()
  }

  // 수정은 앞으로 만들 거래부터 적용된다. (이미 들어간 거래는 그대로)
  async function handleUpdate(data) {
    await changeRecurring(editing.id, data)
    await fillRecurring() // 날짜를 오늘로 바꿨다면 바로 거래에 넣는다
    setEditing(null)
    reload()
  }

  function askDelete(item) {
    const category = getCategory(item.category)
    const name = item.memo || category.label
    setDeleteCommand({
      title: '고정 지출 삭제',
      message: `"${name}" 고정 지출을 삭제할까요? 이미 거래 내역에 들어간 거래는 그대로 남아요.`,
      confirmLabel: '삭제',
      execute: async () => {
        await removeRecurring(item.id)
        setDeleteCommand(null)
        reload()
      },
    })
  }

  const { items } = result

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>고정 지출</h1>
          <p className="page-subtitle">
            월세, 구독료처럼 매달 같은 날 나가는 돈을 한 번만 등록해 두세요.
          </p>
        </div>
        <button
          type="button"
          className="btn-add"
          onClick={() => setAdding(true)}
          aria-label="고정 지출 추가"
        >
          +
        </button>
      </header>

      <section className="card rc-card">
        <AsyncContent
          loading={!result.loaded}
          error={result.error}
          isEmpty={items.length === 0}
          stateClassName="rc-state"
          empty={
            <div className="rc-state">
              <p>등록한 고정 지출이 없어요.</p>
              <button type="button" className="btn-primary-sm" onClick={() => setAdding(true)}>
                첫 고정 지출 추가
              </button>
            </div>
          }
        >
          <ul className="rc-list">
            {items.map((item) => {
              const category = getCategory(item.category)
              const isIncome = item.type === 'income'
              return (
                <li key={item.id} className="rc-item">
                  <span className="rc-icon" aria-hidden="true">
                    {category.icon}
                  </span>
                  <span className="rc-info">
                    <span className="rc-title">{item.memo || category.label}</span>
                    <span className="rc-sub">
                      매달 {item.day}일 · {category.label}
                    </span>
                  </span>
                  <span className={`rc-amount${isIncome ? ' is-income' : ' is-expense'}`}>
                    {isIncome ? '+' : '-'}
                    {formatWon(item.amount)}
                  </span>
                  <button
                    type="button"
                    className="rc-edit"
                    onClick={() => setEditing(item)}
                    aria-label={`${item.memo || category.label} 수정`}
                  >
                    수정
                  </button>
                  <button
                    type="button"
                    className="rc-delete"
                    onClick={() => askDelete(item)}
                    aria-label={`${item.memo || category.label} 삭제`}
                  >
                    삭제
                  </button>
                </li>
              )
            })}
          </ul>
        </AsyncContent>
      </section>

      <p className="rc-note">
        거래는 날짜가 지난 뒤 앱을 열 때 거래 내역에 들어가요. 등록한 날 이후 처음 오는 날짜부터 시작하고, 수정하면 앞으로 만들 거래부터 바뀌어요.
      </p>

      {adding && <RecurringModal onSave={handleSave} onClose={() => setAdding(false)} />}

      {editing && (
        <RecurringModal
          initial={editing}
          onSave={handleUpdate}
          onClose={() => setEditing(null)}
        />
      )}

      {deleteCommand && (
        <ConfirmDialog command={deleteCommand} onCancel={() => setDeleteCommand(null)} />
      )}
    </div>
  )
}
