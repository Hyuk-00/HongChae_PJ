import { currentMonth, formatMonthLabel } from '../utils/format'
import './HomePage.css'

/**
 * 홈 화면
 * - 지금 단계: 제목만
 */
export default function HomePage() {
  const month = currentMonth()

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>홈</h1>
          <p className="page-subtitle">{formatMonthLabel(month)} 한눈에 보기</p>
        </div>
      </header>
    </div>
  )
}
