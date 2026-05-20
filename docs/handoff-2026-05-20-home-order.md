# Handoff - 2026-05-20 (Homepage Order + Doc Alignment)

## What was changed
1. Homepage card order adjusted by product request:
   - Student entry is now the first card.
   - Teacher entry is now the second card.
2. Entry page remains unified (`/`), no split landing pages were introduced.
3. Existing style language (font, icon style, lime-green system) remains unchanged.

## Why
- Product direction is to prioritize student path discovery while keeping teacher access in the same entry page.

## Files touched
- `src/app/page.tsx`
- `docs/changelog.md`
- `docs/checkpoint.md`
- `WORK-MAP.md`

## What to verify manually
1. Homepage first visible action card is Student.
2. Student card links to `/student/join`.
3. Teacher card links to `/teacher/login`.
4. Mobile first screen still readable and clickable.

## Suggested next checks before any release
1. Re-run full auth regression for teacher/student login flow.
2. Test on one iPhone and one Android browser for tap target spacing.
3. Confirm production `AUTH_URL/NEXTAUTH_URL` and callback behavior.

## Late-night connectivity/auth fix
- Public test URL changed to:
  - `https://yuans-mac-mini.tail558744.ts.net:9444/`
- Auth callback mismatch fixed (previously localhost cookie on funnel access).
- Env synced for funnel login flow:
  - `AUTH_URL`
  - `NEXTAUTH_URL`
  - `AUTH_TRUST_HOST`
