// 거래 서비스 — Firestore의 transactions 컬렉션에 저장한다.
// 함수 이름·넣는 값·돌려받는 값은 계약서와 같아서 화면은 고치지 않아도 된다.
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase/config.js';
import { createError, fromFirestoreError } from './errors.js';
import { requireUid } from './session.js';
import { assertAmount, assertCategory, assertDate, assertMemo, assertType, validateTransaction } from './validators.js';

const COLLECTION = 'transactions';

// Firestore 문서 → 계약서의 거래 모양 ({ id, ownerId, type, ..., createdAt: Date })
function toTransaction(snapshot) {
  const data = snapshot.data({ serverTimestamps: 'estimate' });
  return { id: snapshot.id, ...data, createdAt: data.createdAt?.toDate?.() ?? new Date() };
}

// 본인 거래만, 기간 안에서, 날짜 최신순으로 가져오는 질의
function rangeQuery(uid, { from, to } = {}) {
  const conditions = [where('ownerId', '==', uid)];
  if (from) conditions.push(where('date', '>=', from));
  if (to) conditions.push(where('date', '<=', to));
  return query(collection(db, COLLECTION), ...conditions, orderBy('date', 'desc'));
}

// 한 번만 읽어 목록을 돌려준다. (집계·예산 서비스가 쓴다)
export async function fetchTransactions(range = {}) {
  const uid = requireUid();
  try {
    const snapshot = await getDocs(rangeQuery(uid, range));
    return snapshot.docs.map(toTransaction);
  } catch (error) {
    throw fromFirestoreError(error);
  }
}

export async function addTransaction(data) {
  const uid = requireUid();
  validateTransaction(data ?? {});
  const { type, amount, category, date, memo = '' } = data;
  try {
    const ref = await addDoc(collection(db, COLLECTION), {
      ownerId: uid,
      type,
      amount,
      category,
      date,
      memo,
      createdAt: serverTimestamp(),
    });
    return { id: ref.id, ownerId: uid, type, amount, category, date, memo, createdAt: new Date() };
  } catch (error) {
    throw fromFirestoreError(error);
  }
}

// 내 거래인지 확인하면서 문서를 읽는다. 남의 것·없는 것은 에러로 막는다.
async function getOwnedDoc(id, uid) {
  const ref = doc(db, COLLECTION, id);
  let snapshot;
  try {
    snapshot = await getDoc(ref);
  } catch (error) {
    throw fromFirestoreError(error); // 남의 문서·없는 문서는 규칙이 permission-denied로 거절한다
  }
  if (!snapshot.exists()) throw createError('NOT_FOUND');
  if (snapshot.data().ownerId !== uid) throw createError('PERMISSION_DENIED');
  return { ref, snapshot };
}

export async function updateTransaction(id, changes) {
  const uid = requireUid();
  const { ref, snapshot } = await getOwnedDoc(id, uid);
  const found = snapshot.data();

  // 바꿀 칸만 검사하되, type/category는 합친 결과로 짝이 맞는지 본다.
  const allowedKeys = ['type', 'amount', 'category', 'date', 'memo'];
  const safeChanges = Object.fromEntries(
    Object.entries(changes ?? {}).filter(([key]) => allowedKeys.includes(key)),
  );
  if ('type' in safeChanges) assertType(safeChanges.type);
  if ('amount' in safeChanges) assertAmount(safeChanges.amount);
  if ('date' in safeChanges) assertDate(safeChanges.date);
  if ('memo' in safeChanges) assertMemo(safeChanges.memo);
  assertCategory(safeChanges.category ?? found.category, safeChanges.type ?? found.type);

  try {
    await updateDoc(ref, safeChanges);
  } catch (error) {
    throw fromFirestoreError(error);
  }
  return { ...toTransaction(snapshot), ...safeChanges };
}

export async function deleteTransaction(id) {
  const uid = requireUid();
  const { ref } = await getOwnedDoc(id, uid);
  try {
    await deleteDoc(ref);
  } catch (error) {
    throw fromFirestoreError(error);
  }
}

// 기간 { from, to } 의 거래 목록이 바뀔 때마다 callback(목록)을 실행한다.
// 돌려받은 함수를 부르면 구독이 해제된다. (화면의 useEffect가 그대로 쓴다)
// 로그인하지 않았으면 바로 에러를 던진다. 구독 중 생기는 에러는 onError(에러)로 알린다.
export function subscribeTransactions({ from, to } = {}, callback, onError) {
  const uid = requireUid();
  return onSnapshot(
    rangeQuery(uid, { from, to }),
    (snapshot) => callback(snapshot.docs.map(toTransaction)),
    (error) => {
      const serviceError = fromFirestoreError(error);
      if (onError) onError(serviceError);
    },
  );
}
