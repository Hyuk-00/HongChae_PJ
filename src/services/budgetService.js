// 예산 서비스 — Firestore의 budgets 컬렉션에 저장한다. (계약서 2절 '집계·예산')
import { collection, deleteDoc, doc, getDocs, query, setDoc, where } from 'firebase/firestore';
import { db } from '../firebase/config.js';
import { fromFirestoreError } from './errors.js';
import { fetchTransactions } from './transactionService.js';
import { requireUid } from './session.js';
import { assertMonth, validateBudget } from './validators.js';

const COLLECTION = 'budgets';

// 한도 0원은 "예산 없음"이라서 저장하지 않고 예산을 지운다. (이때는 null을 돌려준다)
export async function setBudget({ month, category, limit }) {
  const uid = requireUid();
  validateBudget({ month, category, limit });
  if (limit === 0) {
    await deleteBudget({ month, category });
    return null;
  }

  // 문서 ID를 정해 두면 같은 달·같은 카테고리는 한도만 덮어써진다.
  const id = `${uid}_${month}_${category}`;
  const budget = { ownerId: uid, month, category, limit };
  try {
    await setDoc(doc(db, COLLECTION, id), budget);
  } catch (error) {
    throw fromFirestoreError(error);
  }
  return { id, ...budget };
}

// 예산 삭제. 원래 예산이 없어도 에러 없이 끝난다.
export async function deleteBudget({ month, category }) {
  const uid = requireUid();
  validateBudget({ month, category, limit: 0 });

  const id = `${uid}_${month}_${category}`;
  try {
    // 없는 문서를 바로 지우면 Firestore 규칙(resource.data.ownerId)이 거부하므로, 있는지 먼저 확인한다.
    const snapshot = await getDocs(
      query(collection(db, COLLECTION), where('ownerId', '==', uid), where('month', '==', month)),
    );
    if (!snapshot.docs.some((d) => d.id === id)) return;
    await deleteDoc(doc(db, COLLECTION, id));
  } catch (error) {
    throw fromFirestoreError(error);
  }
}

export async function getBudgetStatus(month) {
  const uid = requireUid();
  assertMonth(month);

  try {
    const [budgetSnapshot, transactions] = await Promise.all([
      getDocs(query(collection(db, COLLECTION), where('ownerId', '==', uid), where('month', '==', month))),
      fetchTransactions({ from: `${month}-01`, to: `${month}-31` }),
    ]);

    const spentByCategory = new Map();
    for (const t of transactions) {
      if (t.type !== 'expense') continue;
      spentByCategory.set(t.category, (spentByCategory.get(t.category) ?? 0) + t.amount);
    }

    return budgetSnapshot.docs.map((d) => {
      const b = d.data();
      const spent = spentByCategory.get(b.category) ?? 0;
      return {
        category: b.category,
        limit: b.limit,
        spent,
        rate: Math.round((spent / b.limit) * 1000) / 10, // 소수점 첫째 자리까지
        over: spent > b.limit,
      };
    });
  } catch (error) {
    throw fromFirestoreError(error);
  }
}
