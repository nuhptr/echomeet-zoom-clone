# VelaMeet

A real-time video conferencing web application inspired by **Zoom Meeting**, built with **Nuxt 4**, **Pinia**, **Tailwind CSS v4**, **Clerk Authentication**, and **LiveKit WebRTC Transport**. Engineered with an **MVVM + SOLID** architecture for clean separation between domain contracts, LiveKit transport adapters, Pinia state stores, reactive ViewModels, and isolated Vue 3 views.

## Architecture Overview

| Layer          | Directory                  | Responsibility                                                                                              |
| -------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Models         | `app/models/`              | Pure domain entities, meeting states, and video/repository port interfaces                                  |
| Data           | `app/data/`                | Concrete `livekit-client` WebRTC adapter, API repository, and navigation data                               |
| Stores         | `app/stores/`              | Pinia stores for shared meeting catalog, dashboard modals, and active WebRTC room state                     |
| ViewModels     | `app/viewmodels/`          | Vue 3 composables binding Pinia stores and component lifecycles to views                                    |
| Views & Pages  | `app/views/`, `app/pages/` | Modular Vue components, room controls, and thin Nuxt route shells                                           |
| Server (Nitro) | `server/`                  | Clerk session + PBAC guards, rate limiting, AI-bot filter, LiveKit token API, and Convex meeting repository |
| Database       | `convex/`                  | Persistent Convex schema and server-secret-authenticated meeting queries and mutations                      |
| Styles         | `app/styles/`              | Tailwind CSS v4 theme tokens (`globals.css`) and `@utility` layout primitives (`utilities.css`)             |

## Core Features

- **Instant, Scheduled & Personal Rooms**: Create instant meetings, schedule future sessions with shareable invite links, join by room ID, and manage your personal room.
- **LiveKit WebRTC Video Room**: Pre-call camera/microphone preview, speaker/grid layout switching, screen sharing, participant drawer, and host-controlled call termination.
- **Meeting History & Recordings**: Dedicated views for upcoming meetings, past sessions, and recorded calls.
- **Defense-in-Depth Security**: Server-side Clerk session verification, PBAC permission checks, sliding-window API rate limiting, AI crawler blocking, OWASP HTTP headers, and Varlock `.env.schema` validation.

## Prerequisites

- [Bun](https://bun.sh/) v1.2+
- Node.js `>=22.0.0`
- [Clerk](https://clerk.com/) account (Publishable & Secret keys)
- [LiveKit](https://livekit.io/) Cloud project or local `livekit-server --dev`
- [Convex](https://convex.dev/) project and deployment (`bun run convex:dev`)

## Commands

```bash
# Install dependencies
bun install

# Validate environment variables against .env.schema
bun run env:validate

# Start development server at http://localhost:3000
bun run dev

# Run TypeScript check, build, formatting & security audit
bun run typecheck
bun run build
bun run format:check
bun run security:audit
```

## Environment Configuration

All required environment variables are documented and validated via [Varlock](https://varlock.dev/) in `.env.schema`. Copy your local keys into an untracked `.env` file and never commit secrets.
