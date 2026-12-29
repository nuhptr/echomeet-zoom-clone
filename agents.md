# VelaMeet — Agent Guidelines

## Architecture (MVVM + SOLID on Nuxt 4)

VelaMeet is a Zoom-inspired real-time video conferencing web application built with **Nuxt 4**, **Vue 3**, **Pinia (`@pinia/nuxt`)**, **Tailwind CSS v4**, **Clerk (`@clerk/nuxt`)**, and **LiveKit WebRTC Transport** (`livekit-client` + `livekit-server-sdk`).

- `app/models/` (`@models/*`): Pure domain types, entities, and port interfaces (`meeting.ts`, `video-client.ts`, `meeting-repository.ts`). Never import Vue, Pinia, LiveKit, or concrete HTTP adapters here.
- `app/data/` (`@data/*`): Concrete adapters (`livekit-room.ts`, `meeting-api.ts`) and static navigation datasets implementing `app/models/` ports (DIP).
- `app/stores/` (`@stores/*`): Centralized Pinia stores (`meeting-catalog.ts`, `dashboard-modal.ts`, `meeting-room.ts`) and injectable port bindings (`store-dependencies.ts`) managing shared application state.
- `app/viewmodels/` (`@viewmodels/*`): Vue 3 Composition API ViewModels (`use-meeting-room.ts`, `use-meeting-list.ts`, `use-dashboard-actions.ts`) connecting Pinia stores and lifecycle hooks to Views.
- `app/views/` (`@views/*`): Isolated `.vue` UI components and sections receiving typed props/ViewModel bindings.
- `app/pages/` & `app/layouts/`: Thin Nuxt route composition roots wiring ViewModels to Views.
- `app/styles/` (`@styles/*`): Tailwind CSS v4 entry (`globals.css`) and reusable `@utility` primitives (`utilities.css`).
- `server/`: Nitro API routes, server-side Clerk auth + PBAC authorization, rate limiting, AI crawler blocking, LiveKit token minting, and `ConvexMeetingRepository`.
- `convex/`: Persistent Convex schema (`schema.ts`), server-secret auth helper (`meetingAuth.ts`), and meeting queries/mutations (`meetings.ts`).

## Coding & Security Standards

- **Package Manager**: Use `bun` (`bun install`, `bun run`, `bunx`) exclusively.
- **File Size**: Keep every hand-written source file under 100 lines (`< 120` hard ceiling).
- **Naming**: Use full descriptive identifiers (no single-character or abbreviated names) and never repeat parent folder names as dot-suffixes in filenames.
- **Documentation**: Document every exported type, interface, class, function, composable, and Nitro handler with `/** ... */` JSDoc explaining its use-case.
- **Environment Variables**: Define and validate all variables in `.env.schema` with Varlock. Never read or commit `.env` or `.env.local`.
- **Security**: Enforce server-side Clerk session verification, PBAC permissions, rate limiting (`429`), AI-bot blocking (`403`), and OWASP headers on all protected routes.

## Verification Commands

- `bun install` — install dependencies and run `nuxt prepare`
- `bun run test` — run automated Bun unit & integration tests (`tests/`)
- `bun run typecheck` — run strict Nuxt/Vue TypeScript checking
- `bun run build` — build production Nuxt + Nitro bundle
- `bun run format:check` — verify Prettier code style
- `bun run security:audit` — run Bun dependency security audit
- Follow [`docs/qa-procedure.md`](docs/qa-procedure.md) and [`docs/qa-ui-procedure.md`](docs/qa-ui-procedure.md) before every PR merge or release.

<!-- BEGIN:convex-agent-rules -->

## This is NOT the Convex you know

<!-- prettier-ignore -->
This version of Convex may differ from your training data: APIs, conventions and
recommended components may all have changed. Before writing any Convex code,
read `node_modules/convex/docs/what-to-use-when.md` first, then the relevant
guide in `node_modules/convex/docs/`. They match the installed version.

<!-- prettier-ignore -->
If your user has no Convex account, `npx convex dev` runs a backend on this
machine only. To put the app online without an account, follow
`node_modules/convex/docs/auth.md`.

`npx convex dev` adds this block back if it's removed, so commit it with your
work.

<!-- To turn this off, run npx convex ai-files disable. -->
<!-- END:convex-agent-rules -->
