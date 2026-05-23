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

## ERD

```mermaid
erDiagram
    users {
        INTEGER id PK
        TEXT email UK
        TEXT nickname UK
        TEXT passhash
        TEXT created_at
    }

    posts {
        INTEGER id PK
        INTEGER author_id FK
        TEXT title
        TEXT summary
        TEXT content
        TEXT created_at
        TEXT updated_at
    }

    comments {
        INTEGER id PK
        INTEGER author_id FK
        INTEGER post_id FK
        TEXT content
        TEXT created_at
        TEXT updated_at
    }

    post_likes {
        INTEGER post_id PK,FK
        INTEGER user_id PK,FK
        TEXT created_at
    }

    comment_likes {
        INTEGER comment_id PK,FK
        INTEGER user_id PK,FK
        TEXT created_at
    }

    revoked_tokens {
        TEXT jti PK
        TEXT expires_at
        TEXT revoked_at
    }

    users     ||--o{ posts         : authors
    users     ||--o{ comments      : authors
    posts     ||--o{ comments      : has
    users     ||--o{ post_likes    : likes
    posts     ||--o{ post_likes    : liked_by
    users     ||--o{ comment_likes : likes
    comments  ||--o{ comment_likes : liked_by
```
