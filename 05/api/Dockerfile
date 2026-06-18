FROM python:3.14-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    PATH="/app/api/.venv/bin:${PATH}" \
    DATABASE_PATH="/app/api/data/app.db" \
    MODEL_DEVICE="auto" \
    MODEL_CONFIG_PATH="/app/model/save/14-minigpt-input-output-sft-config.json" \
    MODEL_PATH="/app/model/save/14-minigpt-input-output-sft.pt" \
    TOKENIZER_MODEL_PATH="/app/model/save/13-tokenizer-8192.model" \
    GENERATION_RATE_LIMIT_REQUESTS="20" \
    GENERATION_RATE_LIMIT_WINDOW_SECONDS="60"

WORKDIR /app/api

RUN python -m pip install --no-cache-dir uv \
    && groupadd --system app \
    && useradd --system --gid app --home-dir /app app

COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-cache

COPY app ./app

RUN mkdir -p /app/api/data /app/model/save \
    && chown -R app:app /app/api/data /app/model/save

USER app

EXPOSE 8000

CMD ["fastapi", "run", "app/main.py", "--host", "0.0.0.0", "--port", "8000"]
