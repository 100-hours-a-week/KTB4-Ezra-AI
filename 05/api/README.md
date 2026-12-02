## Setup

```bash
uv sync
uv run fastapi dev app/main.py
```

## Environment variables

```text
MODEL_DEVICE=auto
MODEL_CONFIG_PATH=../model/save/14-minigpt-input-output-sft-config.json
MODEL_PATH=../model/save/14-minigpt-input-output-sft.pt
TOKENIZER_MODEL_PATH=../model/save/13-tokenizer-8192.model
```
