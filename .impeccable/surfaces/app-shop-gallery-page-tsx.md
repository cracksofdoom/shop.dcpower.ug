---
version: 1
slug: "app-shop-gallery-page-tsx"
primary_target: "app/(shop)/gallery/page.tsx"
related_targets: ["app/(shop)/gallery/[view]/page.tsx"]
---

# Gallery surface brief

## Scope and mode
Route `/gallery` (installations, the default view), `/gallery/{products|videos|other}`, and entry pages `/gallery/{installations|products|other}/{slug}`. Mode: Experience. The work leads from the first viewport.

## Audience, job and constraints
- Households first, on mid-range Android phones over mobile data. Trade buyers come second.
- Job: see real systems DC Power's own staff installed, understand what each one powers, then shop the exact kit or talk to the team.
- Content: installation entries with ordered media. Each media item is tagged with a stage: before, installed, night or other. Entries also carry facts (area at town or district level, system size, date, what the system runs) and the products used (product ids with quantities). Product-media, video and other entries follow the installations.
- Media is managed in the admin console through proposed API routes; until they exist the page reads the local list.
- Constraints:
  - No fabricated work. Development sample entries are labelled "Sample" and never shown in production.
  - Every view works without JavaScript.
  - CLS is 0. Videos load nothing heavy until asked: a native video uses `preload="none"`, and a YouTube video shows a poster that opens YouTube unless the small client island upgrades it in place.

## Direction contract
THESIS: The gallery proves DC Power installs real systems by showing each installation as three frames: the bare site, the installed system, and the lights on after dark. The change is visible, not claimed. It refuses the category default of a mixed masonry wall of uncaptioned photos behind a lightbox.

OWN-WORLD:
- **Ground and ink:** white ground, navy ink `#0B1E33`.
- **Blue:** DC blue `#036BB3` for links, active controls and the active progress dot.
- **Sun yellow:** `#FDC62F` is reserved for the after-dark frame's light and the video play disc.
- **Frames:** 14px corners, each with a white label pill (Before / Installed / After dark) at the bottom left.
- **Kit rows:** a square thumbnail, the product name, "×qty in this system", and a tabular UGX price on the right, separated by hairlines `#E6EDF3`.
- **Type:** system sans; headings in weight 800 with -0.03em tracking; muted text `#4A5D73`.

STORY: A household sees a home like theirs before and after our team's work, learns what the system runs, and sees the exact products and prices inside it. Then they open a product, shop the kit, or contact the team.

FIRST VIEWPORT (phone, 390 x 844):
- **Header:** site header with the logo.
- **Heading:** h1 "Before and after" at 30px/800, with a one-line lede under it.
- **Filter chips:** links for Installations (active), Products, Videos and Other.
- **First installation, frame strip:** frames 300px wide that snap as you scroll sideways, with the next frame peeking in from the right.
- **Progress dots:** under the strip, tracking the frame in view.
- **Details:** the title with area and system size, then "Runs …", then the first two kit rows.
- **Primary action:** each kit row links to its product, and "Shop this system" follows the kit list.
- **Desktop:** the three frames sit side by side, with facts and kit in two columns beneath.
- **Signature interaction:** the swipeable strip. CSS scroll snap works without JavaScript. Where supported, scroll-driven CSS updates the dots, and night frames warm into the sun light as they enter.

FORM: "Before, after, after dark" was position 2 on the ordered list of seven structures in the re-rolled hand.
- The ordered list: job cards, before/after strips, area index, contact sheet, work diary, map of Uganda, products in the field.
- It was dealt as a second-round card and chosen by the owner.
- seed: seed:fa77ab65ff149fb0

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Memorable moment
The night frame: the same roof after dark, with the lights on.

## Unresolved
- Video hosting: YouTube links or uploaded files. The contract supports both.
- Real media from the owner.
