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

THESIS: The staff sign-in is the console's front door, split the way the owner's reference is: the logo's blue field greets the team, the sign-in sits on white beside it and names where signing in leads, so an ended session is a pause, not a restart.

OWN-WORLD: The home hero's flat DC blue field, with a faint field of monocrystalline solar cells gathering in its far corner; the white DC mark cut from the app icon; the hero's display type, white over a sun-yellow line at 520; white paper for the sign-in with the sidebar's logo and "Shop admin" lockup; a navy 32px/700 heading; a blue-tint return row with the section's sidebar icon in a white well; shadcn fields and a full-width blue button at 48px with the console's rounded-md corners; a soft navy shadow where the white meets the blue.

STORY: Staff see at once that this is the shop admin, where signing in takes them, and why they were sent here. They sign in and land back where they were. A customer who wandered in finds their own account.

FIRST VIEWPORT: From 768px, two columns. Left: the white mark at the top, "Hello," over "DC Power team." in the middle with "Manage products, stock, orders and the gallery for the DC Power online shop.", and "Staff accounts are set up by the shop manager." at the bottom. Right: the lockup on the same top edge as the mark, then, in the optical middle, the heading and lead ("Welcome back" with the customer sign-in link, or "Sign in again" / "Your session has ended…"), the "You’ll go back to Orders › Order details" row when there is a page to return to, email, password with Show, the blue button, then "Forgot your password?" over "Ask the shop manager to reset it." Phones: the sign-in alone on white, under the lockup.

FORM: "Split front door". It replaces the centred "Front door" card: on 2026-12-11 the owner supplied a split-screen reference (brand panel left, form right) and asked for that structure with email and password only. Its social sign-in, sign-up pitch and emoji were left out. Designed against screenshots at 1440, 1366, 820, 390 and 360px wide, at the owner's request.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

None.
