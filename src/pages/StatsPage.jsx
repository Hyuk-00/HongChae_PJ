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
import { buildCalendar, categoryShares, fillDays } from '../utils/stats'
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

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

// 달력 칸 안에 넣는 짧은 금액: 48000 → "4.8만", 3500 → "3,500"
function compactWon(value) {
  if (value >= 10000) return `${Math.round(value / 1000) / 10}만`
  return value.toLocaleString('ko-KR')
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
  const weeks = useMemo(() => buildCalendar(month, days), [month, days])
  const today = new Date().toLocaleDateString('sv-SE') // "2026-12-09"
  const totalExpense = result.byCategory?.expense ?? 0
  const totalIncome = result.byCategory?.income ?? 0
  const hasData = totalExpense > 0 || totalIncome > 0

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

      {!loading && !result.error && !hasData && (
        <section className="card st-state">이 기간에는 수입·지출 내역이 없어요.</section>
      )}

      {!loading && !result.error && hasData && (
        <div className="st-grid">
          {totalExpense > 0 && (
            <>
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
                        width={52}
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
            </>
          )}

          <section className="card st-card st-calendar-card">
            <h2>수입·지출 달력</h2>
            <p className="st-cal-summary">
              <span className="is-income">
                수입 <strong>{formatWon(totalIncome)}</strong>
              </span>
              <span className="is-expense">
                지출 <strong>{formatWon(totalExpense)}</strong>
              </span>
            </p>
            <div className="st-calendar" role="table" aria-label="달력으로 보는 일별 수입·지출">
              <div className="st-cal-row st-cal-head" role="row">
                {WEEKDAYS.map((name, index) => (
                  <span
                    key={name}
                    role="columnheader"
                    className={index === 0 ? 'is-sun' : index === 6 ? 'is-sat' : ''}
                  >
                    {name}
                  </span>
                ))}
              </div>
              {weeks.map((week, weekIndex) => (
                <div className="st-cal-row" role="row" key={weekIndex}>
                  {week.map((cell, index) =>
                    cell ? (
                      <div
                        key={cell.date}
                        role="cell"
                        className={`st-cal-cell${cell.income > 0 || cell.expense > 0 ? ' has-money' : ''}${
                          cell.date === today ? ' is-today' : ''
                        }`}
                        title={`${formatMonthLabel(month)} ${cell.day}일 · ${
                          cell.income > 0 || cell.expense > 0
                            ? `수입 ${formatWon(cell.income)} · 지출 ${formatWon(cell.expense)}`
                            : '내역 없음'
                        }`}
                      >
                        <span className={`st-cal-day${index === 0 ? ' is-sun' : index === 6 ? ' is-sat' : ''}`}>
                          {cell.day}
                        </span>
                        <span className="st-cal-money">
                          {cell.income > 0 && <span className="st-cal-income">+{compactWon(cell.income)}</span>}
                          {cell.expense > 0 && <span className="st-cal-expense">-{compactWon(cell.expense)}</span>}
                        </span>
                      </div>
                    ) : (
                      <div key={`empty-${index}`} className="st-cal-cell is-empty" role="cell" />
                    ),
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
