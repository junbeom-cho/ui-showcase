# React

- 계층: 프레임워크. `core.md`, `frontend.md`, `typescript.md`를 전제로 한다.
- 적용: React 컴포넌트와 훅을 만들거나 고칠 때 읽는다.

## 선택
- Rules of React를 따른다. 컴포넌트 이름은 대문자로, Hook 이름은 `use`로 시작한다. https://react.dev/reference/rules
- 컴포넌트는 함수로 만든다. react.dev는 새 코드에 클래스 컴포넌트를 권하지 않는다.
- 폴더는 업무(기능) 단위로 나눈다.
- 서버 데이터는 TanStack Query로 다룬다. 쿼리 키는 업무마다 키 함수로 만들고, 바꾼 뒤에는 관련 쿼리를 무효화한다.
- 주소가 바뀌는 화면 전환에서는 `<title>`을 바꾸고 새 화면의 `<h1>`으로 포커스를 옮긴다.
- 테스트는 `@testing-library/react`로 화면을 그린다.

## 금지
- 서버 데이터를 `useState`와 `useEffect`로 불러오지 않는다. TanStack Query를 쓴다.
- 순서가 바뀔 수 있는 목록의 `key`에 배열 index를 쓰지 않는다. https://react.dev/learn/rendering-lists

## 도구가 검사하는 것
- Hooks 규칙: oxlint `react`의 `rules-of-hooks`, `exhaustive-deps`(오류), React Compiler 검사(`purity`, `refs`, `set-state-in-effect` 등). `configs/.oxlintrc.json`
- JSX 접근성: oxlint `jsx-a11y`의 `recommended` 규칙. `configs/.oxlintrc.json`
- 진입점은 `<StrictMode>`로 감싼다(react.dev 권장).

기준 버전: React 19, react.dev (2026-12-07 확인)
