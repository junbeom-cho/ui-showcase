# Core

- 계층: core. 모든 표준 파일이 이 파일을 전제로 한다.
- 적용: 모든 프로젝트에서 코드를 쓰거나 고칠 때, 커밋할 때 읽는다.

## 선택
- 커밋 메시지는 Conventional Commits 1.0.0을 따른다(형식, `!`, `BREAKING CHANGE:`). https://www.conventionalcommits.org/en/v1.0.0/
- type은 `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert` 중 하나를 쓴다.
- 제목은 한국어로 쓰고 '추가', '수정' 같은 명사로 끝내며, 마침표를 찍지 않는다.
- 첫 줄은 git 문서의 권장대로 50자 이내로 쓴다. https://git-scm.com/docs/git-commit
- 커밋 하나에는 논리적 변경 하나만 담고, 형식 변경과 기능 변경을 섞지 않는다.
- 런타임과 개발 도구 버전은 `mise.toml`에 고정한다. Python은 `python.md`를 따른다.
- 끝내기 전에 `AGENTS.md` `## 명령`의 형식·린트·타입 검사·테스트를 실행한다.
- 비밀정보는 `.env`에 두고 `.env.example`에는 키 이름만 쓴다. 비밀정보를 커밋했으면 키를 먼저 폐기한다.
- 새 기능과 버그 수정에는 테스트를 함께 쓴다. 버그는 재현하는 테스트부터 만든다.
- 현재 시각과 난수는 코드에 주입해 테스트에서 고정하고, 외부 API는 대역으로 바꾸며, 테스트는 UTC로 실행한다.

## 금지
- `Co-Authored-By` 같은 트레일러를 커밋에 붙이지 않는다.
- 사용자가 요청하지 않으면 커밋·푸시하지 않는다.
- 요청 범위 밖의 변경·리팩터링을 하지 않는다. 필요해 보이면 먼저 제안한다.
- 예외를 잡아 버리지 않는다. 처리하거나 다시 던진다.
- 로그와 오류 메시지에 비밀정보·개인정보를 남기지 않는다.

## 도구가 검사하는 것
- 파일 형식(UTF-8, LF, 들여쓰기, 줄 길이): `.editorconfig`, `.gitattributes`(원본은 `common-template`)
- 비밀정보: 커밋 전 `gitleaks git --pre-commit --staged --redact`(`mise.toml`로 설치)

기준 버전: Conventional Commits 1.0.0, git 2.55 문서 (2026-12-07 확인)
