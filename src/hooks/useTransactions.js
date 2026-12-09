import { useEffect, useState } from 'react'
import { subscribeTransactions } from '../services/transactionService'
import { monthRange } from '../utils/format'

const EMPTY_LIST = []

/**
 * 한 달의 거래 목록을 구독하는 훅 (Observer 패턴)
 * - subscribeTransactions가 '주체(Subject)', 이 훅의 콜백이 '관찰자(Observer)'다.
 * - 거래가 추가·수정·삭제되면 서비스가 콜백을 다시 불러 주고, 화면이 자동으로 갱신된다.
 * - 달이 바뀌거나 화면이 사라지면 구독을 해제한다.
 *
 * @param {string} month "2026-12"
 * @param {string} errorMessage 실패했는데 서비스가 메시지를 주지 않을 때 보여줄 문구
 * @returns {{ list: Array, loading: boolean, error: string }}
 */
export function useTransactions(month, errorMessage = '거래를 불러오지 못했어요.') {
  // 어떤 달의 결과인지 같이 저장해서, 달을 바꾸면 자동으로 '불러오는 중'이 된다.
  const [result, setResult] = useState({ month: null, list: EMPTY_LIST, error: '' })

  useEffect(() => {
    try {
      // 돌려받은 '구독 해제 함수'를 그대로 반환 → 달이 바뀌거나 화면이 사라지면 해제
      return subscribeTransactions(monthRange(month), (list) => {
        setResult({ month, list, error: '' })
      })
    } catch (err) {
      // 구독 시작이 실패하면 에러를 표시한다.
      // effect 안에서 setState를 바로 부르지 않도록 한 박자 늦춘다. (react-hooks/set-state-in-effect)
      let cancelled = false
      Promise.resolve().then(() => {
        if (!cancelled) {
          setResult({ month, list: EMPTY_LIST, error: err?.message ?? errorMessage })
        }
      })
      return () => {
        cancelled = true
      }
    }
  }, [month, errorMessage])

  const loading = result.month !== month
  return {
    list: loading ? EMPTY_LIST : result.list,
    loading,
    error: loading ? '' : result.error,
  }
}
