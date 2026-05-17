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

    I --> L[run summary stdout]
    K --> L[run summary stdout]
    M --> L[run summary stdout]
```
