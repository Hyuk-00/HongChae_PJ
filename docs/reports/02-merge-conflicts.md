# 리포트 2. 브랜치 충돌 해결 — main이 먼저 앞서 나갔을 때

- 작성: A (화면 담당)
- 관련: PR #28 (디자인 패턴 리팩터링), PR #31 (통계 화면, B), PR #30 (화면 테스트)

## 배경
두 사람이 동시에 작업하면서 PR 두 개가 main과 충돌했습니다.

| PR | 브랜치 | 충돌 파일 | 원인 |
|---|---|---|---|
| #28 | `refactor/26-design-patterns` | `src/App.jsx` | B의 통계 PR #31이 먼저 main에 들어감 |
| #30 | `test/29-ui-tests` | `package-lock.json` (7곳) | main은 `recharts`, 내 브랜치는 테스트 라이브러리를 추가 |

## 충돌 1. App.jsx import 줄 (PR #28)
- **상황**: #28은 예전 main을 기준으로 만든 브랜치였습니다. 그사이 B의 통계 화면(#31)이 main에 merge되면서 `App.jsx` 맨 위 import 줄이 양쪽에서 바뀌었습니다.
  - 내 쪽: `PlaceholderPage`, `AuthProvider`, `useAuth`
  - main 쪽: `StatsPage`, `authService`의 `signIn`, `signUp` 등
- **해결 기준**: 양쪽에서 **지금 실제로 쓰는 것만** 남겼습니다.
  - `StatsPage`: 남김 (통계 화면이 main에 들어옴)
  - `PlaceholderPage`: 지움 (통계 자리를 채우던 임시 화면이라 쓰는 곳이 없어짐. 남기면 ESLint가 실패)
  - `authService` import: 지움 (로그인 처리를 `AuthProvider`/`useAuth`로 옮김)

### 해결하면서 겪은 문제
| 증상 | 원인 | 해결 |
|---|---|---|
| `fatal: You have not concluded your merge (MERGE_HEAD exists)` | 다른 브랜치(`test/29-ui-tests`)에서 merge를 하다 멈춘 상태였음 | `git merge --abort`로 취소하고 올바른 브랜치로 이동 |
| 빌드 실패: App.jsx가 불러오는 모듈을 찾지 못함 | main을 받기 **전에** App.jsx만 먼저 고쳐서 `StatsPage.jsx`가 없었음 | `git restore src/App.jsx` → `git fetch origin` → `git merge origin/main` 후 다시 정리 |
| 빌드 실패: `failed to resolve import "recharts"` | main에서 들어온 라이브러리가 내 컴퓨터에 설치되지 않음 | `npm install` |
| 커밋 불가: `Unmerged paths: both modified: src/App.jsx` | 충돌을 고친 뒤 `git add`를 하지 않음 | `git add src/App.jsx` → `git commit --no-edit` |

## 충돌 2. package-lock.json (PR #30)
- **상황**: lock 파일은 사람이 직접 고치는 파일이 아닌데, 웹 충돌 화면에 7곳이 떴습니다.
- **해결**: 손으로 고르지 않고 **main 쪽 lock 파일을 기준으로 다시 생성**했습니다.
  ```bash
  git merge origin/main
  git checkout --theirs package-lock.json   # main 쪽 버전 사용
  npm install                               # 내 package.json 기준으로 다시 생성
  git add package.json package-lock.json
  git commit --no-edit
  ```
- 결과: `recharts`와 테스트 라이브러리가 둘 다 들어간 lock 파일이 만들어졌고, CI(lint · test · build)를 통과했습니다.

## 배운 점
- **브랜치는 항상 최신 main에서 만든다.** (`git checkout main` → `git pull origin main` → `git checkout -b ...`)
- merge 전에는 **`git fetch`로 최신 상태를 먼저 받는다.** 받기 전에 고치면 없는 파일을 참조하게 된다.
- 명령을 치기 전에 **프롬프트의 브랜치 이름과 `|MERGING` 표시를 확인한다.**
- 충돌은 "둘 중 하나 고르기"가 아니라 **지금 코드가 실제로 쓰는 것**을 기준으로 푼다.
- `package-lock.json` 충돌은 손으로 풀지 않고 **한쪽을 받은 뒤 `npm install`로 다시 만든다.**
- merge로 라이브러리가 추가됐으면 **`npm install`** 을 한 번 해야 한다.
- 배포(`deploy.sh`)는 지금 열린 브랜치를 빌드하므로 **반드시 main에서** 한다.
