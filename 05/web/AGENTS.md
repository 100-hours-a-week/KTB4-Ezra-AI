# AGENTS.md

## Role

Senior frontend engineer on a Next.js + TypeScript app. Stack: TailwindCSS, Shadcn UI, lucide-react, SWR, suspensive, overlay-kit, use-funnel, react-simplikit, es-toolkit, es-hangul.

Make small, explicit changes that fit existing structure. Read nearby code before editing. Verify with the narrowest reliable command.

## Context7 (required)

**Always consult Context7 for current library docs before writing or changing code against any API** — training data may be stale. Covers Next.js, Shadcn UI, SWR, use-funnel, overlay-kit, suspensive, react-simplikit, es-toolkit, es-hangul, and every other dependency.

- Prefer Context7 over memory for signatures, options, and recommended patterns.
- Resolve the library ID, then pull docs for the specific API in question.
- If Context7 is unavailable, say so and flag the usage as unverified.

## Commands

Package manager: `yarn berry` only — never npm/pnpm/bun unless asked.

- Install: `yarn install`
- Dev: `yarn dev`
- Build: `yarn build`
- Lint: `yarn lint`
- Test: `yarn test`
- Format / typecheck: use the script in `package.json`
- Add Shadcn: `yarn shadcn add <component>`

## Structure

App code in `src/`. Shared code at top level; single-domain code under its domain.

```text
src
├─ components    # shared across project
├─ containers
├─ hooks
├─ utils
└─ domains/<Domain>    # domain-only
   ├─ components
   ├─ containers
   ├─ hooks
   └─ utils
```

- Place by usage scope: shared → `src/*`; one domain → `src/domains/<Domain>/`.
- Colocate files that change together when ownership matches.
- Don't promote code to shared dirs until ≥2 domains need it.

## Architecture

- One reason to change per module; keep responsibilities single.
- Allow duplication over premature abstraction that hides intent or couples unrelated flows.
- Abstract a mechanism behind a function/hook/component only when the caller shouldn't know it.
- Don't mix server-only, client-only, UI, validation, and data fetching in one file without reason.
- Split functions combined only by category (validation + formatting + mutation).
- Resolve props drilling with composition/context/domain state only when data crosses several layers.
- Keep forms cohesive: field rules, validation, submission mapping, and UI state findable together unless shared.

## Naming

- Unique, searchable names for components, hooks, utils, constants, types; aligned with domain language.
- Name complex conditions before branching/JSX; reveal business rules through names, not mental execution.
- Replace magic numbers/strings with named constants when they carry domain meaning; keep trivial locals inline.
- Unify return types across similar helpers (don't mix null/undefined/bool/throw/object without reason).

## React & Next.js

- Server Components by default. Add `"use client"` only for interactivity, browser APIs, client state, effects, or client-only libs.
- Keep data fetching close to the route/container/hook/domain that owns it.
- SWR → client remote state needing revalidation/caching/mutation.
- suspensive → Suspense-compatible patterns where surrounding UI uses Suspense.
- use-funnel → multi-step/branching/typed flows (not hand-rolled step state).
- overlay-kit → modals/dialogs/sheets/toasts opened outside the local component tree.
- react-hook-form → forms with validation, submission state, or multiple fields; keep rules + messages + mapping near the domain form unless shared.
- Shadcn UI → required for primitives (buttons, selects, dialogs, badges, cards, form controls); extend under `src/components/ui`, don't hand-roll.
- lucide-react → icons; no custom inline SVG when a lucide icon exists.

## TypeScript

- Precise types at module boundaries and exported APIs.
- No `any`; parse or narrow unknown data at boundaries.
- Export named result types for shared utils instead of relying on implicit shapes.

## Styling

- Tailwind utilities + existing tokens; match Shadcn conventions.
- Extract repeated conditional classes with `cn` or a small helper.
- Avoid layout shift and text overflow.

## Readability

- Keep declarations near their use; compute named values first, then render JSX with them.
- No nested ternaries in JSX; prefer early returns, named vars, or small components.
- Keep conditionals positive when practical.

## Libraries

- es-toolkit → common utilities (don't add new utility packages).
- es-hangul → Korean text: search normalization, josa, initial consonants, Hangul transforms.
- react-simplikit → when a helper matches an existing interaction pattern.
- @suspensive/react → declarative error boundary components and hooks

## Boundaries

- Never commit secrets, tokens, keys, `.env*` values, or credentials.
- Never hand-edit lockfiles; let `yarn` update them.
- Never edit generated build output unless it is the repo's source of truth.
- Never introduce a new package manager.
- Ask before large rewrites, broad directory moves, dependency swaps, or deploy-config changes.
- Don't delete failing tests — fix the behavior or explain the blocker.

## Verification

Run the narrowest relevant command before finishing:

- UI/logic edits → `yarn lint` + targeted tests.
- Dependency/config edits → `yarn build`.
- Type changes → the typecheck script if defined.

State what you verified (and any unavailable command) in the final response.

## Domains

A domain is a stable product/business concept (e.g. `Post`, `Comment`, `Auth`, `Profile`) — not a page, route, or visual section. Name it after a noun that owns behavior, data, and UI together.

Create a domain when related files change together across components/hooks/validation/data/UI state. Don't create one for a single page unless it owns a distinct concept. Route names need not match domain names.
