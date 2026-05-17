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
    CLI-->>User: events.jsonl + run summary on stdout
```
