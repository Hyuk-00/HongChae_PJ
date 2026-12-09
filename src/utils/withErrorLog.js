/**
 * 서비스 함수를 감싸서, 실패하면 콘솔에 기록을 남기는 데코레이터 (Decorator 패턴)
 * - 원래 함수의 동작(넣는 값, 돌려받는 값, 던지는 에러)은 그대로 두고 '기록'만 덧붙인다.
 * - 화면에는 계약서 message만 보이니, 어떤 호출이 어떤 값으로 실패했는지
 *   개발자가 콘솔(F12)에서 확인할 수 있다.
 *
 * @param {Function} fn 감쌀 서비스 함수 (Promise를 돌려주는 함수)
 * @param {string} name 기록에 남길 이름
 * @returns {Function} fn과 똑같이 쓰는 함수
 */
export function withErrorLog(fn, name = fn.name || 'service') {
  return async (...args) => {
    try {
      return await fn(...args)
    } catch (err) {
      console.error(`[${name}] 실패`, { args, error: err })
      throw err // 화면은 지금처럼 에러를 받아서 message를 보여준다
    }
  }
}
