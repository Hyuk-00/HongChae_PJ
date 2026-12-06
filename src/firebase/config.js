// Firebase 초기화 — 앱 전체에서 하나의 인스턴스만 만들어 공유한다 (Singleton)
import { initializeApp } from 'firebase/app';
import { browserSessionPersistence, getAuth, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const app = initializeApp(firebaseConfig);
// 로그인 — 세션 단위로 유지한다: 새로고침은 유지, 탭을 닫으면 로그아웃.
// 개발 중 모듈이 다시 불러와져 이미 초기화된 경우에는 기존 것을 쓴다.
function createAuth() {
  try {
    return initializeAuth(app, { persistence: browserSessionPersistence });
  } catch {
    return getAuth(app);
  }
}
export const auth = createAuth();
export const db = getFirestore(app); // 데이터 저장
