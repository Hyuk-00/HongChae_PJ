// 통계 차트에서 카테고리마다 쓰는 고정 색.
// 순위가 바뀌어도 같은 카테고리는 같은 색을 유지한다.
// 초록은 대표 색(식비)에만 쓰고, 나머지는 색조를 다르게 해서 조각끼리 잘 구분되게 했다.
// 색약이 있어도 구분되도록 색 사이의 밝기 차이도 뒀고,
// 화면에는 색뿐 아니라 이름·금액·비율을 목록으로 함께 보여 준다.
export const CATEGORY_COLORS = {
  food: '#1fb57f', // 테마 초록
  transport: '#3b82b6', // 차분한 파랑
  shopping: '#f2b84b', // 따뜻한 노랑
  culture: '#9a86c9', // 연보라
  etc: '#a9b4c0', // 회청색
}

const FALLBACK_COLOR = '#a9b4c0'

export function getCategoryColor(value) {
  return CATEGORY_COLORS[value] ?? FALLBACK_COLOR
}
