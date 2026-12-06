// 예산 서비스 — Firestore의 budgets 컬렉션에 저장한다. (계약서 2절 '집계·예산')
import { collection, doc, getDocs, query, setDoc, where } from 'firebase/firestore';
import { db } from '../firebase/config.js';
import { fromFirestoreError } from './errors.js';
import { fetchTransactions } from './transactionService.js';
import { requireUid } from './session.js';
import { assertMonth, validateBudget } from './validators.js';

const COLLECTION = 'budgets';

export async function setBudget({ month, category, limit }) {
  const uid = requireUid();
  validateBudget({ month, category, limit });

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
