## Setup

```bash
uv sync
JWT_SECRET=secret DATABASE_PATH=./data/app.db uv run fastapi dev
```

The API will be available at:

- API: `http://127.0.0.1:8000`
- Swagger UI: `http://127.0.0.1:8000/docs`
- ReDoc: `http://127.0.0.1:8000/redoc`

## Environment variables

```
JWT_SECRET=secret
JWT_EXPIRES_MINUTES=60
DATABASE_PATH=./data/app.db
```
