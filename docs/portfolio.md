# 포트폴리오 요약 — 웹 가계부 (팀 프로젝트)

## 프로젝트
- **기간**: 2026.11 ~ 2026.12 (약 4주)
- **인원**: 2명 — A(화면), B(데이터·규칙)
- **배포**: http://s.jedutools.io:52217
- **저장소**: https://github.com/Hyuk-00/HongChae_PJ

## 내 역할 (A, 화면)
- React 화면 전체: 로그인/회원가입, 사이드바 레이아웃, 홈, 거래 내역, 예산, 404
- 서비스 계약서(`docs/contract.md`) 기반으로 화면과 데이터를 분리 — 화면은 서비스 함수만 사용
- GitHub Actions CI 구성 (PR마다 lint · test · build)
- JCloud 배포 (nginx, 배포 스크립트 `deploy.sh`)
- 디자인 패턴 적용: Observer, Template Method, Command, Composite, Decorator
- 화면 테스트 (Vitest, React Testing Library)

## 주요 기능
- 거래 추가·수정·삭제, 월별 목록, 날짜별 합계, 수입/지출 탭·카테고리 필터·메모 검색
- 카테고리별 예산과 사용률 (80% 주의, 초과 표시)
- 홈 요약: 이번 달 합계, 지난달 대비 지출, 최근 거래, 예산 사용률
- 이메일 기억하기, 비밀번호 보기, 저장·삭제 알림, 키보드 포커스 표시

## 기술
React (Vite) · React Router · Firebase Authentication / Firestore · Vitest · React Testing Library · ESLint · GitHub Actions · JCloud (Ubuntu, nginx)

## 문제 해결
1. **CI가 잡은 문제** — YAML 문법, React hooks 규칙 위반, 잘못된 import, 아직 없는 함수 사용을 PR 단계에서 발견·수정 → `docs/reports/01-github-actions.md`
2. **브랜치 충돌** — 동시 작업으로 생긴 App.jsx import 충돌과 package-lock.json 충돌을 "지금 실제로 쓰는 것" 기준으로 정리하고, lock 파일은 `npm install`로 다시 생성 → `docs/reports/02-merge-conflicts.md`

## 협업 방식
- Issue → Branch → PR → 리뷰 → merge (커밋 기록 유지를 위해 merge commit 사용)
- 계약서 변경은 PR로 합의 (예: 회원가입 에러 코드 추가)

## 배운 점
- 화면과 데이터를 계약으로 나누면 서로 기다리지 않고 동시에 개발할 수 있다.
- CI는 프로젝트 초기에 붙여야 한다.
- 브랜치는 항상 최신 main에서 만들고, merge 전에 fetch로 최신 상태를 받는다.
