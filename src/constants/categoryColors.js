// 통계 차트에서 카테고리마다 쓰는 고정 색.
// 순위가 바뀌어도 같은 카테고리는 같은 색을 유지한다.
// 사이트 테마(초록·청록)에 맞춘 색이고, 색약이 있어도 구분되도록
// 색상뿐 아니라 밝기 차이(진한 청록 → 초록 → 연한 민트)를 크게 뒀다.
// 화면에는 색뿐 아니라 이름·금액·비율을 목록으로 함께 보여 준다.
export const CATEGORY_COLORS = {
  food: '#1fb57f', // 테마 초록
  transport: '#0b5d57', // 진한 청록
  shopping: '#9be0c6', // 연한 민트
  culture: '#3b82b6', // 청색
  etc: '#a9b4c0', // 회청색
}

const FALLBACK_COLOR = '#a9b4c0'

export function getCategoryColor(value) {
  return CATEGORY_COLORS[value] ?? FALLBACK_COLOR
}
