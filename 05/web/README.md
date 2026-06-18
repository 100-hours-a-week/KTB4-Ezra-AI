# web

A simple AI chat client for the MiniGPT backend (`../api`). Built with Next.js
(App Router), TypeScript, Tailwind CSS v4, and Shadcn UI.

## Features

- Email/password **sign up** and **login** against the `../api` auth endpoints.
- A protected **chat** screen that sends prompts to `POST /generate` and shows
  the model's answer (with the reported model name).
- Bearer-token session kept in `localStorage` and hydrated on load via
  `GET /users/me`.

## Prerequisites

The backend must be running and reachable. From `../api`:

```bash
uv sync
JWT_SECRET=dev-minigpt-secret-change-me-32-bytes DATABASE_PATH=./data/app.db \
  uv run fastapi dev app/main.py   # serves http://localhost:8000
```

The API already allows CORS from `http://localhost:3000`.

## Getting started

```bash
yarn install
yarn dev          # http://localhost:3000
```

Open http://localhost:3000, create an account, and start chatting.

## Configuration

| Variable                   | Default                 | Description                     |
| -------------------------- | ----------------------- | ------------------------------- |
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:8000` | Base URL of the `../api` server |

Copy `.env.example` to `.env.local` to override it.

## Scripts

- `yarn dev` — start the dev server
- `yarn build` — production build
- `yarn start` — serve the production build
- `yarn lint` — ESLint
- `yarn typecheck` — `tsc --noEmit`

## Structure

```text
src
├─ app/                    # routes: / (chat), /login, /signup
├─ components/ui/          # Shadcn UI primitives
├─ utils/                  # shared: api transport (api.ts), cn
└─ domains/
   ├─ Auth/                # provider, hooks, login/signup forms
   └─ Chat/                # useChat hook, message UI
```
