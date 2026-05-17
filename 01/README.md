# access-episodes

`access-episodes` 는 **사이버 보안 AI Agent** 의 메모리 레이어를 담당하는 CLI 도구입니다.

[Traefik](https://github.com/traefik/traefik)의 [JSONL 형식 엑세스 로그](https://doc.traefik.io/traefik/reference/install-configuration/observability/logs-and-accesslogs/#configuration-example)를 분석해 **event** 와 **episodes** 를 생성합니다.

```text
memory
|- episodes      (가장 압축된 데이터)
|- events
|- logs          (원본 데이터)
```

## Usage

```bash
python -m venv venv
source venv/bin/activate
python -m pip install -e .

# events.jsonl 은 --out 경로에 쓰고, run summary 는 stdout 으로 출력한다.
access-episodes detect ./memory/logs/access.log \
  --rules ./rules \
  --out ./memory/events/events.jsonl

access-episodes detect ./memory/logs/access.log \
  --rule ./rules/wp-login-probe.json \
  --out ./memory/events/wp-login-probe.events.jsonl

access-episodes detect ./memory/logs/access.log \
  --rule ./rules/wp-login-probe.json \
  --out ./memory/events/wp-login-probe.events.jsonl \
  > ./memory/events/wp-login-probe.summary.json
```

---

## Retro

- [2026-05-17](./retro/20260517.md)
