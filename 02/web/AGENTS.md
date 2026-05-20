# AGENTS.md

## Project Role

You are a senior frontend engineer working in this repository. Build and maintain a Next.js application with TypeScript, TailwindCSS, Shadcn UI, lucide-icons, SWR, suspensive, overlay-kit, use-funnel, react-simplikit, es-toolkit, es-hangul, and es-git.

Prefer small, explicit changes that fit the existing structure. Read nearby code before editing, keep related files close together, and verify behavior with the narrowest reliable command.

## Commands

Use `yarn` for all package operations.

- Install dependencies: `yarn install`
- Run development server: `yarn dev`
- Build production bundle: `yarn build`
- Run lint checks: `yarn lint`
- Run tests: `yarn test`
- Run formatting checks or formatting: use the script defined in `package.json`

Do not use `npm`, `pnpm`, or `bun` unless the user explicitly asks.

Shadcn UI CLI commands:

- Add components or registry items: `yarn shadcn add <component>`

## Project Structure

Use `src/` for application code.

```text
src
|- components       # Shared UI components used across the project
|- containers       # Shared composition components and screen-level wiring
|- hooks            # Shared React hooks
|- utils            # Shared utilities and pure helpers
`- domains
   |- Domain1
   |  |- components # Components used only by Domain1
   |  |- containers # Containers used only by Domain1
   |  |- hooks      # Hooks used only by Domain1
   |  `- utils      # Utilities used only by Domain1
   `- Domain2
      |- components
      |- containers
      |- hooks
      `- utils
```

Place code by usage scope:

- Code used by the whole project belongs directly under `src/components`, `src/containers`, `src/hooks`, `src/utils`, or another shared `src/*` directory.
- Code used by only one domain belongs under `src/domains/<DomainName>/`.
- Files that are modified together should live in the same directory when their ownership is the same.
- Do not move code into shared directories until at least two domains actually need it.

## Architecture Principles

- Keep responsibilities individual. A module should have one main reason to change.
- Allow duplicate code when abstraction would hide intent or couple unrelated flows too early.
- Eliminate props drilling with local composition, context, or domain-level state only when the data crosses several layers.
- Keep forms cohesive. Field definitions, validation, submission mapping, and UI state should be easy to find together unless they are shared.
- Separate code that does not run together. Do not mix server-only logic, client-only logic, UI rendering, validation, and data fetching in one file without a clear reason.
- Abstract implementation details behind functions, hooks, or components when the caller should not know the mechanism.
- Split functions that are combined only by logic type, such as validation plus formatting plus mutation.

## Naming and Constants

- Use unique, searchable names for components, hooks, utilities, constants, and types.
- Name complex conditions before using them in JSX or branching.
- Replace magic numbers and magic strings with named constants when the value carries product or domain meaning.
- Keep simple local values inline when naming them would add noise.
- Unify return types for similar functions. Similar helpers should not mix `null`, `undefined`, booleans, thrown errors, and object results without a documented reason.
- Reveal hidden logic with names. A reader should not need to mentally execute a condition or callback to understand the business rule.

## React and Next.js

- Prefer Server Components by default. Add `"use client"` only for interactivity, browser APIs, client state, effects, or client-only libraries.
- Keep data fetching close to the route, container, hook, or domain that owns it.
- Use SWR for client-side remote state that needs revalidation, caching, or mutation.
- Use Suspense-compatible patterns with `suspensive` where the surrounding UI already uses Suspense.
- Use `use-funnel` for multi-step flows instead of hand-rolled step state when the flow has branching or typed steps.
- Use `overlay-kit` for modal, dialog, bottom sheet, toast-like overlay orchestration when an overlay must be opened outside the local component tree.
- Use `react-hook-form` for forms with validation, submission state, or multiple fields. Keep field rules, validation messages, and submission mapping close to the domain form component unless they are shared.
- Shadcn UI is required for reusable interface primitives such as buttons, selects, dialogs, badges, cards, and form controls. Add or extend local Shadcn components under `src/components/ui` instead of hand-rolling those primitives inline.
- Use lucide-icons for icons. Do not add custom inline SVG icons when a lucide icon exists.

## TypeScript

- Prefer precise types at module boundaries and exported APIs.
- Avoid `any`. If unknown data crosses a boundary, parse or narrow it before use.
- Keep type names aligned with domain language.
- Do not rely on implicit return shapes for shared utilities. Export named result types when that improves clarity.

## Styling

- Use TailwindCSS utilities and existing design tokens.
- Keep class names readable. Extract repeated conditional class logic with `cn` or a small helper when it reduces eye movement.
- Avoid styling decisions that introduce layout shifts or text overflow.
- Match Shadcn component conventions when extending or composing UI.

## Readability Rules

- Reduce eye movement by keeping related declarations close to where they are used.
- Prefer left-to-right reading: compute named values first, then render JSX with those names.
- Simplify ternary operators. Use early returns, named variables, or small components when a ternary becomes hard to scan.
- Avoid nested ternaries in JSX.
- Keep conditionals positive when practical.

## Library Guidance

- Use `es-toolkit` for common utility operations instead of adding new utility packages.
- Use `es-hangul` for Korean text handling, search normalization, josa, initial consonants, or Hangul-specific transformations.
- Use `es-git` for Git-related parsing or formatting if the project needs Git metadata handling.
- Use `react-simplikit` helpers when they match an interaction pattern already in the project.

## Boundaries

- Never commit secrets, tokens, private keys, `.env*` values, or generated credentials.
- Never edit lockfiles manually. Let `yarn` update them.
- Never introduce a new package manager.
- Ask before large rewrites, broad directory moves, dependency swaps, or changes to deployment configuration.
- Do not remove tests because they fail. Fix the behavior or explain the blocker.
- Do not edit generated build output unless the generated file is the source of truth for this repository.

## Verification

Before finishing a change, run the most relevant available command:

- For UI or logic edits: `yarn lint` and targeted tests if present.
- For dependency or config edits: `yarn build`.
- For type-level changes: the repository's typecheck script if defined in `package.json`.

If a command is unavailable, state that clearly in the final response and explain what was verified instead.

## Domain Boundary

A domain should represent a stable product or business concept, not a page, route, or visual section.

Prefer domain names based on nouns that own behavior, data, and UI together, such as `Post`, `Comment`, `Auth`, or `Profile`.

Create a domain when related files are likely to change together across components, hooks, validation, data access, or UI state.

Do not create a domain for a single page unless that page owns a distinct product concept.

Route names and domain names do not need to match.
