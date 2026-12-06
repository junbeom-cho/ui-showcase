# ui-showcase

UI 컴포넌트·디자인 스타일·애니메이션의 이름과 실제 모양을 함께 보여 주는 학습용 쇼케이스.

## 만든 이유

Skeleton, Sidebar, Grid, Card, Badge, Avatar 같은 UI 컴포넌트 이름이 각각 어떤 UI인지 외우기 어려웠다. 이름과 실제 모양을 나란히 보여 줘서 어떤 명칭이 어떤 UI를 뜻하는지 알 수 있게 하려고 만들었다(D-003).

## 목차
- [만든 이유](#만든-이유)
- [아키텍처](#아키텍처)
- [개발 스택](#개발-스택)
- [디렉토리 구조](#디렉토리-구조)
- [빠른 시작](#빠른-시작)
- [주요 명령](#주요-명령)
- [관련 문서](#관련-문서)

## 아키텍처

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/architecture-dark.svg">
  <img alt="아키텍처: 브라우저의 해시 주소를 route.ts가 해석하고 App.tsx가 UI 컴포넌트·디자인 스타일·애니메이션 페이지 중 하나를 고르며, 페이지는 shadcn/ui 부품과 public/ 이미지를 쓴다" src="docs/assets/architecture-light.svg">
</picture>

- `route.ts`: `#/<id>`, `#/style/<id>`, `#/animation/<id>` 같은 해시 주소를 해석한다. 라우터 라이브러리는 쓰지 않는다.
- `App.tsx`: 주소에 맞는 페이지(개요·목록·상세)를 고른다.
- `showcase/`: UI 컴포넌트 페이지. 해부도, 상태 모음, 예시를 보여 준다.
- `design-styles/`: 같은 대시보드를 스타일마다 CSS만 바꿔 그린다.
- `animations/`: Canvas 2D·WebGL 셰이더·DOM으로 그린 움직이는 장면.
- `components/ui`: shadcn/ui 컴포넌트.
- `public/`: 3D 아이콘, 배경 질감, 아바타 이미지.

## 개발 스택

| 구분 | 기술 | 버전 |
|---|---|---|
| 런타임 | Node.js (mise) | 26 |
| 언어 | TypeScript | ~7.0.2 |
| 프레임워크 | React | ^19.3.1 |
| UI | shadcn/ui, radix-ui | ^4.23.0, ^1.8.1 |
| 스타일 | Tailwind CSS | ^4.3.5 |
| 빌드 | Vite | ^8.3.6 |
| 테스트 | Vitest, Testing Library | ^5.1.0, ^16.3.3 |
| 린트 | oxlint | ^1.90.0 |

## 디렉토리 구조

```text
.
├── docs/                 # 결정 기록, 할 일, 설계 문서, 아키텍처 그림
├── public/               # 정적 파일
│   ├── backgrounds/      # 배경 질감 이미지 (CC0)
│   └── icons-3d/         # 3D 아이콘 이미지 (Fluent Emoji)
├── src/
│   ├── main.tsx          # 진입점
│   ├── App.tsx           # 주소에 따라 페이지 고르기
│   ├── showcase/         # UI 컴포넌트 영역 (entries/에 컴포넌트별 페이지)
│   ├── design-styles/    # 디자인 스타일 영역 (styles/에 스타일별 CSS)
│   ├── animations/       # 애니메이션 영역 (engine/, styles/)
│   ├── components/ui/    # shadcn/ui 컴포넌트
│   ├── hooks/            # React 훅
│   ├── lib/              # 공용 유틸
│   └── test/             # 테스트 설정
├── components.json       # shadcn/ui 설정
├── mise.toml             # Node 버전 고정
├── vite.config.ts        # Vite·Vitest 설정
└── package.json          # 의존성과 스크립트
```

## 빠른 시작

### 사전 요구사항
- Node.js 26 (`mise.toml`). mise를 쓰면 `mise install`로 설치한다.

### 설치
```bash
npm install
```

### 실행
```bash
npm run dev
```

## 주요 명령

| 명령 | 설명 |
|---|---|
| `npm run dev` | Vite 개발 서버 실행 |
| `npm run build` | 타입 검사(`tsc -b`) 후 `dist/`로 정적 빌드 |
| `npm run preview` | 빌드 결과 미리보기 |
| `npm test` | Vitest로 테스트 한 번 실행 |
| `npm run lint` | oxlint로 린트 |

## 관련 문서
- [AGENTS.md](AGENTS.md): 에이전트 작업 규칙
- [docs/DECISION.md](docs/DECISION.md): 결정 기록
- [docs/TODO.md](docs/TODO.md): 할 일 목록
- [docs/superpowers/specs/2026-11-12-design-styles-design.md](docs/superpowers/specs/2026-11-12-design-styles-design.md): 디자인 스타일 페이지 설계
- [docs/superpowers/plans/2026-11-12-component-showcase.md](docs/superpowers/plans/2026-11-12-component-showcase.md): UI 컴포넌트 쇼케이스 구현 계획
- [docs/superpowers/plans/2026-11-12-design-styles.md](docs/superpowers/plans/2026-11-12-design-styles.md): 디자인 스타일 페이지 구현 계획
