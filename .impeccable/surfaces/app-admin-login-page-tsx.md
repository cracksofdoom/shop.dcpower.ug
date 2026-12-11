---
version: 1
slug: "app-admin-login-page-tsx"
primary_target: "app/admin/login/page.tsx"
related_targets: ["components/admin/client/login-form.tsx"]
---

# Admin sign-in

## Scope

`/admin/login`, the staff sign-in. Visitor mode: Operate.

## Audience, task and constraints

- DC Power staff. They sign in about once a day (sessions last 24 hours), on desktop and on phones.
- Task: sign in and land back on the page they were on when their session ended.
- No sales talk, promotions or slogans (owner, 2026-12-11).
- Forgotten password: "Ask the shop manager to reset it." (owner, 2026-12-11). The API has no password reset; accounts are created on the server.
- States: session ended, signed out, missing fields, wrong email or password, locked after 5 tries for up to 15 minutes, shop system not responding, signing in.

## Direction contract

THESIS: The staff sign-in is the console's front door: the centred card customers already know, wearing the console's own lockup, and naming where signing in leads, so an ended session is a pause, not a restart.

OWN-WORLD: The wash ground; a white 440px card with 28px corners, the surface ring and the sign-in float shadow; the sidebar's logo and "Shop admin" lockup; a navy ink heading at 28px/700; a blue-tint return row with the section's sidebar icon in a white well; shadcn fields at 48px; a full-width blue pill with the blue button shadow; a hairline above the help line.

STORY: Staff see at once that this is the shop admin, where signing in takes them, and why they were sent here. They sign in and land back where they were. A customer who wandered in finds their own account.

FIRST VIEWPORT: A card centred on the wash: the lockup, the heading and lead ("Sign in again" / "Your session has ended…"), the "You’ll go back to Orders › Order details" row when there is a page to return to, email, password with Show, the pill button, then "Forgot your password?" over "Ask the shop manager to reset it." On a first visit, "Shopping with us? Customer sign-in" sits under the card. Phones: the same card, 16px from the sides and 24px from the top.

FORM: "Front door". It replaces the two-column "Back to where you were" build (seed:b2ab3cdea284c0da), which the owner rejected on 2026-12-11 as still badly designed; that build's destination thread survives as the in-card return row. Designed against screenshots at 1440, 1366, 820, 390 and 360px wide, at the owner's request.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

None.
