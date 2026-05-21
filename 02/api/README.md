## Setup

```bash
uv sync
JWT_SECRET=secret DATABASE_PATH=./data/app.db uv run fastapi dev
```

## Environment variables

```
JWT_SECRET=secret
JWT_EXPIRES_MINUTES=60
DATABASE_PATH=./data/app.db
```
