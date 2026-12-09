![CI](https://github.com/Hyuk-00/HongChae_PJ/actions/workflows/ci.yml/badge.svg)

# 💰 가계부

수입과 지출을 기록하고, 카테고리별 예산과 사용률을 한눈에 확인하는 웹 가계부입니다.

## 주요 기능
- **회원가입 / 로그인**: 이메일·비밀번호 (Firebase Authentication), 이메일 기억하기, 비밀번호 보기
- **홈**: 이번 달 수입·지출·잔액, 지난달 대비 지출 증감, 최근 거래 5건, 예산 사용률 요약
- **거래 내역**: 월별 목록, 날짜별 묶음과 그날 합계, 추가·수정·삭제, 수입/지출 탭, 카테고리 필터, 메모 검색
- **예산**: 카테고리별 한 달 예산 설정, 사용률 막대 (80% 이상 "주의", 초과 "초과")
- **통계**: 카테고리별·일별 지출 차트
- 불러오는 중 / 빈 상태 / 실패 안내, 모바일 화면 대응, 404 페이지

## 기술 스택
| 구분 | 사용 기술 |
|---|---|
| 화면 | React (Vite), React Router |
| 인증·데이터 | Firebase Authentication, Cloud Firestore, Security Rules |
| 테스트 | Vitest, React Testing Library |
| 품질 검사 | ESLint, GitHub Actions (PR마다 lint · test · build) |
| 배포 | JCloud (Ubuntu + nginx) |

## 구조
화면(A)과 데이터·규칙(B)을 계약서(`docs/contract.md`)로 나눴습니다.
화면은 `src/services/`의 함수만 부르고, Firebase를 직접 부르지 않습니다.

```
src/
├─ pages/        화면 (홈, 거래 내역, 예산, 통계, 로그인, 404)
├─ components/   화면 조각 (거래 창, 예산 창, 확인 창, 공통 상태 표시 등)
├─ layouts/      사이드바가 있는 기본 틀
├─ hooks/        화면에서 쓰는 훅 (useTransactions, useAuth, usePageTitle 등)
├─ contexts/     로그인 상태·알림을 앱 전체에 나눠 주는 Provider
├─ services/     Firebase와 통신하는 서비스 함수 (계약서 2장)
├─ constants/    카테고리 목록, 메뉴 트리
└─ utils/        표시용 도우미 (금액·날짜 형식, 거래 걸러 보기, 에러 로그)
```

## 시작하기
### 1. 설치
```bash
git clone https://github.com/Hyuk-00/HongChae_PJ.git
cd HongChae_PJ
npm install
```

### 2. 환경변수
프로젝트 맨 위에 `.env`를 만들고 Firebase 설정값을 넣습니다. 필요한 항목은 `.env.example`에 있습니다.
```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```
> `.env`는 `.gitignore`에 들어 있어 GitHub에 올라가지 않습니다.

### 3. 실행
```bash
npm run dev      # http://localhost:5173
```

### 4. 검사
```bash
npm run lint     # 코드 규칙 검사
npm test         # 테스트
npm run build    # 배포용 빌드 (dist/)
```
