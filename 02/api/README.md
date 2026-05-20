## Setup

```bash
uv sync
uv run fastapi dev
```

The API will be available at:

- API: `http://127.0.0.1:8000`
- Swagger UI: `http://127.0.0.1:8000/docs`
- ReDoc: `http://127.0.0.1:8000/redoc`

## API Spec

| Method | Path                                        | Description        | Response       |
| ------ | ------------------------------------------- | ------------------ | -------------- |
| POST   | /users                                      | 회원가입           |                |
| POST   | /auth/login                                 | JWT 발급           | JWT            |
| POST   | /auth/logout                                | JWT 만료           |                |
| GET    | /users/me                                   | 내정보 가져오기    | 유저 상세 정보 |
| PATCH  | /users/me                                   | 정보 수정하기      | 유저 상세 정보 |
| DELETE | /users/me                                   | 회원탈퇴           |                |
|        |                                             |                    |                |
| GET    | /posts                                      | 모든 글 가져오기   | 글 정보 리스트 |
| POST   | /posts                                      | 글 작성하기        |                |
| GET    | /posts/{post_id}                            | 글 상세 가져오기   | 글 상세 정보   |
| PATCH  | /posts/{post_id}                            | 글 수정하기        | 글 상세 정보   |
| DELETE | /posts/{post_id}                            | 글 삭제하기        |                |
|        |                                             |                    |                |
| GET    | /posts/{post_id}/comments                   | 모든 댓글 가져오기 | 댓글 리스트    |
| POST   | /posts/{post_id}/comments                   | 댓글 작성하기      |                |
| PATCH  | /posts/{post_id}/comments/{comment_id}      | 댓글 수정하기      | 수정된 댓글    |
| DELETE | /posts/{post_id}/comments/{comment_id}      | 댓글 삭제하기      |                |
|        |                                             |                    |                |
| PUT    | /posts/{post_id}/like                       | 글 좋아요          | 좋아요 수      |
| DELETE | /posts/{post_id}/like                       | 글 좋아요 취소     | 좋아요 수      |
| PUT    | /posts/{post_id}/comments/{comment_id}/like | 댓글 좋아요        | 좋아요 수      |
| DELETE | /posts/{post_id}/comments/{comment_id}/like | 댓글 좋아요 취소   | 좋아요 수      |
