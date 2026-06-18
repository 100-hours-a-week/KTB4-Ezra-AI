## Setup

```bash
uv sync
JWT_SECRET=dev-minigpt-secret-change-me-32-bytes DATABASE_PATH=./data/app.db uv run fastapi dev app/main.py
```

## Environment variables

```text
JWT_SECRET=secret
JWT_ALGORITHM=HS256
JWT_EXPIRES_MINUTES=60
DATABASE_PATH=./data/app.db
MODEL_DEVICE=auto
MODEL_CONFIG_PATH=../model/save/14-minigpt-input-output-sft-config.json
MODEL_PATH=../model/save/14-minigpt-input-output-sft.pt
TOKENIZER_MODEL_PATH=../model/save/13-tokenizer-8192.model
GENERATION_RATE_LIMIT_REQUESTS=20
GENERATION_RATE_LIMIT_WINDOW_SECONDS=60
```
