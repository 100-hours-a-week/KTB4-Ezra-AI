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
