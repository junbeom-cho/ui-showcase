# TypeScript

- 계층: 언어. `core.md`를 전제로 한다. JavaScript 코드에도 적용한다.
- 적용: `.ts`, `.tsx`, `.js`, `.mjs` 코드를 만들거나 고칠 때 읽는다.

## 선택
- 식별자 표기는 Google TypeScript Style Guide의 'Rules by identifier type'을 따른다. TypeScript에는 공식 스타일 가이드가 없다. https://google.github.io/styleguide/tsguide.html
- 파일·폴더 이름은 컴포넌트 파일을 포함해 kebab-case로 짓는다(예: `order-detail-page.tsx`).
- 외부 응답과 입력은 zod로 확인해 타입을 얻는다.
- Node.js 서버의 설정 값은 시작할 때 zod로 한 번 읽고, `process.env`를 다른 곳에서 읽지 않는다.
- 형식은 Prettier 기본값을 쓰고, 설정 파일에는 `plugins`만 둔다.
- 린트는 oxlint, 타입 검사는 TypeScript 7의 `tsc --noEmit`(또는 프로젝트의 `tsc -b`)로 한다.
- 테스트는 Vitest로 대상 파일 옆 `<이름>.test.ts(x)`에 두고, `describe`에 대상을, `it`에 한국어 문장을 쓴다.
- 타입은 타입 가드, `instanceof`, zod로 좁힌다.
- `as` 단언은 `src/test/`의 테스트 대역·준비 코드에서만 허용한다. 브라우저·DOM 인터페이스의 일부만 구현할 때 쓰고 이유를 주석으로 적는다.

## 금지
- 서버 코드에서 이벤트 루프를 막는 동기 호출을 쓰지 않는다. 오래 걸리면 작업 큐나 `worker_threads`로 보낸다.
- Prettier 설정에 `singleQuote` 같은 스타일 옵션을 넣지 않는다.

## 도구가 검사하는 것
- `tsc`: `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `noFallthroughCasesInSwitch`, `erasableSyntaxOnly`(`enum` 금지 포함), `verbatimModuleSyntax`(타입만 가져올 때 `import type`). `configs/tsconfig.json`
- oxlint(`--deny-warnings`, 경고도 실패): typescript-eslint `recommended-type-checked`의 규칙 전부(`no-explicit-any`, `only-throw-error`, `no-floating-promises`, `no-unsafe-*` 등), `no-non-null-assertion`, `consistent-type-assertions`(`as` 단언 금지, `as const`는 허용, `src/test/` 제외), `switch-exhaustiveness-check`, `import/no-default-export`(설정 파일 제외), `eqeqeq`, `prefer-const`, `no-var`, `no-console`. `configs/.oxlintrc.json`
- Vitest: 라인 커버리지가 80%보다 낮으면 `vitest run --coverage`가 실패한다. 생성 코드만 뺀다. `configs/vitest.config.mjs`

기준 버전: TypeScript 7.0, oxlint 1.96.0, Vitest 5.1, Google TypeScript Style Guide (2026-12-07 확인)
