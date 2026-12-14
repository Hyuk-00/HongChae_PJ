// 고정 지출 서비스 — Firestore의 recurrings 컬렉션에 저장하고, 날짜가 되면 거래(transactions)를 만든다.
// 서버가 따로 없어서 '앱을 열 때' applyRecurring()이 빠진 거래를 채운다.
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase/config.js';
import { fromFirestoreError } from './errors.js';
import { requireUid } from './session.js';
import { todayString, validateRecurring, validateTransaction } from './validators.js';
import { dueDates, firstMonth, laterMonth } from '../utils/recurring.js';

const COLLECTION = 'recurrings';
const TRANSACTIONS = 'transactions';

// 고정 지출 등록. 첫 거래는 오늘 이후 처음 오는 N일부터 들어간다.
export async function addRecurring(data) {
  const uid = requireUid();
  validateRecurring(data ?? {});
  const { type, amount, category, day, memo = '' } = data;
  const nextMonth = firstMonth(day, todayString());
  try {
    const ref = await addDoc(collection(db, COLLECTION), {
      ownerId: uid,
      type,
      amount,
      category,
      day,
      memo,
      nextMonth,
      createdAt: serverTimestamp(),
    });
    return { id: ref.id, ownerId: uid, type, amount, category, day, memo, nextMonth };
  } catch (error) {
    throw fromFirestoreError(error);
  }
}

// 고정 지출 수정. 이미 만들어진 거래는 바뀌지 않고, 앞으로 만들 거래부터 새 값이 적용된다.
// - 매달 날짜를 바꾸면 다음 거래 달을 다시 계산한다.
// - 이미 거래가 만들어진 달로는 돌아가지 않는다. (같은 달 중복 방지)
//   예) 12월 9일에 '매달 1일'로 등록(첫 거래 1월) → 날짜를 16일로 수정하면 12월 16일부터 시작
export async function updateRecurring(id, data) {
  const uid = requireUid();
  validateRecurring(data ?? {});
  const { type, amount, category, day, memo = '' } = data;
  try {
    const ref = doc(db, COLLECTION, id);
    const current = await getDoc(ref);
    if (!current.exists()) throw { code: 'not-found' };
    const before = current.data();
    let nextMonth = before.nextMonth;
    if (before.day !== day) {
      const candidate = firstMonth(day, todayString());
      if (candidate < before.nextMonth) {
        // 앞당길 달에 이미 이 고정 지출로 만든 거래가 있으면 그 달은 건너뛴다.
        const made = await getDocs(
          query(
            collection(db, TRANSACTIONS),
            where('ownerId', '==', uid),
            where('recurringId', '==', id),
          ),
        );
        const alreadyMade = made.docs.some((d) => String(d.data().date).startsWith(candidate));
        nextMonth = alreadyMade ? laterMonth(before.nextMonth, candidate) : candidate;
      } else {
        nextMonth = candidate;
      }
    }
    await updateDoc(ref, { type, amount, category, day, memo, nextMonth });
    return { id, ownerId: before.ownerId, type, amount, category, day, memo, nextMonth };
  } catch (error) {
    throw fromFirestoreError(error);
  }
}

// 내 고정 지출 목록 (매달 날짜가 이른 순)
export async function fetchRecurrings() {
  const uid = requireUid();
  try {
    const snapshot = await getDocs(query(collection(db, COLLECTION), where('ownerId', '==', uid)));
    return snapshot.docs
      .map((d) => {
        const data = d.data()
        return {
          id: d.id,
          ownerId: data.ownerId,
          type: data.type,
          amount: data.amount,
          category: data.category,
          day: data.day,
          memo: data.memo ?? '',
          nextMonth: data.nextMonth,
        }
      })
      .sort((a, b) => a.day - b.day);
  } catch (error) {
    throw fromFirestoreError(error);
  }
}

// 고정 지출 삭제. 이미 만들어진 거래는 그대로 남는다.
export async function deleteRecurring(id) {
  requireUid();
  try {
    await deleteDoc(doc(db, COLLECTION, id));
  } catch (error) {
    throw fromFirestoreError(error);
  }
}

// 날짜가 된 고정 지출을 거래로 만든다. 만든 거래 개수를 돌려준다.
// - 거래 id를 `rec_고정지출id_달`로 정해서, 같은 달은 두 번 만들어지지 않는다.
// - 거래들과 '다음에 볼 달(nextMonth)' 갱신을 한 번에(batch) 저장해서 중간에 끊겨도 어긋나지 않는다.
// - 만들어진 거래를 사용자가 지워도, nextMonth가 이미 넘어갔으니 다시 만들어지지 않는다.
export async function applyRecurring(today = todayString()) {
  const uid = requireUid();
  const rules = await fetchRecurrings();
  let created = 0;

  for (const rule of rules) {
    const { dates, nextMonth } = dueDates(rule.nextMonth, rule.day, today);
    if (dates.length === 0) continue;

    try {
      const batch = writeBatch(db);
      for (const { month, date } of dates) {
        const transaction = {
          type: rule.type,
          amount: rule.amount,
          category: rule.category,
          date,
          memo: rule.memo ?? '',
        };
        validateTransaction(transaction);
        batch.set(doc(db, TRANSACTIONS, `rec_${rule.id}_${month}`), {
          ownerId: uid,
          ...transaction,
          createdAt: serverTimestamp(),
          recurringId: rule.id,
        });
      }
      batch.update(doc(db, COLLECTION, rule.id), { nextMonth });
      await batch.commit();
      created += dates.length;
    } catch (error) {
      throw fromFirestoreError(error);
    }
  }
  return created;
}
