/* global process */
/**
 * 보안 규칙 검증 스크립트 (화면을 거치지 않고 Firestore에 직접 요청)
 *
 * 실행 (Git Bash, 프로젝트 맨 위에서):
 *   TEST1_EMAIL=계정1 TEST1_PASSWORD=비번1 TEST2_EMAIL=계정2 TEST2_PASSWORD=비번2 \
 *   node --env-file=.env scripts/check-rules.mjs
 *
 * - 계정 1로 거래 1건을 만들고, 검사가 끝나면 지운다. (거절되는 요청은 아무것도 저장되지 않음)
 * - 비밀번호는 코드에 적지 않고 실행할 때만 넘긴다.
 */
import { initializeApp } from 'firebase/app'
import { getAuth, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import {
  getFirestore, collection, doc, addDoc, getDoc, getDocs, updateDoc, deleteDoc, query, where,
} from 'firebase/firestore'

const env = process.env
for (const key of ['TEST1_EMAIL', 'TEST1_PASSWORD', 'TEST2_EMAIL', 'TEST2_PASSWORD', 'VITE_FIREBASE_API_KEY']) {
  if (!env[key]) {
    console.error(`환경변수 ${key}가 없습니다. 실행 방법은 파일 맨 위 주석을 보세요.`)
    process.exit(1)
  }
}

const app = initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
})
const auth = getAuth(app)
const db = getFirestore(app)

const results = []

// 요청 하나를 실행하고, 기대(허용/거절)와 실제가 같은지 기록한다.
async function check(no, who, what, expectAllow, run) {
  let allowed
  let note = ''
  try {
    await run()
    allowed = true
  } catch (err) {
    allowed = false
    note = err.code ?? err.message
  }
  const pass = allowed === expectAllow
  results.push({
    '#': no,
    누가: who,
    요청: what,
    기대: expectAllow ? '허용' : '거절',
    결과: allowed ? '허용' : '거절',
    판정: pass ? 'OK' : '❗다름',
    에러코드: note,
  })
}

async function login(n) {
  await signOut(auth)
  const cred = await signInWithEmailAndPassword(auth, env[`TEST${n}_EMAIL`], env[`TEST${n}_PASSWORD`])
  return cred.user.uid
}

const tx = (ownerId, extra = {}) => ({
  ownerId, type: 'expense', amount: 30000, category: 'food', date: '2026-12-15', memo: '규칙 검증용', ...extra,
})

// ---- 준비: 두 계정 uid 확인, 계정 1의 거래 1건 만들기 ----
const uid2 = await login(2)
const uid1 = await login(1)
let txId = null

await check(1, '계정 1', '내 거래 만들기 (30,000원)', true, async () => {
  txId = (await addDoc(collection(db, 'transactions'), tx(uid1))).id
})
if (!txId) {
  console.error('계정 1의 거래를 만들지 못해 검사를 멈춥니다. 계정·.env를 확인하세요.')
  process.exit(1)
}
const target = doc(db, 'transactions', txId)

await check(2, '계정 1', '내 거래 읽기', true, () => getDoc(target))
await check(3, '계정 1', '내 거래 수정 (금액 35,000원)', true, () => updateDoc(target, { amount: 35000 }))
await check(4, '계정 1', '내 거래의 주인을 계정 2로 바꾸기', false, () => updateDoc(target, { ownerId: uid2 }))
await check(5, '계정 1', '금액 0원으로 만들기', false, () => addDoc(collection(db, 'transactions'), tx(uid1, { amount: 0 })))
await check(6, '계정 1', '금액 10,000,001원으로 만들기', false, () => addDoc(collection(db, 'transactions'), tx(uid1, { amount: 10000001 })))
await check(7, '계정 1', '금액 "3000"(문자)으로 만들기', false, () => addDoc(collection(db, 'transactions'), tx(uid1, { amount: '3000' })))
await check(8, '계정 1', "type 'gift'로 만들기", false, () => addDoc(collection(db, 'transactions'), tx(uid1, { type: 'gift' })))
await check(9, '계정 1', '예산 limit 0으로 만들기', false, () =>
  addDoc(collection(db, 'budgets'), { ownerId: uid1, month: '2026-12', category: 'food', limit: 0 }))
await check(10, '계정 1', '고정 지출 day 32로 만들기', false, () =>
  addDoc(collection(db, 'recurrings'), { ownerId: uid1, type: 'expense', amount: 50000, category: 'etc', day: 32, nextMonth: '2027-01' }))

// ---- 다른 계정 ----
await login(2)
await check(11, '계정 2', '계정 1의 거래 읽기', false, () => getDoc(target))
await check(12, '계정 2', '계정 1의 거래 목록 조회 (ownerId == 계정 1)', false, () =>
  getDocs(query(collection(db, 'transactions'), where('ownerId', '==', uid1))))
await check(13, '계정 2', '계정 1의 거래 수정', false, () => updateDoc(target, { amount: 1 }))
await check(14, '계정 2', '계정 1의 거래 삭제', false, () => deleteDoc(target))
await check(15, '계정 2', 'ownerId를 계정 1로 넣어 만들기', false, () => addDoc(collection(db, 'transactions'), tx(uid1)))
await check(16, '계정 2', '계정 1의 예산 목록 조회', false, () =>
  getDocs(query(collection(db, 'budgets'), where('ownerId', '==', uid1))))

// ---- 비로그인 ----
await signOut(auth)
await check(17, '비로그인', '계정 1의 거래 읽기', false, () => getDoc(target))
await check(18, '비로그인', '거래 만들기', false, () => addDoc(collection(db, 'transactions'), tx(uid1)))

// ---- 정리: 계정 1이 자기 거래 삭제 ----
await login(1)
await check(19, '계정 1', '내 거래 삭제 (정리)', true, () => deleteDoc(target))
await signOut(auth)

console.table(results)
const failed = results.filter((r) => r.판정 !== 'OK').length
console.log(failed === 0 ? `\n전체 ${results.length}건 모두 기대대로 동작합니다.` : `\n기대와 다른 결과 ${failed}건이 있습니다.`)
process.exit(failed === 0 ? 0 : 1)
