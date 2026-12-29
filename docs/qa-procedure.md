# VelaMeet — Quality Assurance (QA) Procedure

This document defines the mandatory, repeatable QA procedure for **VelaMeet** (Nuxt 4, Pinia, Clerk, LiveKit WebRTC, Convex). Every feature branch, hotfix, or release candidate must clear all applicable gates before merging to `main`.

---

## 1. Automated Quality Gates (Mandatory Before Manual QA)

Run every command from `velameet/`. A failure in any gate blocks merge.

| Gate                | Command                                                    | Pass Criteria                               |
| ------------------- | ---------------------------------------------------------- | ------------------------------------------- |
| Environment Schema  | `bun run env:validate`                                     | All `@required` keys in `.env.schema` valid |
| Code Formatting     | `bun run format:check`                                     | 0 Prettier violations                       |
| App & Server Types  | `bun run typecheck`                                        | 0 TypeScript / Vue template errors          |
| Convex Types        | `./node_modules/.bin/tsc -p convex/tsconfig.json --noEmit` | 0 Convex schema/function errors             |
| Automated Tests     | `bun run test`                                             | 100% pass, 0 skipped regressions            |
| Production Build    | `bun run build`                                            | Clean Client + Server + Nitro bundle        |
| Dependency Security | `bun run security:audit`                                   | 0 unresolved High/Critical CVEs             |

---

## 2. Functional Test Matrix

### A. Authentication & Route Protection

| ID      | Scenario                 | Steps                                                                                                    | Expected Result                                                                        |
| ------- | ------------------------ | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| AUTH-01 | Unauthenticated redirect | Open `/upcoming`, `/previous`, `/recordings`, `/personal-room`, or `/meeting/test-room` while signed out | Redirected cleanly to `/sign-in`; no `401` error banner flashes                        |
| AUTH-02 | Sign-in & session        | Sign in via Clerk on `/sign-in`                                                                          | Redirected to `/`; `UserButton` and personal room handle appear in top navbar          |
| AUTH-03 | Real display name        | Create a meeting and join the room                                                                       | Video tile and meeting table show the Clerk user's real name (never `VelaMeet Member`) |

### B. Dashboard Overview & Quick Panel

| ID      | Scenario               | Steps                                                                                                | Expected Result                                                                                 |
| ------- | ---------------------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| DASH-01 | Instant meeting        | Enter title in Quick Panel `Instant` tab → click `Start Instant Meeting`                             | `POST /api/meetings` returns `201`; navigates to `/meeting/<roomName>`; room persists in Convex |
| DASH-02 | Schedule meeting       | Switch to `Schedule` tab → set title, future date/time → submit                                      | Returns `201`; room ID shown with copyable invite link; appears in `Upcoming` table             |
| DASH-03 | Join via URL/ID        | Switch to `Join` tab → paste full URL with `?utm=1#top` → submit                                     | Query/hash stripped cleanly; navigates to `/meeting/<roomName>`                                 |
| DASH-04 | Table search & filters | Type in header search bar (`/`), toggle `All / Live / Upcoming / Ended`, switch `Compact / Detailed` | Rows filter immediately without full-page reload                                                |

### C. Pre-Join Lobby & Live WebRTC Room

| ID      | Scenario          | Steps                                                            | Expected Result                                                                                               |
| ------- | ----------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| ROOM-01 | Hardware preview  | Open `/meeting/<roomName>`, toggle Mic & Camera in floating dock | Local video preview starts/stops cleanly; right panel status updates (`Enabled` / `Muted` / `Off`)            |
| ROOM-02 | Join & live media | Click `Join Meeting Now`, then toggle Mic, Camera, Screen Share  | Connects to LiveKit; local & remote streams render; cancelling screen share shows safe error without crashing |
| ROOM-03 | Layout switcher   | Check toolbar with 1 participant vs `>= 2` participants          | Layout button hidden when 1 participant; when `>= 2`, icon cycles `LayoutGrid` → `PanelLeft` → `PanelRight`   |
| ROOM-04 | End call for all  | Host clicks `End Call for All`                                   | `POST /api/meetings/:id/end` transitions status to `ended`; re-joining returns `410 Gone`                     |

### D. Recording & Convex File Storage

| ID     | Scenario            | Steps                                             | Expected Result                                                                                                                 |
| ------ | ------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| REC-01 | Record & playback   | Host clicks `Rec` → wait 5s → click `Stop Rec`    | Status shows `Saving...`; uploads clean `video/webm` or `audio/webm` to Convex Storage; card appears on `/recordings` and plays |
| REC-02 | Muted mic privacy   | Mute mic, start recording with camera on          | Recording does not capture muted local microphone                                                                               |
| REC-03 | Disconnect cleanup  | Start recording, then click `Leave` or disconnect | Recorder and owned media tracks stop immediately without leaking mic indicator                                                  |
| REC-04 | Non-host protection | Non-host sends `POST /api/meetings/:id/recording` | Rejected with `403 Forbidden` before Convex generates an upload URL                                                             |

---

## 3. Security & Non-Functional Verification

1. **PBAC & IDOR**: Unauthenticated calls to `/api/meetings*` and `/api/livekit/token` return `401`; non-host mutations (`end`, `recording`) return `403`.
2. **Rate Limiting**: Exceeding route quotas returns `429 Too Many Requests` with `Retry-After` header.
3. **AI Bot Guard**: Requests with `User-Agent: GPTBot` or `ClaudeBot` to `/api/*` return `403 Forbidden`.
4. **OWASP Headers**: Verify `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `Permissions-Policy` on document responses.
5. **Secret Hygiene**: Confirm `.env`, `.env.local`, and `.env.production` are untracked (`git status`) and `CONVEX_SERVER_SECRET` matches `NUXT_CONVEX_SERVER_SECRET`.

---

## 4. Defect Severity & Merge Policy

| Severity    | Definition                                                                                          | Merge Policy                              |
| ----------- | --------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `[Blocker]` | Crash, auth/security bypass, data loss, broken core call/recording flow, or failing build/typecheck | **Blocks merge** — must fix and re-test   |
| `[High]`    | Major feature broken with workaround, state desync, or unhandled runtime error                      | **Blocks merge** unless explicitly waived |
| `[Medium]`  | Minor UX/layout glitch, non-critical edge case                                                      | Fix in current PR or log follow-up issue  |
| `[Low]`     | Cosmetic polish, copy tweak, refactor suggestion                                                    | Non-blocking                              |

### Standard Bug Report Format

```text
Title: [<Severity>] <Module>: <Concise symptom>
Environment: <Browser / OS / Commit SHA>
Steps to Reproduce: 1. ... 2. ... 3. ...
Actual Result: <Observed behavior + console/network status>
Expected Result: <Expected behavior>
Evidence: <Screenshot / server log>
```

---

## 5. PR Release Sign-Off Checklist

- [ ] All Automated Quality Gates (`env:validate`, `format:check`, `typecheck`, Convex `tsc`, `test`, `build`, `security:audit`) passed
- [ ] All affected Functional Test Matrix IDs verified in browser
- [ ] Security & Secret Hygiene checks passed (`git status` clean of `.env*` secrets)
- [ ] Zero open `[Blocker]` or `[High]` defects
