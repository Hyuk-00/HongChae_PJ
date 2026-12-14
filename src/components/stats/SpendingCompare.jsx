import { useEffect, useState } from 'react'
import { getSummary } from '../../services/summaryService'
import { formatWon, today } from '../../utils/format'
import { compareSpending, sameDaysRanges } from '../../utils/spendingCompare'
import './SpendingCompare.css'

// 큰 글자 문구
function headline(result) {
  const percent = result.percent === null ? '' : ` (${result.percent}%)`
  if (result.state === 'more') return `${formatWon(result.diff)} 더 썼어요${percent}`
  if (result.state === 'less') return `${formatWon(result.diff)} 덜 썼어요${percent}`
  return '지난달과 똑같이 썼어요'
}

/**
 * 통계 화면 - 기간 선택 아래에 말풍선처럼 뜨는 "지난달 같은 일수와 비교"
 * - 이번 달 1일~오늘 지출을 지난달 1일~같은 날짜 지출과 비교한다. (어떤 기간 탭을 골라도 같다)
 * - 두 달 모두 지출이 없거나 불러오지 못하면 아무것도 보여주지 않는다. (없어도 되는 안내라서)
 * - 닫기(×)를 누르면 이 화면을 떠날 때까지 숨긴다.
 */
export default function SpendingCompare() {
  const [data, setData] = useState(null)
  const [closed, setClosed] = useState(false)

  useEffect(() => {
    let ignore = false
    const ranges = sameDaysRanges(today())
    Promise.all([
      getSummary({ ...ranges.current, groupBy: 'month' }),
      getSummary({ ...ranges.previous, groupBy: 'month' }),
    ])
      .then(([current, previous]) => {
        if (!ignore) {
          setData({ ranges, current: current.expense, previous: previous.expense })
        }
      })
      .catch(() => {
        // 비교는 덤이라서, 실패해도 통계 화면은 그대로 보여준다.
      })
    return () => {
      ignore = true
    }
  }, [])

  if (closed || !data) return null
  const { ranges } = data
  const result = compareSpending(data.current, data.previous)
  if (result.state === 'none') return null

  return (
    <aside className={`st-compare is-${result.state}`} aria-label="지난달과 같은 일수로 비교">
      <button type="button" className="st-compare-close" onClick={() => setClosed(true)} aria-label="비교 닫기">
        ×
      </button>
      <p className="st-compare-title">지난달 같은 일수와 비교</p>
      <p className="st-compare-main">{headline(result)}</p>
      <p className="st-compare-sub">
        이번 달 1~{ranges.days}일 {formatWon(data.current)} · 지난달 1~{ranges.previousDays}일{' '}
        {formatWon(data.previous)}
      </p>
    </aside>
  )
}
