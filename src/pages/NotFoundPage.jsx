import { Link } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle'
import './NotFoundPage.css'

/** 없는 주소로 들어왔을 때 보여주는 화면 */
export default function NotFoundPage() {
  usePageTitle('페이지를 찾을 수 없음')
  return (
    <div className="page">
      <section className="card not-found">
        <p className="not-found-code" aria-hidden="true">
          404
        </p>
        <h1>페이지를 찾을 수 없어요</h1>
        <p className="page-subtitle">주소가 바뀌었거나 없는 페이지예요.</p>
        <Link to="/" className="btn-primary-sm not-found-home">
          홈으로 가기
        </Link>
      </section>
    </div>
  )
}
