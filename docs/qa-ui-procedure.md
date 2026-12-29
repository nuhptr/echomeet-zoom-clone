# VelaMeet — UI Quality Assurance (UI QA) Procedure

This document establishes the visual, interaction, responsive, and accessibility QA standard for **VelaMeet**, anchored to the **AlignUI 2.0 — Cryptocurrency** design reference (light neutral dashboard + cinema-dark active call room).

---

## 1. Design System & Token Fidelity Audit

Verify against [`app/styles/globals.css`](../app/styles/globals.css) and [`app/styles/utilities.css`](../app/styles/utilities.css):

| Check             | Specification                                                                                                         | Failure Signal                                                         |
| ----------------- | --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Surface & Borders | `#ffffff` canvas/cards, `#f7f7f7` pills/table headers, `1px solid #ebebeb` hairline borders                           | Heavy drop shadows, mismatched greys, or double borders                |
| Brand Accent      | Emerald `#1fc16b` (`#17a359` hover) for primary CTAs, active underlines, and live badges                              | Leftover blue `#0e78f9` / `#335cff` or unstyled defaults               |
| Dark Room Scope   | `.vela-room-theme` (`#0e121b`) applies **only** inside active live calls                                              | Dark background leaking into Pre-Join Lobby or Auth pages              |
| Typography        | `SF Pro` (Apple) / `Inter Variable` (fallback) for UI; `SF Mono` + `tabular-nums` for Room IDs, clocks, counts, dates | Jittering clock digits, proportional Room IDs, or fallback Times/Arial |
| Iconography       | Consistent Lucide icons (`size-3.5` to `size-5`), aligned baselines                                                   | Stretched SVGs, mixed icon packs, or misaligned icon+text              |

---

## 2. Screen-by-Screen UI Inspection Matrix

| Screen             | Route                                   | Key Visual Checks                                                                                                                                                                                                            |
| ------------------ | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dashboard Overview | `/`                                     | Dismissible announcement bar; horizontal top navbar with search pill (`/`) and personal handle; 2-column split card (Hero Chart left + Quick Panel right); Compact/Detailed table below                                      |
| Meeting Catalogs   | `/upcoming`, `/previous`, `/recordings` | Page header with mono count badge; 3-column card grid on desktop; pill status badges; clean dashed empty state and pulse loading skeletons                                                                                   |
| Personal Room      | `/personal-room`                        | 2-column split card matching Overview; `ALWAYS READY` badge; long Room ID/URL wraps cleanly (`break-all`); `Copied` state swaps icon to emerald check                                                                        |
| Auth Screens       | `/sign-in`, `/sign-up`                  | Light AlignUI auth layout with top brand bar and minimal footer; Clerk primary button rendered in `#1fc16b` emerald                                                                                                          |
| Pre-Join Lobby     | `/meeting/[id]` (setup)                 | Light 2-column split card; 16:9 dark preview stage with floating glass Mic/Cam pill dock; right status summary (`Room ID`, `Microphone`, `Camera`) + emerald pill CTA                                                        |
| Live Video Room    | `/meeting/[id]` (active)                | Cinema-dark canvas; responsive video gallery; floating error banner above controls; dynamic layout icon (`LayoutGrid` / `PanelLeft` / `PanelRight`) **hidden when 1 participant**; `Rec` / `Stop Rec` / `Saving...` feedback |

---

## 3. Responsive Breakpoint Matrix

Test every screen at all 4 viewports with DevTools (zero horizontal page overflow `scrollWidth <= clientWidth`):

| Viewport            | Size         | Mandatory Checks                                                                                                                                                             |
| ------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mobile              | `390 × 844`  | Desktop nav hidden; hamburger opens mobile drawer; split cards stack cleanly to 1 column; meetings table scrolls horizontally inside its wrapper; room controls wrap cleanly |
| Tablet              | `768 × 1024` | Top horizontal nav visible; catalog grids render 2 columns; Pre-Join Lobby stacks cleanly without clipped controls                                                           |
| Laptop              | `1280 × 800` | Full 12-column split cards (`8 + 4` / `7 + 5`) visible above the fold; search pill centered in navbar                                                                        |
| Desktop (Figma Ref) | `1440 × 900` | Matches `max-container` (`1360px`) alignment; balanced whitespace; no overly wide stretched cards                                                                            |

---

## 4. Interactive States & Micro-Interactions

Every interactive element must have clean, intentional visual feedback across all states:

- **Default / Hover / Active**: Crisp border or background shift (`transition-colors`), `cursor-pointer` on all clickable buttons.
- **Focus-Visible**: Clear keyboard focus ring (`focus-visible:outline-2`) for keyboard users.
- **Disabled / Submitting**: `disabled:opacity-60`, button label updates (`Connecting...`, `Working...`, `Saving...`), prevents duplicate clicks.
- **Empty & Loading States**: Skeleton placeholders during fetch; helpful empty-state message with clear next action when 0 items exist.
- **Error & Confirmation Feedback**: Actionable red error message inside modals/lobby/live room; 2-second emerald confirmation on copy actions.
- **Dialogs & Drawers**: Close on backdrop click, close button, and `Escape` key without leaving scroll locks behind.

---

## 5. Accessibility (WCAG 2.1 AA) & Visual Stability

1. **Color Contrast**: Primary text `#171717` on `#ffffff` (≥ 15:1), muted text `#5c5c5c` on `#ffffff` (≥ 6.5:1), white text on emerald `#1fc16b` / danger `#fb3748` buttons.
2. **Accessible Naming**: Every icon-only button (`Mic`, `Camera`, `Screen Share`, `Close`, `Copy`, `Layout`, `Menu`) has a descriptive `aria-label` or `title`.
3. **Semantic Landmarks**: Proper `<header>`, `<nav aria-label="...">`, `<main>`, `<aside>`, `<table/thead/tbody>`, and `role="dialog" aria-modal="true"` on modals.
4. **Zero Layout Shift (CLS)**: Live clock uses `tabular-nums`; video tiles enforce `aspect-video` / `min-h-0 flex-1`; loading skeletons match final card height.

---

## 6. UI Defect Severity & Sign-Off Checklist

| Severity       | Definition                                                                                                   | Merge Policy           |
| -------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------- |
| `[UI-Blocker]` | Unreadable text/contrast failure, broken layout/overlap, unclickable CTA, or clipped modal on mobile/desktop | **Blocks merge**       |
| `[UI-Major]`   | Missing responsive breakpoint handling, broken dark/light theme boundary, missing loading/error state        | **Blocks merge**       |
| `[UI-Minor]`   | Spacing misalignment, inconsistent radius/border, missing hover/focus transition                             | Fix in PR or follow-up |
| `[UI-Polish]`  | Micro-copy refinement, subtle animation/icon enhancement                                                     | Non-blocking           |

### UI QA Sign-Off

- [ ] Design tokens, typography (`SF Pro` / `Inter Variable` + `SF Mono`), and `#1fc16b` accent verified
- [ ] All 6 core screens checked across `390px`, `768px`, `1280px`, and `1440px` viewports
- [ ] All interactive states (hover, focus, disabled, loading, empty, error) verified
- [ ] Accessibility (`aria-label`, keyboard Escape/Tab, contrast) verified with zero `[UI-Blocker]` or `[UI-Major]` issues
