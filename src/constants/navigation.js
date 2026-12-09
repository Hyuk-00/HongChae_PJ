/**
 * 사이드바 메뉴 트리 (Composite 패턴)
 * - 메뉴 하나(leaf)와 메뉴 묶음(group)을 같은 모양의 '노드'로 다룬다.
 * - 묶음은 children에 다른 노드를 담는다. 묶음 안에 묶음을 넣어도 같은 방식으로 그려진다.
 * - 메뉴를 추가·이동할 때는 이 트리만 고치면 된다.
 */
export const NAV_TREE = [
  {
    label: '요약',
    children: [{ to: '/', label: '홈', icon: '🏠', end: true }],
  },
  {
    label: '가계부',
    children: [
      { to: '/transactions', label: '거래 내역', icon: '🧾' },
      { to: '/budget', label: '예산', icon: '🎯' },
      { to: '/recurring', label: '고정 지출', icon: '🔁' },
      { to: '/stats', label: '통계', icon: '📊' },
    ],
  },
]
