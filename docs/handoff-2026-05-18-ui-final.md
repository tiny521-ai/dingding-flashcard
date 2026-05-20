# Handoff - 2026-05-18 UI Final

## Final decisions confirmed by user
- Keep current homepage structure and visual style.
- English style: keep the previously approved rounded English look.
- Chinese: no font-family swap; only increase perceived weight (global `body` now `font-weight: 600`).
- Keep student same-name rejoin behavior: reuse existing student account, do not create duplicates.

## Core changed files
- `src/app/page.tsx`
  - Homepage layout, icon treatment, section order updated.
  - English-only labels locked with `font-en` utility.
- `src/app/globals.css`
  - Global style tokens and component feel updated.
  - Body font strategy now English-only chain.
  - `body { font-weight: 600; }` for thicker Chinese appearance.
  - `.font-en` utility for stable English rendering.
- `src/app/layout.tsx`
  - Font loader setup and viewport export corrected for Next.js 16.
- `src/app/(auth)/student/join/page.tsx`
  - Updated UI style and messaging alignment.
- `src/app/api/classes/validate-join/route.ts`
  - Existing same-name student returns `valid: true` and rejoin message.
- `src/auth.ts`
  - Student authorize flow reuses existing same-name student first; capacity check only for new students.
- `src/proxy.ts`
  - Public route list kept clean (temporary font lab route removed).

## Runtime notes
- Mac mini dev process has occasional memory pressure under Turbopack.
- Stable local preview command used during this handoff:
  - `NODE_OPTIONS="--max-old-space-size=12288" npm run dev -- --webpack --hostname 0.0.0.0 --port 3000`

## Pre-upload checklist
1. Confirm homepage and `/student/join` visuals in browser.
2. Verify same-name student can re-enter without duplicate record.
3. Run lint/type/build once before push.
