/**
 * 불러오는 화면의 공통 틀 (Template Method 패턴)
 * - 순서는 항상 같다: 불러오는 중 → 에러 → 빈 상태 → 내용
 * - 각 화면은 '빈 상태에서 보여줄 것(empty)'과 '내용(children)'만 채운다.
 *
 * @param {boolean} loading 불러오는 중이면 true
 * @param {string} error 실패 메시지 (없으면 빈 문자열)
 * @param {boolean} isEmpty 보여줄 내용이 없으면 true
 * @param {React.ReactNode} empty 빈 상태에서 보여줄 것
 * @param {string} stateClassName 상태 문구에 붙일 클래스 (화면마다 모양이 달라서)
 */
export default function AsyncContent({
  loading,
  error,
  isEmpty = false,
  empty = null,
  stateClassName = 'state-text',
  loadingText = '불러오는 중...',
  children,
}) {
  if (loading) {
    return <p className={stateClassName}>{loadingText}</p>
  }
  if (error) {
    return (
      <p className={`${stateClassName} is-error`} role="alert">
        {error}
      </p>
    )
  }
  if (isEmpty) {
    return empty
  }
  return children
}
