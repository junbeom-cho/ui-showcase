# Python

- 계층: 언어. `core.md`를 전제로 한다.
- 적용: Python 코드를 만들거나 고칠 때 읽는다.

## 선택
- 이름과 코드 배치는 PEP 8을 따른다. 모듈 이름은 짧은 소문자로, 필요하면 밑줄을 쓴다. https://peps.python.org/pep-0008/
- docstring은 PEP 257을 따르고, 인자·반환·예외는 Google 스타일의 `Args:`, `Returns:`, `Raises:` 절로 쓴다. PEP 257은 절 형식을 정하지 않는다. https://peps.python.org/pep-0257/
- Python 버전, 가상 환경, 패키지는 uv로 관리한다. `uv python pin`으로 만든 `.python-version`과 `uv.lock`을 커밋하고, `requires-python`을 적는다.
- 형식은 `ruff format`, 린트는 `ruff check`, 타입 검사는 mypy `strict`로 한다. Ruff 설정은 `configs/ruff.toml`을 `pyproject.toml`의 `[tool.ruff]`로 옮긴다.
- 개발 도구는 `uv add --dev ruff mypy pytest pytest-cov`로 넣고 `uv run`으로 실행한다.
- 테스트는 pytest로 `tests/unit/test_<모듈>.py`(통합 테스트는 `tests/integration/`)에 두고, 이름은 `test_<대상>_<조건>_<결과>`로 짓는다.

## 금지
- `pip`으로 직접 설치하지 않고 `requirements.txt`를 직접 고치지 않는다. 필요하면 `uv export`로 만든다.
- Ruff 설정에 `quote-style`, `indent-width`를 넣지 않는다.
- 외부 입력(JSON 등)을 확인 없이 타입으로 단정하지 않는다. 모양이 정해진 응답은 `TypedDict`로 정의하고, 필요한 키를 확인한 뒤 그 타입으로 다룬다.

## 도구가 검사하는 것
- Ruff: `E`, `W`, `F`, `I`, `N`, `B`, `UP`, `SIM`, `C4`, `PTH`, `G`, `DTZ`. 줄 길이 99(`E501`), 주석·docstring 72(`W505`). PEP 8이 99자를 허용하는 조건이다.
- mypy `strict`(공개 함수 타입 힌트 포함)와 `disallow_any_explicit = true`(명시적 `Any` 금지, `strict`에 들지 않는다). `pyproject.toml`의 `[tool.mypy]`에 둔다.
- pytest-cov: 라인 커버리지 80%(`uv run pytest --cov`, `fail_under = 80`)

기준 버전: Python 3.14, PEP 8, PEP 257, Ruff 0.17, mypy 2.4 (2026-12-08 확인)
