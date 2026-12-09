// 검증 규칙과 에러 변환 테스트 (npm test).
// 거래 저장·권한은 Firestore가 필요해서, 실제 Firebase에서 직접 확인한다.
import { describe, expect, it, vi } from 'vitest';
import { fromFirestoreError } from './errors.js';
import { requireUid, setCurrentUid } from './session.js';
import { validateBudget, validateRecurring, validateTransaction } from './validators.js';

// 실패할 것으로 예상되는 호출에서 에러 코드를 꺼낸다. (실패하지 않으면 'NO_ERROR')
function codeOf(fn) {
  try {
    fn();
    return 'NO_ERROR';
  } catch (error) {
    return error.code;
  }
}

const valid = { type: 'expense', amount: 5000, category: 'food', date: '2020-01-01', memo: '점심' };
const check = (changes) => codeOf(() => validateTransaction({ ...valid, ...changes }));

describe('거래 검증', () => {
  it('올바른 값은 통과한다', () => {
    expect(check({})).toBe('NO_ERROR');
  });

  it('금액이 범위 밖이거나 정수가 아니면 INVALID_AMOUNT', () => {
    for (const amount of [0, -1, 10_000_001, 1.5, '1000']) {
      expect(check({ amount })).toBe('INVALID_AMOUNT');
    }
  });

  it('미래 날짜·형식 오류·없는 날짜는 INVALID_DATE', () => {
    for (const date of ['2999-01-01', '2026-02-31', '2026/12/01', '']) {
      expect(check({ date })).toBe('INVALID_DATE');
    }
  });

  it('목록에 없거나 수입/지출과 안 맞는 카테고리는 INVALID_CATEGORY', () => {
    expect(check({ category: 'unknown' })).toBe('INVALID_CATEGORY');
    expect(check({ category: 'salary' })).toBe('INVALID_CATEGORY'); // 지출인데 수입 카테고리
    expect(check({ type: 'income', category: 'food' })).toBe('INVALID_CATEGORY');
  });

  it('type이 잘못되면 INVALID_TYPE, 메모가 31자면 MEMO_TOO_LONG', () => {
    expect(check({ type: 'transfer' })).toBe('INVALID_TYPE');
    expect(check({ memo: 'a'.repeat(31) })).toBe('MEMO_TOO_LONG');
    expect(check({ memo: 'a'.repeat(30) })).toBe('NO_ERROR');
  });
});

describe('예산 검증', () => {
  const validBudget = { month: '2026-12', category: 'food', limit: 100000 };
  const checkBudget = (changes) => codeOf(() => validateBudget({ ...validBudget, ...changes }));

  it('올바른 값은 통과하고, 수입 카테고리는 INVALID_CATEGORY', () => {
    expect(checkBudget({})).toBe('NO_ERROR');
    expect(checkBudget({ category: 'salary' })).toBe('INVALID_CATEGORY');
  });

  it('월 형식이 틀리면 INVALID_DATE, 한도가 음수·소수면 INVALID_AMOUNT', () => {
    expect(checkBudget({ month: '2026-13' })).toBe('INVALID_DATE');
    expect(checkBudget({ limit: -1 })).toBe('INVALID_AMOUNT');
    expect(checkBudget({ limit: 1.5 })).toBe('INVALID_AMOUNT');
  });

  it('한도 0원은 통과한다 (예산 삭제로 처리)', () => {
    expect(checkBudget({ limit: 0 })).toBe('NO_ERROR');
  });
});

describe('고정 지출 검증', () => {
  const validRecurring = { type: 'expense', amount: 450000, category: 'etc', day: 25, memo: '월세' };
  const checkRecurring = (changes) => codeOf(() => validateRecurring({ ...validRecurring, ...changes }));

  it('올바른 값은 통과한다 (메모는 없어도 된다)', () => {
    expect(checkRecurring({})).toBe('NO_ERROR');
    expect(checkRecurring({ memo: undefined })).toBe('NO_ERROR');
  });

  it('매달 날짜는 1~31 사이 정수여야 한다', () => {
    expect(checkRecurring({ day: 1 })).toBe('NO_ERROR');
    expect(checkRecurring({ day: 31 })).toBe('NO_ERROR');
    expect(checkRecurring({ day: 0 })).toBe('INVALID_DAY');
    expect(checkRecurring({ day: 32 })).toBe('INVALID_DAY');
    expect(checkRecurring({ day: 15.5 })).toBe('INVALID_DAY');
    expect(checkRecurring({ day: '25' })).toBe('INVALID_DAY');
  });

  it('금액·종류·카테고리·메모도 거래와 같은 규칙으로 검사한다', () => {
    expect(checkRecurring({ amount: 0 })).toBe('INVALID_AMOUNT');
    expect(checkRecurring({ amount: 10000001 })).toBe('INVALID_AMOUNT');
    expect(checkRecurring({ type: 'gift' })).toBe('INVALID_TYPE');
    expect(checkRecurring({ category: 'salary' })).toBe('INVALID_CATEGORY'); // 지출에 수입 카테고리
    expect(checkRecurring({ type: 'income', category: 'salary' })).toBe('NO_ERROR');
    expect(checkRecurring({ memo: 'a'.repeat(31) })).toBe('MEMO_TOO_LONG');
  });
});

describe('로그인 확인과 에러 변환', () => {
  it('로그인하지 않았으면 NOT_LOGGED_IN', () => {
    setCurrentUid(null);
    expect(codeOf(() => requireUid())).toBe('NOT_LOGGED_IN');
    setCurrentUid('uid-1');
    expect(requireUid()).toBe('uid-1');
  });

  it('Firestore의 permission-denied는 PERMISSION_DENIED로 바뀐다', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(fromFirestoreError({ code: 'permission-denied' }).code).toBe('PERMISSION_DENIED');
    expect(fromFirestoreError({ code: 'failed-precondition' }).code).toBe('SAVE_FAILED');
  });
});
