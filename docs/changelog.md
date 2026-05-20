# Changelog

## 2026-05-20

### Homepage
- Keep single-entry homepage architecture (no new route split).
- Reordered homepage action cards to match final product decision:
  - Student entry first (top/left priority)
  - Teacher entry second (bottom/right)
- Kept existing typography, icon style, and color system unchanged.

### Documentation alignment
- Added a unified checkpoint document: `docs/checkpoint.md`.
- Added this changelog file for ongoing incremental updates.
- Added a fresh handoff note for this round: `docs/handoff-2026-05-20-home-order.md`.
- Appended latest execution checkpoint into `WORK-MAP.md` for continuity across Codex/Claude sessions.

### Verification
- `npm run lint`
- `npm run build`
- Manual route checks: `/`, `/student/join`, `/teacher/login`, `/teacher/dashboard`

### 2026-05-20 (late)
- Added stable phone-test entry with Tailscale Funnel: `:9444` -> `localhost:3000`.
- Fixed AuthJS callback URL from `localhost` to funnel HTTPS host for mobile login flow.

### 2026-05-20 (Claude Code session — infra)
- Replaced `nohup dev` with **pm2** production process manager.
- Production build: `npm run build` (24 routes, Next.js 16.2.6 Turbopack).
- Server listens on `*:3000` (all interfaces) for LAN access.
- pm2 config saved for process persistence.
