# AGENTS.md

이 저장소에서 일하는 에이전트를 위한 안내다. 프로젝트 소개, 디렉토리 구조, 개발 스택은 [README.md](README.md)를 본다.

## 명령
- Node.js는 mise로 관리한다(`mise.toml`, D-007). 셸에 Node가 없으면 `mise exec -- <명령>`으로 실행한다.
- 설치: `npm install`
- 개발 서버: `npm run dev`
- 테스트: `npm test`
- 커버리지: `npm run test:coverage`
- 린트: `npm run lint`
- 형식: `npm run format`
- 비밀정보 검사(커밋 전): `gitleaks git --pre-commit --staged --redact --verbose`
- 빌드: `npm run build`

## 코드 규칙
- 코드를 쓰거나 고치기 전에 `docs/standards/README.md`를 읽고 따른다.
- 응답, 문서, 커밋 메시지는 한국어로 쓴다. 코드와 식별자는 영어로 쓴다.
- 컴포넌트 예시는 shadcn/ui 컴포넌트로 만들고, shadcn/ui에 없는 개념만 Tailwind로 직접 만든다(D-005).
- `src/components/ui/`는 shadcn CLI가 만들고 다시 받으면 덮어쓰는 코드라, `tailwind.md`의 포커스 표시 규칙, oxlint 검사, 커버리지 측정에서 뺀다(`.oxlintrc.json`의 `ignorePatterns`, `vite.config.ts`의 `coverage.exclude`).

## 새 파일 위치
- UI 컴포넌트 항목: `src/showcase/entries/<id>.tsx`(예시가 많으면 `entries/<id>/` 폴더)에 만들고 `src/showcase/registry.ts`에 등록한다.
- 디자인 스타일: `src/design-styles/registry.ts`에 등록하고 CSS는 `src/design-styles/styles/<id>.css`에 둔다.
- 애니메이션: `src/animations/styles/`에 만들고 `src/animations/registry.ts`의 `ANIMATION_ORDER`에 넣는다.
- shadcn/ui 컴포넌트는 `src/components/ui/`에 둔다(`components.json`).
- 내려받은 이미지는 `public/` 아래에 두고 같은 폴더 `LICENSE.md`에 출처와 라이선스를 적는다(D-013, D-014).

## 문서 관리
- 사용자가 내리는 결정(기술 스택, 구조, 디자인 방향, 규칙 등)은 모두 `docs/DECISION.md`에 기록한다.
- 작업을 시작하기 전에 `docs/DECISION.md`에서 관련 결정을 확인한다. 기존 결정과 충돌하는 요청이 오면 작업 전에 해당 결정 번호를 알려주고 변경할지 확인한다.
- 설계·기술 결정을 내리거나 바꾸면 `docs/DECISION.md` 맨 위(첫머리 아래)에 `## D-NNN. 제목 (YYYY-MM-DD)` 항목을 추가한다. 번호는 마지막 번호 다음이고 재사용하지 않는다. `상태: 채택`·배경·결정·대안·영향 줄을 쓰되 근거 없는 줄은 뺀다.
- 이전 결정을 바꾸면 이전 항목은 지우지 않고 상태를 `대체됨(D-새번호)`로 바꾼다.
- 작업을 시작하면 `docs/TODO.md`의 항목을 `## 진행 중`으로 옮기고, 끝내면 `- [x]`로 바꿔 그 자리에 둔다.
- 새 할 일은 `docs/TODO.md` `## 할 일`의 맞는 `### Phase N. 이름` 아래에 `- [ ] P1 문장`처럼 우선순위(P0~P2, 모르면 P1)를 붙여 넣고 P0부터 정렬한다.
- 형식이 애매하면 그 문서의 기존 항목을 따른다.
