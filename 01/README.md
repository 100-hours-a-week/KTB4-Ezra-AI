# access-episodes

`access-episodes` 는 **사이버 보안 AI Agent** 의 메모리 레이어를 담당하는 CLI 도구입니다.

[Traefik](https://github.com/traefik/traefik)의 [JSONL 형식 엑세스 로그](https://doc.traefik.io/traefik/reference/install-configuration/observability/logs-and-accesslogs/#configuration-example)를 분석해 **event** 단위로 만들고,
**event** 를 분석해 **episode** 를 만드는 것을 목표로 합니다.

```text
memory
|- episodes      (가장 압축된 데이터)
|- events
|- logs          (원본 데이터)
```

**v0.1** 에서는 엑세스 로그로부터 의미있는 **event** 를 추출하는 것을 목표로 합니다.

---

## Flow Chart

```mermaid
flowchart LR
    A[Traefik JSONL log file] --> B[parse_file]
    B --> C[LogRecord]
    B --> K[parse_error_count]
    B --> M[parse_issue_counts]

    D[RuleSpec files] --> E[load_rules]
    E --> F[RuleSpec]

    C --> G[detect]
    F --> G

    G --> H[Event]
    H --> I[write_jsonl]
    I --> J[events.jsonl]

    I --> L[run summary]
    K --> L[run summary]
    M --> L[run summary]
```

---

## Class Diagram

```mermaid
classDiagram
    class LogRecord {
        +str log_id
        +str source
        +int line_number
        +str raw_sha256
        +datetime observed_at
        +str client_host
        +str request_host
        +str request_method
        +str request_path
        +int downstream_status
        +str user_agent
        +dict fields
    }

    class Event {
        +str event_id
        +str rule_id
        +str rule_sha256
        +datetime observed_at
        +datetime detected_at
        +datetime window_start
        +datetime window_end
        +str event_type
        +str category
        +str severity
        +int level
        +list~str~ tags
        +Actor actor
        +Target target
        +str rule_title
        +Evidence evidence
    }

    class RuleSpec {
        +str rule_id
        +str rule_sha256
        +str title
        +int level
        +str severity
        +str category
        +str event_type
        +list~str~ mitre_ids
        +str kind
        +dict match
    }

    class Actor {
        +str client_host
        +str actor_key
    }
    class Target {
        +str host
        +str path
        +str method
        +int status
        +str target_key
    }
    class Evidence {
        +int log_count
        +list~LogRef~ log_refs
    }
    class LogRef {
        +str log_id
        +int line_number
        +str raw_sha256
    }

    Event *-- Actor
    Event *-- Target
    Event *-- Evidence
    Evidence *-- LogRef

    LogRef ..> LogRecord : resolves by log_id
    Event ..> RuleSpec : tagged by rule_id + rule_sha256
```

---

## Event Semantics

- `event_id` 는 `sha256("event:v1", rule_id, rule_sha256, actor_key, target_key, window_start, window_end, sorted(log_ids))` 로 생성한다. 동일한 로그와 동일한 규칙 스냅샷을 재처리하면 동일한 ID가 생성되며, `detect` 결과는 멱등해야 한다.
- 모든 `datetime` 필드는 UTC aware 값으로 정규화하고 초 단위 정밀도까지만 보존한다.
- `observed_at` 은 event-time이며 항상 `window_end` 와 같다. `detected_at` 만 탐지가 실행된 wall-clock processing-time이다. 리플레이 시 `observed_at` 은 불변이고 `detected_at` 만 갱신될 수 있다.
- `Event` 모델은 규칙 종류와 무관한 시간 불변식인 `window_start <= window_end` 와 `observed_at == window_end` 만 검증한다. `kind=match` 의 단건 윈도우 불변식은 `detect` 단계가 보장한다.
- `kind=match` 규칙은 단일 로그에서 발화한다. `window_start == window_end == observed_at == LogRecord.observed_at` 이며, `Target` 은 매칭된 단일 `LogRecord` 에서 채운다.
- `kind=burst` 규칙의 윈도우는 실제 트리거 구간이다. 그룹핑 차원에 포함되지 않는 `Target` 필드는 대표값으로 추측하지 않고 `null` 로 둔다. 경로, 상태 코드, 메서드의 다양성은 `tags` 또는 `Evidence.log_refs` 를 통해 표현하고 복원한다.
- `actor_key` 와 `target_key` 는 각각 `Actor` 와 `Target` 객체의 denormalized projection이며 인덱싱과 조인 키로만 쓴다. `target_key` 는 canonical `Target` 값에서 만들고, `null` 필드는 빈 문자열이나 `actor_key` 로 대체하지 않는다.
- `actor_key` 와 `target_key` 는 타입 태그가 있는 projection part를 `|` 로 연결해 만든다. `None` 은 `n:`, 문자열은 `s:<length>:<value>`, 정수는 `i:<value>` 로 표현해 `None` 과 문자열 `"null"` 이 같은 키로 병합되지 않게 한다.
- `parse_file` 은 JSON으로 해석 가능한 비정상 요청을 가능한 한 `LogRecord` 로 보존한다. `null`, 누락, 타입 불일치 같은 입력 흔들림은 canonical 필드에서는 빈 문자열 또는 안전한 정수 sentinel로 정규화하고, 원본 값은 `fields` 에 그대로 남긴다.
- `parse_error_count` 는 `LogRecord` 로 만들 수 없어 drop된 줄의 수다. 원인은 `parse_issue_counts` 에 `{json_decode, missing_field, schema, datetime}` 형태로 분해해 run summary에 노출한다. `missing_field`, `schema`, `datetime` 은 레코드를 보존한 줄에서도 증가할 수 있다.

---

## Data Model Diagram

```mermaid
erDiagram
    LOG_RECORD {
        string log_id
        string source
        int line_number
        string raw_sha256
        datetime observed_at
        string client_host
        string request_host
        string request_method
        string request_path
        int downstream_status
        string user_agent
    }

    RULE_SPEC {
        string rule_id
        string rule_sha256
        string title
        string kind
        string category
        string event_type
        int level
        string severity
    }

    EVENT {
        string event_id
        string rule_id
        string rule_sha256
        string rule_title
        datetime observed_at
        datetime detected_at
        datetime window_start
        datetime window_end
        string event_type
        string category
        int level
        string severity
        string actor_key
        string target_key
    }

    EVENT_LOG_REF {
        string event_id
        string log_id
        int line_number
        string raw_sha256
    }

    RULE_SPEC ||--o{ EVENT : produces
    EVENT ||--o{ EVENT_LOG_REF : has_evidence
    LOG_RECORD ||--o{ EVENT_LOG_REF : supports
```

---

## Sequence Diagram

```mermaid
sequenceDiagram
    participant User
    participant CLI
    participant Parser as parse_file
    participant Loader as load_rules
    participant Detect as detect
    participant Writer as write_jsonl

    User->>CLI: access-episodes detect access.log

    CLI->>Parser: parse_file(access.log)

    loop each raw line
        Parser->>Parser: parse JSON
        Parser-->>CLI: LogRecord or parse error
        CLI->>CLI: append LogRecord or increment parse_error_count
    end

    CLI->>Loader: load_rules()
    Loader-->>CLI: RuleSpec[]

    CLI->>Detect: detect(LogRecord[], RuleSpec[])

    loop each RuleSpec
        Detect->>Detect: evaluate by kind (match scan or burst window aggregation)

        loop zero or more Events
            Detect-->>CLI: Event
            CLI->>Writer: write_jsonl(Event)
        end
    end

    Writer-->>CLI: events.jsonl
    CLI-->>User: events.jsonl + run summary
```
