# Frontend

- 계층: 분야. `core.md`를 전제로 한다.
- 적용: 브라우저에서 도는 화면 코드를 만들거나 고칠 때 읽는다.

## 선택
- 지원 브라우저는 web.dev의 Baseline Widely Available로 정한다. https://web.dev/baseline
- API는 같은 출처의 `/v1`로 부르고, 시간 제한과 오류 처리는 공통 클라이언트 한 곳에서 한다.
- 일시는 UTC로 주고받고, 화면에는 한국 시간으로 보여 준다.
- 웹 접근성은 WCAG 2.2 AA를 따른다. https://www.w3.org/TR/WCAG22/
- 단위 테스트는 jsdom에서 돌리고, API 응답은 MSW로 준다.
- E2E 테스트를 둘 때는 Playwright를 쓰고, 접근성은 axe로 검사한다.

## 금지
- 브라우저 코드에서 토큰을 저장하거나 다루지 않는다. 로그인 상태는 `HttpOnly` 세션 쿠키로 유지한다.
- 사용자 입력을 HTML로 넣지 않고(`innerHTML`, `dangerouslySetInnerHTML`), 인라인 스크립트 없이 CSP를 지킨다.

## 도구가 검사하는 것
- JSX 접근성: oxlint `jsx-a11y`(`configs/.oxlintrc.json`)
- 화면 접근성: axe(E2E 테스트가 있을 때)

기준 버전: WCAG 2.2(W3C 권고 2024-12-12), web.dev Baseline (2026-12-07 확인)
