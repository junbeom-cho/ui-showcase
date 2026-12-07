# Tailwind CSS

- 계층: 프레임워크. `core.md`, `frontend.md`를 전제로 한다.
- 적용: Tailwind CSS 클래스를 쓰거나 고칠 때 읽는다.

## 선택
- 클래스 순서는 Tailwind 공식 Prettier 플러그인(`prettier-plugin-tailwindcss`)이 맞춘다. https://tailwindcss.com/docs/editor-setup
- 흰 배경의 회색 글자는 `gray-500`부터 쓴다. WCAG 4.5:1을 넘는 가장 밝은 회색이다.
- 포커스 표시는 `focus-visible:outline-*`으로 그린다. `ring-*`은 그림자라 강제 색상(고대비) 모드에서 사라진다.

## 금지
- 클래스 이름을 이어 붙여 만들지 않는다. 완성된 이름을 쓴다. https://tailwindcss.com/docs/detecting-classes-in-source-files

## 도구가 검사하는 것
- 클래스 순서: `prettier --check`

기준 버전: Tailwind CSS 4.3 문서 (2026-12-07 확인)
