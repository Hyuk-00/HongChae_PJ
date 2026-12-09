import { useEffect, useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { getSummary } from '../services/summaryService'
import { categoryShares, fillDays } from '../utils/stats'
import { currentMonth, formatMonthLabel, formatWon, monthRange, shiftMonth } from '../utils/format'
import './StatsPage.css'

const PERIODS = [
  { value: 'this', label: '이번 달' },
  { value: 'last', label: '지난달' },
]

// 차트 글자·툴팁 모양 (앱의 다른 화면과 맞춘 색)
const AXIS_TICK = { fontSize: 12, fill: '#8a97a6' }
const TOOLTIP_STYLE = {
  border: 'none',
  borderRadius: 12,
  boxShadow: '0 8px 24px -8px rgba(22, 78, 70, 0.3)',
  fontSize: 13,
}

// 세로축 숫자를 짧게: 30000 → "3만"
function shortWon(value) {
  return value >= 10000 ? `${Math.round(value / 10000)}만` : String(value)
}

/**
 * 통계 화면
 * - 이번 달 / 지난달을 고르면 그 달의 지출을 차트로 보여준다.
 * - 카테고리별 도넛 차트 + 목록, 일별 막대 차트
 * - 데이터는 getSummary(groupBy: 'category' | 'day')로 받는다. (구독이 아니라 달을 바꿀 때마다 불러온다)
 */
export default function StatsPage() {
  const [period, setPeriod] = useState('this')
  const thisMonth = currentMonth()
  const month = period === 'this' ? thisMonth : shiftMonth(thisMonth, -1)

  // 어떤 달의 결과인지 같이 저장해서, 달을 바꾸면 자동으로 '불러오는 중'이 된다.
  const [result, setResult] = useState({ month: null, byCategory: null, byDay: null, error: '' })

  useEffect(() => {
    let ignore = false // 달을 바꾼 뒤 늦게 도착한 결과는 무시
    Promise.all([
      getSummary({ ...monthRange(month), groupBy: 'category' }),
      getSummary({ ...monthRange(month), groupBy: 'day' }),
    ])
      .then(([byCategory, byDay]) => {
        if (!ignore) setResult({ month, byCategory, byDay, error: '' })
      })
      .catch((err) => {
        if (!ignore) {
          setResult({
            month,
            byCategory: null,
            byDay: null,
            error: err?.message ?? '통계를 불러오지 못했어요.',
          })
        }
      })
    return () => {
      ignore = true
    }
  }, [month])

  const loading = result.month !== month
  const shares = useMemo(
    () => (result.byCategory ? categoryShares(result.byCategory.items) : []),
    [result.byCategory],
  )
  const days = useMemo(
    () => (result.byDay ? fillDays(month, result.byDay.items) : []),
    [result.byDay, month],
  )
  const totalExpense = result.byCategory?.expense ?? 0

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>통계</h1>
          <p className="page-subtitle">카테고리별, 날짜별로 지출을 분석해요.</p>
        </div>
      </header>

      <div className="st-period">
        <div className="st-toggle" role="group" aria-label="기간 선택">
          {PERIODS.map((item) => (
            <button
              key={item.value}
              type="button"
              className={period === item.value ? 'is-active' : ''}
              aria-pressed={period === item.value}
              onClick={() => setPeriod(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span className="st-month">{formatMonthLabel(month)}</span>
      </div>

      {loading && <section className="card st-state">통계를 불러오는 중...</section>}

      {!loading && result.error && (
        <section className="card st-state is-error" role="alert">
          {result.error}
        </section>
      )}

      {!loading && !result.error && totalExpense === 0 && (
        <section className="card st-state">이 기간에는 지출이 없어요.</section>
      )}

      {!loading && !result.error && totalExpense > 0 && (
        <div className="st-grid">
          <section className="card st-card">
            <h2>카테고리별 지출</h2>
            <p className="st-total">
              총 <strong>{formatWon(totalExpense)}</strong>
            </p>
            <div className="st-chart" role="img" aria-label="카테고리별 지출 도넛 차트">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={shares}
                    dataKey="expense"
                    nameKey="label"
                    innerRadius="58%"
                    outerRadius="90%"
                    paddingAngle={2}
                    isAnimationActive={false}
                  >
                    {shares.map((share) => (
                      <Cell key={share.value} fill={share.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    formatter={(value, name) => [formatWon(value), name]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="st-list">
              {shares.map((share) => (
                <li key={share.value}>
                  <span className="st-dot" style={{ background: share.color }} aria-hidden="true" />
                  <span className="st-name">
                    {share.icon} {share.label}
                  </span>
                  <span className="st-amount">{formatWon(share.expense)}</span>
                  <span className="st-rate">{share.rate}%</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="card st-card">
            <h2>일별 지출</h2>
            <div className="st-chart" role="img" aria-label="일별 지출 막대 차트">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={days} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="#eef3f2" vertical={false} />
                  <XAxis
                    dataKey="day"
                    interval={1}
                    tickMargin={6}
                    tick={AXIS_TICK}
                    tickLine={false}
                    axisLine={{ stroke: '#e1e8ec' }}
                  />
                  <YAxis
                    tickFormatter={shortWon}
                    width={40}
                    tick={AXIS_TICK}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    cursor={{ fill: '#f3f9f7' }}
                    labelFormatter={(day) => `${formatMonthLabel(month)} ${day}일`}
                    formatter={(value) => [formatWon(value), '지출']}
                  />
                  <Bar
                    dataKey="expense"
                    fill="#1fb57f"
                    radius={[4, 4, 0, 0]}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
