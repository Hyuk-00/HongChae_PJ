# 리포트 1. GitHub Actions 도입 후 발견한 문제와 해결

- 작성: A (화면 담당)
- 관련: `.github/workflows/ci.yml`

## 배경
처음에는 각자 컴퓨터에서 `npm run dev`로 화면만 확인하고 PR을 합쳤습니다.
PR마다 자동으로 검사하도록 GitHub Actions를 붙였습니다.

```yaml
steps:
  - uses: actions/checkout@v4
  - uses: actions/setup-node@v4
    with:
      node-version: 24
      cache: npm
  - run: npm ci
  - run: npm run lint
  - run: npm test
  - run: npm run build
```

CI를 붙이자마자, 내 컴퓨터에서는 몰랐던 문제가 차례로 드러났습니다.

## 문제 1. workflow 파일 자체가 실행되지 않음
- **증상**: Actions 화면에 `Invalid workflow file - You have an error in your yaml syntax on line 17`
- **원인**: 16번째 줄 `node-version:24`에서 콜론 뒤 띄어쓰기가 빠져, YAML이 한 덩어리 글자로 읽었습니다. 에러는 다음 줄(17번째)로 표시돼서 찾기 어려웠습니다.
- **해결**: `node-version: 24`로 고침
- **커밋**: `fix(ci): node-version 콜론 뒤 띄어쓰기 누락 수정`

## 문제 2. ESLint 규칙 위반 (react-hooks/set-state-in-effect)
- **증상**: `npm run lint` 단계 실패 — `Calling setState synchronously within an effect can trigger cascading renders`
- **위치**: 거래 내역(`TransactionsPage.jsx`), 홈 최근 거래(`RecentTransactions.jsx`)
- **원인**: 거래 구독이 실패했을 때 `useEffect` 안의 `catch`에서 `setResult`를 바로 불렀습니다. 화면이 연달아 다시 그려질 수 있어 최신 React 규칙이 막습니다.
- **해결**: `catch` 안에서는 `Promise.resolve().then(...)`으로 한 박자 늦게 상태를 바꾸고, 화면이 사라지면 취소되도록 정리 함수를 돌려줬습니다. 이후 `useTransactions` 훅으로 옮겨 한 곳에서 관리합니다.
- **커밋**: `fix: effect 안에서 setState를 바로 부르지 않도록 수정 (ESLint)`, `fix: 최근 거래 구독 실패 처리에서 effect 안 setState 제거 (ESLint)`

## 문제 3. 빌드 실패 — 없는 export를 불러옴 (getBudgetStatus)
- **증상**: `npm run build` 단계 실패 — `"getBudgetStatus" is not exported by "src/services/summaryService.js"`
- **원인**: 홈 화면이 `getBudgetStatus`를 `summaryService.js`에서 불러왔지만, 실제 함수는 계약서대로 `budgetService.js`에 있었습니다. 홈 PR은 **CI가 main에 들어가기 전에** 합쳐져서 검사를 거치지 않았습니다.
- **해결**: import를 `../services/budgetService`로 고침
- **커밋**: `fix: getBudgetStatus를 budgetService에서 가져오도록 수정`

## 문제 4. 빌드 실패 — 아직 없는 함수를 먼저 사용 (deleteBudget)
- **증상**: `"deleteBudget" is not exported by "src/services/budgetService.js"`
- **원인**: 예산 삭제 버튼이 B의 `deleteBudget`을 부르는데, 계약서 합의와 서비스 함수 구현이 아직이었습니다.
- **해결**: 해당 커밋을 `git revert`로 되돌려 PR을 통과시키고, B의 함수가 준비되면 다시 적용하기로 했습니다.

## 결과
| 단계 | 잡은 문제 |
|---|---|
| workflow 문법 | 1건 (YAML) |
| lint | 2곳 (React hooks 규칙) |
| build | 2건 (잘못된 import, 없는 함수) |

모두 **main에 들어가기 전에** PR 단계에서 발견했습니다.
지금은 main에 들어가는 모든 코드가 lint · test · build를 통과합니다.

## 배운 점
- 에러 줄 번호가 실제 원인보다 **한 줄 뒤**를 가리킬 수 있다. (YAML)
- 내 컴퓨터에서 화면이 뜨는 것과 **빌드·규칙 검사를 통과하는 것은 다르다.**
- CI는 **가장 먼저** 붙여야 한다. CI 전에 합친 코드는 검사를 거치지 않는다.
- 계약서에 없는 함수는 **계약서 → 서비스 함수 → 화면** 순서로 진행해야 한다.
