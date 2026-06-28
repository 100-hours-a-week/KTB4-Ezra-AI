### Files

```text
.
├── app
│   ├── core
│   │   ├── database.py     # ChromaDB Client
│   │   ├── gemini.py       # Google GenAI Client
│   │   └── ollama.py       # Ollama Client
│   ├── domains
│   │   ├── answer
│   │   │   ├── router.py   # Router for `/answer` (RAG)
│   │   │   └── service.py  # Call GenAI/Ollama Client
│   │   └── search
│   │       ├── router.py   # Router for `/search` (Only retrieval)
│   │       └── service.py  # Call ChromaDB for retrieval
│   │
│   ├── main.py             # FastAPI core
│   └── router.py           # Router core
└── README.md

6 directories, 12 files
```

## Decisions

### Chunk size

https://github.com/100-hours-a-week/KTB4-Ezra-AI/blob/dc5be2e175aea1ad38120adb89a24a949f3e6af9/06/app/core/database.py#L35-L57
