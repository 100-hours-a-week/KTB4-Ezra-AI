# Ezra Chatbot API

Simple FastAPI server for forwarding chatbot prompts to the AI service.

## Run locally

```bash
uv sync
uv run uvicorn app.main:app --reload
```

The API expects the AI service at `AI_BASE_URL`, defaulting to
`http://localhost:8001` outside Docker and `http://ai:8000` in Docker Compose.
