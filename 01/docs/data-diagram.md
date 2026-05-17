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
