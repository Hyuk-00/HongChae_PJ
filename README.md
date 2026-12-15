![CI](https://github.com/Hyuk-00/HongChae_PJ/actions/workflows/ci.yml/badge.svg)

# 💰 가계부

수입과 지출을 기록하고, 카테고리별 예산과 사용률을 한눈에 확인하는 웹 가계부입니다.

## 주요 기능
- **회원가입 / 로그인**: 이메일·비밀번호 (Firebase Authentication), 이메일 기억하기, 비밀번호 보기, 비밀번호 재설정(이메일로 재설정 링크 발송)
- **홈**: 이번 달 수입·지출·잔액, 지난달 대비 지출 증감, 예산 경고 배너(80% 이상 "주의"·초과), 최근 거래 5건, 예산 사용률(지출 카테고리 5개를 항상 표시, 아직 안 정한 곳은 "미설정"), 남은 일수 기준 하루 사용 가능 금액(예산 합계와 카테고리별), 앞으로 7일 안에 나갈 고정 지출
- **거래 내역**: 월별 목록, 날짜별 묶음과 그날 합계, 추가·수정·삭제, 수입/지출 탭, 카테고리 필터, 메모 검색
- **예산**: 카테고리별 한 달 예산 설정·삭제, 지난달 예산 가져오기, 사용률 막대 (80% 이상 "주의", 초과 "초과")
- **고정 지출**: 월세·구독료처럼 매달 같은 날 나가는(또는 들어오는) 거래를 한 번 등록하면, 날짜가 되었을 때 앱을 열 때 거래 내역에 자동으로 입력. 추가·수정·삭제 가능
- **통계**: 이번 달·지난달·올해 보기, 카테고리별 지출 도넛 차트, 일별·월별 수입·지출 막대 차트, 수입·지출 달력, 지난달 같은 일수와 지출을 비교하는 말풍선
- 불러오는 중 / 빈 상태 / 실패 안내, 모바일 화면 대응, 404 페이지

## 기술 스택
| 구분 | 사용 기술 |
|---|---|
| 화면 | React (Vite), React Router, Recharts (차트) |
| 인증·데이터 | Firebase Authentication, Cloud Firestore, Security Rules |
| 테스트 | Vitest, React Testing Library |
| 품질 검사 | ESLint, GitHub Actions (PR마다 lint · test · build) |
| 배포 | JCloud (Ubuntu + nginx) |

## 구조
화면(A)과 데이터·규칙(B)을 계약서(`docs/contract.md`)로 나눴습니다.
화면은 `src/services/`의 함수만 부르고, Firebase를 직접 부르지 않습니다.

```
src/
├─ pages/        화면 (홈, 거래 내역, 예산, 고정 지출, 통계, 로그인, 404)
├─ components/   화면 조각 (거래 창, 예산 창, 확인 창, 공통 상태 표시 등)
├─ layouts/      사이드바가 있는 기본 틀
├─ hooks/        화면에서 쓰는 훅 (useTransactions, useAuth, usePageTitle 등)
├─ contexts/     로그인 상태·알림을 앱 전체에 나눠 주는 Provider
├─ services/     Firebase와 통신하는 서비스 함수 (계약서 2장)
├─ constants/    카테고리 목록, 메뉴 트리
└─ utils/        표시·계산 도우미 (금액·날짜 형식, 거래 걸러 보기, 예산·통계·고정 지출 계산, 에러 로그)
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

> 고정 지출 기능을 쓰려면 `firestore.rules`의 내용을 Firebase 콘솔(Firestore Database → 규칙)에 붙여넣고 **게시**해야 합니다. (`recurrings` 컬렉션 규칙 포함)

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
보안 규칙이 다른 사람의 데이터를 막는지 직접 확인하려면 (Git Bash, 테스트 계정 2개 필요):
```bash
TEST1_EMAIL=계정1 TEST1_PASSWORD=비번1 TEST2_EMAIL=계정2 TEST2_PASSWORD=비번2 \
node --env-file=.env scripts/check-rules.mjs
```

## 배포
- **배포 주소**: http://s.jedutools.io:52217
- 서버: JCloud Ubuntu 인스턴스, nginx가 8080번 포트에서 `dist/`를 보여줍니다.
  학교 포트 포워딩 규칙상 80번은 막혀 있어, 8080번(외부 52217)을 사용합니다.
- 배포 방법 (Git Bash, `.env`가 있는 상태에서):
  ```bash
  git checkout main
  git pull origin main
  bash deploy.sh
  ```
  `deploy.sh`는 빌드 → 서버로 복사 → nginx 폴더에 넣기를 한 번에 합니다.

## 테스트 계정
| 이메일 | 비밀번호 |
|---|---|
| abc@abc.com | 123123 |
| 1234@example.com| 123456|

새 계정으로 회원가입해서 확인해도 됩니다. (비밀번호 6자 이상)
위 계정은 연습용 이메일이라 비밀번호 재설정 메일은 받을 수 없습니다. 재설정은 실제로 받을 수 있는 이메일로 가입해서 확인하세요.

## 기능 확인 순서
1. **회원가입** → 바로 홈 화면으로 이동, "환영해요" 알림
2. **로그아웃 → 로그인** (이메일 기억하기 체크 후 다시 접속하면 이메일이 채워져 있음)
3. **거래 내역** → [+] → 지출 `식비 30,000원` 추가 → 목록·합계 카드에 반영
4. 수입 하나 추가 → [전체/지출/수입] 탭, 카테고리 필터, 메모 검색 확인
5. 거래를 눌러 수정, [삭제] → 확인 창에서 삭제
6. **예산** → 식비 카드 → `100,000원` 저장 → `30%` 표시, 지출을 늘려 80% 이상·초과 확인, [지난달 예산 가져오기]로 지난달 예산 복사
7. **홈** → 합계·지난달 대비·최근 거래 확인, 예산 사용률 카드에서 카테고리 5개와 하루 사용 가능 금액, 80% 이상이거나 초과한 카테고리가 있으면 맨 위 경고 배너 확인
8. **고정 지출** → 월세·구독료 등록 → 홈의 "다가오는 고정 지출"에 표시, 날짜가 지나면 거래 내역에 자동 입력
9. **통계** → 카테고리별·일별 차트, 기간 선택 아래 "지난달 같은 일수와 비교" 말풍선 확인
10. **비밀번호 재설정** → 로그아웃 → 로그인 화면의 "비밀번호를 잊으셨나요?" → 이메일 입력 → 받은 링크로 새 비밀번호 설정 (실제로 받을 수 있는 이메일 필요)
11. 없는 주소(`/abc`) → 404 화면
12. 금액 0원으로 저장 → 계약서 에러 메시지 표시 확인

## 문서
- 서비스 계약서: `docs/contract.md`
- 디자인 패턴 정리: `docs/design-patterns.md`
- 문제 해결 리포트: `docs/reports/`
