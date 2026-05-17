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
