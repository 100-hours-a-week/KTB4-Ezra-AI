FROM python:3.14-slim

COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    PATH="/app/.venv/bin:$PATH" \
    DATABASE_PATH="/data/app.db"

WORKDIR /app

COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project --no-cache

COPY app ./app
RUN mkdir -p /data

EXPOSE 8000

ARG OPENAI_BASE_URL
ENV OPENAI_BASE_URL=${OPENAI_BASE_URL}

ARG OPENAI_DEFAULT_MODEL
ENV OPENAI_DEFAULT_MODEL=${OPENAI_DEFAULT_MODEL}

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
