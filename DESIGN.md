---
name: DC Power Uganda
description: Solar equipment shop for Ugandan households. Logo blue, sun yellow, navy ink on white, system sans.
colors:
  dc-blue: "#036bb3"
  dc-blue-strong: "#02588f"
  dc-blue-deep: "#023d66"
  dc-blue-tint: "#e7f1f9"
  sky: "#0188cc"
  sun: "#fdc62f"
  sun-strong: "#fbb339"
  sun-tint: "#fff5d6"
  navy-ink: "#0b1e33"
  muted-ink: "#4a5d73"
  line: "#dce4ec"
  hairline: "#e6edf3"
  chip-line: "#c9d6e3"
  paper: "#ffffff"
  wash: "#f3f6fa"
  secondary-wash: "#edf2f7"
  success: "#17803d"
  warning: "#ee8a2b"
  warning-ink: "#8a4b0f"
  destructive: "#c2412d"
typography:
  display:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(2.5rem, 5.1vw, 4.4rem)"
    fontWeight: 760
    lineHeight: 1.02
    letterSpacing: "-0.038em"
  headline-page:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(2rem, 4.4vw, 3.25rem)"
    fontWeight: 700
    lineHeight: 1.04
    letterSpacing: "-0.04em"
  headline-gallery:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(1.875rem, 4.2vw, 2.75rem)"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  headline-section:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(1.75rem, 3.2vw, 2.5rem)"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.035em"
  title:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "20px"
    fontWeight: 750
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  body:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  body-small:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.2
  price:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 750
    lineHeight: 1.3
    fontFeature: "tnum"
  mono:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "12.5px"
    fontWeight: 400
rounded:
  label: "8px"
  thumb: "10px"
  frame: "14px"
  tile: "20px"
  card: "1.35rem"
  panel: "28px"
  dialog: "32px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "28px"
  gutter: "24px"
  gutter-phone: "16px"
  section: "clamp(56px, 8vw, 96px)"
components:
  button-primary:
    backgroundColor: "{colors.dc-blue}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.dc-blue-strong}"
  button-primary-large:
    backgroundColor: "{colors.dc-blue}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "0 28px"
    height: "52px"
  button-sun:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.navy-ink}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "44px"
  button-sun-hover:
    backgroundColor: "{colors.sun-strong}"
  button-ink:
    backgroundColor: "{colors.navy-ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "44px"
  button-quiet:
    backgroundColor: "{colors.wash}"
    textColor: "{colors.navy-ink}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "44px"
  button-quiet-hover:
    backgroundColor: "{colors.secondary-wash}"
  chip-filter:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.navy-ink}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "36px"
  chip-filter-active:
    backgroundColor: "{colors.navy-ink}"
    textColor: "{colors.paper}"
  input-field:
    backgroundColor: "{colors.wash}"
    textColor: "{colors.navy-ink}"
    rounded: "{rounded.frame}"
    padding: "0 16px"
    height: "48px"
  input-search:
    backgroundColor: "{colors.wash}"
    textColor: "{colors.navy-ink}"
    rounded: "{rounded.pill}"
    padding: "0 52px 0 20px"
    height: "44px"
  frame:
    backgroundColor: "{colors.wash}"
    rounded: "{rounded.frame}"
  frame-label:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.navy-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.label}"
    padding: "5px 10px"
  kit-row-thumb:
    backgroundColor: "{colors.wash}"
    rounded: "{rounded.thumb}"
    size: "44px"
  product-card:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.card}"
  detail-block:
    backgroundColor: "{colors.wash}"
    rounded: "{rounded.panel}"
    padding: "clamp(22px, 3vw, 32px)"
  footer-cta:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.navy-ink}"
    rounded: "{rounded.panel}"
    padding: "clamp(28px, 4vw, 44px)"
  play-disc:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.navy-ink}"
    rounded: "{rounded.pill}"
    size: "60px"
---

# Design System: DC Power Uganda

## Overview

**Creative North Star: "Blue Panel, Warm Light"**

The system is the logo laid out as an interface. DC blue does the work: links, primary actions, the active state, the home hero field. The sun yellow is the warm exception. It is the one call to action that matters on a page, the cart count, the selection highlight, the light in an after-dark photo and the video play disc. Everything else is navy ink on white or on a cool wash (#f3f6fa), held together by hairlines and soft rings rather than borders. The look is clean retail, not industrial-tech. The earlier green palette is retired.

The site is built for mid-range Android phones on metered data, and the visual system shows it. Type is the system sans, deliberately: no web font download, only weight and tracking for character. Depth comes from 1px rings and soft drop shadows with a negative spread, never from blur or glass. Imagery is real product photography or real installation photos. Until those exist, development builds show CSS-drawn placeholders tagged "Sample". The only illustration is the product art fallback icon, the home hero's exploded solar panel and the faint solar cells on the staff sign-in's blue panel.

Each surface has its own density. The home page persuades (a blue hero field, an exploded-panel animation, category tiles). The gallery is an experience page (white ground, frames as large as the screen allows, the after-dark frame as its signature moment). Product, cart, checkout and documents are operate or read pages (wash panels, tabular prices, explicit stock dots). The admin console is shadcn on the same tokens.

**Key Characteristics:**
- Blue carries the interface. Yellow appears once or twice per screen, as fill only.
- Navy ink (#0b1e33), never pure black, for text, dark buttons and the active chip.
- Rounded shapes everywhere: pill controls, 14px frames and inputs, 20 to 32px panels.
- A 1px navy ring (7% opacity) instead of borders. Shadows are soft, negative-spread, and tinted navy, or tinted the colour of the button that casts them.
- System sans, set heavy (700 to 800) and tight (-0.03 to -0.04em) for headings.
- Prices are always tabular figures, set in UGX.

## Colors

A two-colour brand palette taken from the logo, set on white and a cool blue-grey wash, with navy ink in place of black.

### Primary
- **DC Blue** (dc-blue): links, primary buttons, focus outlines, caret and accent-color, the active progress dot, the search submit, the home hero field. White on it passes at 5.6:1.
- **Pressed Blue** (dc-blue-strong): hover state for blue buttons and links, and the text colour of the active sidebar item.
- **Deep Blue** (dc-blue-deep): text on blue-tint surfaces (the shadcn accent-foreground).
- **Blue Tint** (dc-blue-tint): the advice panel background, the category icon well, hover rows in search suggestions, the active sidebar item.
- **Sky** (sky): a third chart colour. It has no storefront role yet.

### Secondary
- **Sun Yellow** (sun): the footer call-to-action band, the `--light` button, the cart count, the sale badge, the hero headline accent line on blue, the trust bullets in the hero, the text-selection highlight, the light in the after-dark frame and the video play disc. On white it is a fill only (1.6:1). Ink on sun is 10.7:1.
- **Deep Sun** (sun-strong): hover for sun buttons.
- **Sun Tint** (sun-tint): notice banners (with warning-ink text), such as the development-sample notice.

### Neutral
- **Navy Ink** (navy-ink): all body and heading text, the utility bar, the `--ink` button, the active filter chip and current pagination page, the video screen behind posters.
- **Muted Ink** (muted-ink): ledes, metadata, captions, footer links, the "each" line under prices. It passes at 6.8:1 on white. It darkens to #33475c under `prefers-contrast: more`.
- **Line** (line): the header underline, footer CTA ring on gallery pages, help-band dividers.
- **Hairline** (hairline): dividers between kit rows and doc-list rows.
- **Chip Line** (chip-line): the 1px inset ring on inactive filter chips and the inactive progress dashes.
- **Paper** (paper) and **Wash** (wash): white is the ground. Wash is the second surface: muted sections, the help band, the footer, detail panels, inputs at rest, frame and thumbnail backgrounds.
- **Secondary Wash** (secondary-wash): hover for quiet buttons and pagination.
- **Status:** success (in-stock dot), warning (pre-order and low-stock dot), warning-ink (text on sun-tint), destructive (invalid input ring, destructive admin actions).

### Named Rules
**The Sun Is a Light Rule.** Yellow is a fill or a light source, never text on white. Use it for no more than one primary action per screen (the footer band, a hero button), for small counters and badges, and for light inside imagery. On a blue field it may set large display type, as the hero's accent line does.

**The No Black Rule.** Dark means navy ink (#0b1e33). Dark hover goes to #16304d. No #000 text or fills.

## Typography

**Display Font:** system-ui (with -apple-system, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif)
**Body Font:** the same stack
**Mono Font:** ui-monospace (with SFMono-Regular, Menlo, monospace), at 12.5px, used only for reference codes such as the mobile money payment reference on the order page. Figures elsewhere use `font-variant-numeric: tabular-nums`.

**Character:** a single native sans. Heavy weights and negative tracking give the headings their character. Body text stays at 400 weight, 16px, line-height 1.5. This keeps the type cost at zero bytes, as the phone budget requires.

### Hierarchy
- **Display** (760, clamp(2.5rem, 5.1vw, 4.4rem), 1.02, -0.038em): home hero headline only, white on blue. Its second line is set in sun yellow at weight 520.
- **Headline** (700, clamp(2rem, 4.4vw, 3.25rem), 1.04, -0.04em): page titles on the shop, search, checkout and info pages. The product title is 700 at clamp(1.75rem, 3.4vw, 2.6rem) with -0.03em tracking. The gallery h1 and the entry-page title are heavier: 800 at clamp(1.875rem, 4.2vw, 2.75rem) with -0.03em.
- **Section headline** (700, clamp(1.75rem, 3.2vw, 2.5rem), 1.08, -0.035em): section headings such as "Shop by category" and "Recently added". The footer CTA heading is 700 at clamp(1.5rem, 2.6vw, 2rem).
- **Title** (700 to 780, 17 to 24px, -0.01 to -0.02em): panel headings (20px/700), help-band headings and gallery titles (20px/750), installation titles (19px/780, rising to 24px on desktop), tile captions (17px/750).
- **Body** (400, 16px, 1.5): running text. Ledes are 15 to 17px in muted ink with a 60ch limit. Entry stories are 16px/1.65 at 66ch.
- **Label** (600, 13 to 14px): buttons (15px/600, -0.01em), chips, category nav, header actions, form labels. Frame stage pills are 13px/750.
- **Price** (750 to 800, tabular): kit-row line totals (14px/750), kit totals (18px/800), product-card prices (15 to 17px/700).

### Named Rules
**The Heavy and Tight Rule.** Headings use weights 700 to 800 with -0.03 to -0.04em tracking and `text-wrap: balance`. Text that is not a heading stays at weight 400 to 650.

**The Tabular Money Rule.** Every UGX amount, quantity and count uses tabular figures.

## Layout

The container is `min(1220px, 100% - 48px)`, which gives a 24px gutter. Gallery strips and story bodies narrow it to 16px at 720px and below. Sections breathe at clamp(56px, 8vw, 96px) of block padding. Two plain sections in a row drop the second one's top padding, so the rhythm stays even. Muted sections switch to the wash ground instead of adding a divider.

Breakpoints actually used: 1024px (cart, checkout and order become one column), 900px (gallery desktop grid; catalogue sidebar collapses), 720px (phone tightening), 600px (chip counts hidden).

Grids are auto-fill: products at minmax(240px, 1fr) with 20px gaps, categories at minmax(196px, 1fr) with 12px gaps, gallery tiles at minmax(280px, 1fr), video tiles at minmax(360px, 1fr). The catalogue uses a 220px sticky sidebar beside the results. The help band is three plain columns separated by 1px lines, without cards.

Gallery stories: on phones, frames are a horizontal scroll-snap strip (each `min(300px, 80vw)`, 8px gap) with the next frame peeking in. From 900px they become a 3-column grid with 12px gaps. A story with one or two frames keeps the frames at one third of the row each, and its facts move into the free columns. Facts and kit sit in two columns (1fr and 1.1fr, 48px gap) beneath three frames.

The header is sticky: a 34px navy utility bar, a 68px main row (logo, search, actions), then a horizontally scrolling category row that fades out at its right edge.

## Elevation & Depth

The system is mostly flat with soft lift. Surfaces sit on a 1px navy ring at 7% opacity (`--surface-ring`) or on the wash colour, not on borders. Shadows are soft drop shadows with a negative spread, offset down the y-axis and tinted navy (rgb 11 30 51). Buttons cast a shadow tinted their own colour. No blur, glass or backdrop-filter anywhere.

### Shadow Vocabulary
- **Surface ring** (`box-shadow: 0 0 0 1px rgb(11 30 51 / 0.07)`): resting edge of white cards, tiles, checkout fieldsets, and chip-list items. 45% opacity under `prefers-contrast: more`.
- **Soft** (`box-shadow: 0 10px 30px -18px rgb(11 30 51 / 0.35)`): category tile hover, together with a blue ring at 35%.
- **Card hover** (`box-shadow: 0 22px 44px -22px rgb(11 30 51 / 0.38)`): product card hover with a 2px lift.
- **Float** (`box-shadow: 0 24px 48px -28px rgb(11 30 51 / 0.45)`): floating panels. Search suggestions use `0 28px 60px -24px` and the customer sign-in card uses `0 40px 80px -40px`, both navy at 45%.
- **Blue button** (`box-shadow: 0 8px 20px -10px rgb(3 107 179 / 0.75)`), **Sun button** (`0 10px 24px -12px rgb(253 198 47 / 0.7)`), **Ink button** (`0 10px 22px -12px rgb(11 30 51 / 0.7)`): each button glows in its own colour.
- **Play disc** (`box-shadow: 0 6px 18px rgb(11 30 51 / 0.35)`): lifts the disc off any poster.
- **Focus glow** (`box-shadow: inset 0 0 0 1px rgb(3 107 179 / 0.5), 0 0 0 4px rgb(3 107 179 / 0.12)`): focused search and form inputs.

### Named Rules
**The Ring Not Border Rule.** Edges are drawn with an inset or outer 1px box-shadow ring, not with `border`. The only real borders are hairline dividers (kit rows, doc lists, help band, footer).

**The Soft Lift Rule.** Shadows are soft, negative-spread and tinted navy (or tinted the button's own colour). No hard offset shadows with zero blur, and no glows on surfaces that do nothing.

## Shapes

Everything is rounded, and the radius grows with the size of the surface. Controls are full pills (999px): buttons, chips, the search field, header actions, category nav links, pagination, stock and badge pills. Content images (gallery frames, video screens, inputs, search-result rows) use 14px. Small square wells use 10 to 12px: kit thumbnails, category icon wells, notices. Tiles and empty states use 20px. Product cards use 1.35rem, the Tailwind 2xl step derived from the 0.75rem shadcn radius. Large panels use 28px: detail blocks, checkout fieldsets, the footer CTA. The customer sign-in card uses 32px. Labels on top of imagery are small 8px rounded rectangles, not pills. Circles are kept for the play disc, the add-to-cart button and status dots. Gallery frames are 6:5 on phones, 4:3 on desktop and in tiles, and video screens are 16:9. Photos crop from a point 20% below the top, because most staff photos are portrait phone shots. That keeps heads, wall-mounted equipment and the tops of poles in view.

## Components

### Buttons
Rounded, pressable, and sure of themselves.
- **Shape:** full pill (999px). 44px tall by default, 52px for the large size. Text is 15px/600 with -0.01em tracking, and an 18px lucide icon after it.
- **Primary:** DC blue with white text and the blue button shadow. Hover goes to pressed blue.
- **Sun (`--light`):** sun fill with ink text. Use it for the single highest-value action on a blue or ink field, such as the hero's "Shop solar panels".
- **Ink:** navy fill with white text. This is the footer CTA button on the sun band. On gallery pages that band turns white and the button becomes blue.
- **Quiet:** wash fill with an 8% navy inset ring, ink text. Hover goes to secondary wash.
- **Outline ink / outline light:** a 1.5px navy ring on light grounds, or a 30% white ring with 8% white fill on blue grounds (the hero's "Get expert advice").
- **States:** `:active` scales to 0.97 over 120ms with ease-out (0.22, 1, 0.36, 1). Disabled uses the muted fill with no shadow. Focus is a 2px outline offset by 2px, in blue on light grounds and in sun or ink on coloured fields.
- **Text link:** blue 15px/600 with a trailing arrow that moves 3px on hover. The underline appears only on hover.

### Chips
- **Filter chips (gallery):** 36px tall pills, 12px padding, a 1px chip-line inset ring, ink text at 14px/600 and a muted tabular count. Hover adds the wash fill. The active chip is solid navy with white text. Chips wrap instead of scrolling, and counts are hidden at 600px and below.
- **Category nav:** 34px pills, muted ink at 13px/600, with no ring. Hover adds 5% navy fill. The row scrolls sideways.
- **Sort links:** pills inside a wash track. The active one is white with the surface ring.
- **Spec chips (product card):** 6px-radius muted rectangles at 11px.

### Cards / Containers
- **Product card:** white, 1.35rem radius, surface ring. The media area is a 4:3 wash gradient, with the product image multiplied onto it. Top-left badges are an ink "Featured" pill and a sun discount pill. A white stock pill with a coloured dot sits at the bottom left. Name 15px/600, brand and SKU in muted ink, tabular price, and a 44px blue circular add button (or a muted arrow circle when the product cannot be bought). Hover lifts 2px with the card-hover shadow.
- **Category tile:** white, 20px radius, surface ring, a blue-tint 44px icon well, and a bottom-right arrow that moves on hover.
- **Detail block:** a wash panel with a 28px radius, clamp(22px, 3vw, 32px) padding and a 20px/700 heading. The accent variant uses blue tint.
- **Sign-in card (customer account):** white, 32px radius, max 420px wide, the float shadow, and the logo at the top. Staff sign in on a split page instead; see Admin.
- **Help band:** no cards. Three columns on the wash ground, divided by 1px lines.

### Inputs / Fields
- **Style:** 48px tall, 14px radius, wash fill, an 8% navy inset ring, 16px text (so phones do not zoom).
- **Focus:** the fill turns white, the ring turns blue at 60%, and a 4px blue halo at 12% appears.
- **Error:** the ring turns destructive at 60% with a 4px halo at 10%, triggered by `:user-invalid`.
- **Search:** a 44px pill with a 5% navy fill and a 36px blue circular submit button inside it at the right.

### Navigation
The sticky white header has a 1px line underneath. The navy utility bar above it uses 12px white text at 86%. Header actions (Gallery, Account, Cart) are 44px pills with an 18px stroked icon and 14px/600 label. The cart count is a sun pill with 11px/800 ink figures. On phones the search drops to its own row beneath the logo. Breadcrumbs are 13px muted text with 14px chevrons, and the current page is in ink. The footer sits on the wash ground with 13px/700 column headings and 14px muted links that turn blue on hover.

### Installation Story (signature)
Three frames (Before / Installed / After dark), each with a 14px corner and a white 8px-radius stage label at the bottom left (13px/750 ink). On phones they sit in a scroll-snap strip with 22×4px progress dashes underneath. The blue dash is driven by `scroll-timeline` where the browser supports it. Below the frames: the title (19 to 24px/780), meta in muted ink ("area · size"), and a "Runs …" line with the lead word in 750. Then the kit list. Each row is a 44px wash thumbnail, then the product name (clamped to two lines, full name on hover) over "×N in this system", then the tabular line total on the right, with "UGX X each" beneath it when the quantity is above 1. Rows are separated by hairlines. A kit total in 18px/800 ("On request" when nothing in the kit has a price) and a large blue "Add this kit to cart" button close the list.

**After-dark warm-up.** The night frame starts at `brightness(.62) saturate(.45)` and ends on the photo as shot. In the phone strip it is driven by an inline view-timeline (entry 25% to 100%). On desktop it follows a block view-timeline (entry 0% to cover 40%). Frames that load already in view (the first story on the list, or the story on an entry page) warm once, over 1.2s with a 0.3s delay. There is no animation under `prefers-reduced-motion`, and none where view timelines are unsupported.

### Video Tile
A navy 16:9 screen with a 14px radius, poster image, and a centred 60px sun play disc holding an ink play icon. The disc scales to 1.06 on hover and 0.96 on press. Nothing heavy loads until the user presses play.

### Home Hero
A full-bleed DC blue field. The display headline is white with its last line in sun yellow, followed by a lede, a sun button, an outline-light button and a row of trust points with yellow dots. Beside it, a spring-driven exploded view of a solar panel, with callouts and an "Assemble the panel" control. Under reduced motion the stage does not animate.

### Admin (Operate)
Admin uses shadcn base-nova on Base UI with lucide icons, on the same token map: primary is DC blue, accent is blue tint, foreground is navy ink, ring is blue, radius is 0.75rem, and the sidebar is #f6f8fb. It inherits the palette but not the storefront's pill-and-ring component CSS.

**Staff sign-in** (`/admin/login`) is the console's front door, split in two the way the owner's reference is: the logo's blue field greets the team on the left, and the sign-in sits on white on the right. It says where signing in leads, so an ended session reads as a pause rather than a restart:
- From 768px the page is two columns, the blue panel narrower than the sign-in on tablets (1fr to 1.15fr) and wider from 1280px (1.35fr to 1fr). Below 768px there is only the sign-in, on white. Where the white side meets the blue it casts a soft navy shadow (`-16px 0 40px -28px rgb(2 30 60 / 0.4)`).
- The blue panel is the home hero's flat DC blue field. Top left, the white DC mark (`public/brand/mark-white.webp`, 44px tall, 56px from 1280px), cut from the app icon's white mark (`public/brand/icon-512.png`) with its blue removed. In the middle, the hero's display type at clamp(2.25rem, 11.4cqi, 4.4rem), sized to the panel rather than the window: "Hello," in white at 760 over "DC Power team." in sun yellow at 520. Under it an 18px line at 90% white: "Manage products, stock, orders and the gallery for the DC Power online shop." At the bottom, 14px at 90% white: "Staff accounts are set up by the shop manager." No slogans or sales lines. A faint field of monocrystalline solar cells (cut-corner squares with three busbars, white strokes at 16%) gathers in the far corner and fades out before the text. It is inline SVG, not an image.
- The panel's top padding matches the sign-in's, so the mark and the sidebar's lockup (the logo as a link to the shop, then "Shop admin" in 14px/600 muted ink after a divider) share a top edge. The sign-in column is 380px wide and sits in the optical middle of its side; on phones it starts under the lockup.
- The heading is 32px/700, -0.035em (28px on phones), over a muted lead: "Welcome back" and "For DC Power staff. Shopping with us? Use the customer sign-in." on a first visit, "Sign in again" and "Your session has ended…" when a session ends, "You’re signed out" after signing out.
- When there is a page to go back to, a blue-tint row with 12px corners names it the way the sidebar does: the section's icon in a white 40px well with the surface ring, "You’ll go back to" in 13px, then "Orders › Order details" in 600.
- Fields and the submit are 48px with the console's `rounded-md` corners (9.6px). Fields keep ink text when invalid; the password field holds a Show/Hide button. The submit is a full-width blue button at 16px/600, labelled "Sign in and go back" when there is a page to return to. Under it, centred, "Forgot your password?" in ink over "Ask the shop manager to reset it." in muted ink.
- Errors are borderless tinted Alerts at the top of the form: danger (8% destructive) for a locked email, warning (sun tint, warning ink) when the shop system does not respond. A wrong email or password marks both fields instead.

## Do's and Don'ts

### Do:
- **Do** use DC blue (#036bb3) for every link, primary action, focus outline and active indicator.
- **Do** keep sun yellow (#fdc62f) to fills, counters, light in imagery and one hero-level action per screen, always with navy ink text.
- **Do** draw edges with the 1px surface ring (`0 0 0 1px rgb(11 30 51 / 0.07)`) and separate list rows with hairlines (#e6edf3).
- **Do** set headings at weight 700 to 800 with -0.03 to -0.04em tracking in the system sans, and set every price in tabular figures.
- **Do** make every tap target at least 44px (buttons, header actions, kit thumbnails, add-to-cart circles). Gallery filter chips are 36px, the one exception.
- **Do** use lucide icons, inlined at 16 to 24px with stroke widths of 1.75 to 2.25.
- **Do** give every motion a reduced-motion fallback, and press feedback (scale 0.97) on `:active`.
- **Do** label development placeholders "Sample" with the white top-left tag, and keep them out of production.

### Don't:
- **Don't** add eyebrow or kicker labels above headings.
- **Don't** use Unicode glyphs (arrows, checks, stars, bullets) as icons. Use lucide SVGs or CSS dots.
- **Don't** use glass, backdrop blur or translucent frosted panels as decoration.
- **Don't** use hard offset shadows with zero blur, or pure black text or fills.
- **Don't** set sun yellow text on white, or use yellow for links.
- **Don't** load a web font for display type. The system stack is deliberate.
- **Don't** bring back the retired green palette.
