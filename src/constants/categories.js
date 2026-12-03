// 카테고리 목록 (계약서 1장 '카테고리 목록'과 같은 값)
// value: 저장되는 값 / label: 화면 표시 / icon: 화면 꾸밈용
export const CATEGORIES = {
  expense: [
    { value: 'food', label: '식비', icon: '🍜' },
    { value: 'transport', label: '교통', icon: '🚌' },
    { value: 'shopping', label: '쇼핑', icon: '🛍️' },
    { value: 'culture', label: '문화·여가', icon: '🎬' },
    { value: 'etc', label: '기타', icon: '📦' },
  ],
  income: [
    { value: 'allowance', label: '용돈', icon: '💌' },
    { value: 'salary', label: '월급', icon: '💼' },
    { value: 'etc_income', label: '기타 수입', icon: '✨' },
  ],
}

const ALL_CATEGORIES = [...CATEGORIES.expense, ...CATEGORIES.income]

// 저장된 값('food')으로 화면 표시 정보({ label: '식비', icon: '🍜' })를 찾는다.
export function getCategory(value) {
  return (
    ALL_CATEGORIES.find((category) => category.value === value) ?? {
      value,
      label: value,
      icon: '❔',
    }
  )
}
