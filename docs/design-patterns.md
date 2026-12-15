# 디자인 패턴 정리

화면(A)과 서비스(B) 코드에 적용한 디자인 패턴입니다.
각 패턴마다 **어떤 문제를**, **어떻게 풀었고**, **무엇이 좋아졌는지** 정리했습니다.

## 한눈에 보기
| # | 패턴 | 분류 | 위치 | 담당 |
|---|---|---|---|---|
| 1 | Observer | 행위 | `hooks/useTransactions.js`, `services/transactionService.js` | A·B |
| 2 | Template Method | 행위 | `components/AsyncContent.jsx` | A |
| 3 | Command | 행위 | `components/ConfirmDialog.jsx` | A |
| 4 | Composite | 구조 | `constants/navigation.js`, `components/NavTree.jsx` | A |
| 5 | Decorator | 구조 | `utils/withErrorLog.js` | A |
| 6 | Facade | 구조 | `services/*.js` | B |
| 7 | Adapter | 구조 | `services/authService.js` (`toContractError`, `toUser`) | B |
| 8 | Singleton | 생성 | `firebase/config.js` (`auth` 인스턴스) | B |
| 9 | Factory | 생성 | `services/errors.js` (`createError`) | B |
| + | Provider (보조) | — | `contexts/AuthProvider.jsx`, `contexts/ToastProvider.jsx` | A |

> 6~9번은 B의 서비스 코드입니다. 파일·함수 이름은 B와 함께 확인했습니다.

---

## 1. Observer
- **문제**: 거래가 추가·수정·삭제될 때마다 거래 내역과 홈 화면이 따로 다시 불러와야 했다.
- **적용**: `subscribeTransactions`(주체)에 콜백(관찰자)을 등록하고, 바뀔 때마다 서비스가 콜백을 다시 부른다. 화면 쪽 구독 로직은 `useTransactions` 훅 하나로 모았다.
- **효과**: 거래를 추가하면 거래 내역과 홈 최근 거래가 **자동으로 함께** 갱신된다. 구독 해제도 훅이 책임진다.

## 2. Template Method
- **문제**: 화면마다 "불러오는 중 → 에러 → 빈 상태 → 내용"을 비슷한 if 문으로 반복했다.
- **적용**: 순서(틀)는 `AsyncContent`가 고정하고, 각 화면은 빈 상태에서 보일 것(`empty`)과 내용(`children`)만 채운다.
- **효과**: 상태 표시 순서가 모든 화면에서 같아지고, 화면 코드는 내용에만 집중한다. (`AsyncContent.test.jsx`로 순서 검증)

## 3. Command
- **문제**: 삭제 확인 방식이 화면마다 달라질 수 있었다. (거래는 두 번 누르기 등)
- **적용**: 실행할 일을 `{ title, message, confirmLabel, execute }` 명령 객체로 만들어 `ConfirmDialog`에 맡긴다. 확인 창은 무엇을 지우는지 모르고 `execute()`만 부른다.
- **효과**: 거래 삭제(`TransactionModal`)와 고정 지출 삭제(`RecurringPage`)가 같은 확인 창을 그대로 쓴다. 실패하면 확인 창이 에러를 보여준다.

## 4. Composite
- **문제**: 사이드바 메뉴가 늘어나면 묶음(그룹)이 필요한데, 메뉴와 묶음을 따로 그리면 코드가 복잡해진다.
- **적용**: 메뉴(leaf)와 묶음(group)을 같은 모양의 노드로 만들고, `NavNode`가 children이 있으면 자기 자신을 다시 그린다.
- **효과**: 메뉴 추가·이동은 `NAV_TREE` 데이터만 고치면 된다. 묶음 안에 묶음도 같은 방식으로 그려진다.

## 5. Decorator
- **문제**: 화면에는 계약서 message만 보여서, 어떤 호출이 어떤 값으로 실패했는지 개발자가 알기 어려웠다.
- **적용**: `withErrorLog(fn, name)`이 서비스 함수를 감싸 실패할 때만 콘솔에 기록하고, 결과와 에러는 그대로 전달한다.
- **효과**: 서비스 함수와 화면 코드를 바꾸지 않고 기록 기능만 덧붙였다. (`withErrorLog.test.js`로 검증)

## 6. Facade
- **문제**: 화면이 Firebase API를 직접 쓰면 화면과 데이터가 강하게 묶인다.
- **적용**: 화면은 `services/*.js`의 함수(`addTransaction`, `getSummary` 등)만 부른다. (계약서 규칙)
- **효과**: 서비스가 mock에서 Firestore로 바뀌어도 화면 코드는 그대로였다.

## 7. Adapter
- **문제**: Firebase의 에러·사용자 객체 모양이 계약서와 다르다.
- **적용**: `toContractError`가 Firebase 에러 코드(`auth/invalid-credential` 등)를 계약서 에러(`AUTH_FAILED`)로, `toUser`가 Firebase 사용자를 `{ uid, email }`로 바꾼다.
- **효과**: 화면은 계약서 모양만 알면 된다.

## 8. Singleton
- **적용**: Firebase 앱과 `auth` 인스턴스를 `firebase/config.js`에서 한 번만 만들고 앱 전체가 공유한다.
- **효과**: 로그인 상태가 하나로 유지된다.

## 9. Factory
- **적용**: `createError(code)`가 코드만 받아 `{ code, message }` 에러 객체를 만든다.
- **효과**: 에러 메시지가 계약서 한 곳에서 관리되고, 화면에 보이는 문구가 항상 같다.

## (보조) Provider
- 로그인 상태(`AuthProvider`)와 알림(`ToastProvider`)을 앱 전체에 나눠 준다. `onAuthChange` 구독은 앱 전체에서 한 번만 한다.
