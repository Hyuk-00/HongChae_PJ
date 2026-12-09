// 아직 만들지 않은 화면 자리 (홈, 통계, 예산)
import { usePageTitle } from '../hooks/usePageTitle'
export default function PlaceholderPage({ title, description }) {
  usePageTitle(title)
  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>{title}</h1>
          <p className="page-subtitle">{description}</p>
        </div>
      </header>
      <section className="card placeholder-card">
        <p>🚧 준비 중인 화면이에요.</p>
      </section>
    </div>
  )
}
