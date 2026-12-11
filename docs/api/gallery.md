# Gallery API

The Rust API serves the routes below. The shop's gallery (`/gallery`) reads the public list, and
the admin Gallery screen (`/admin/gallery`) reads and writes through the admin routes. Their types
come from `openapi.json` through `lib/api/schema.d.ts`: after the contract changes, update
`openapi.json`, run `npm run api:types`, and format the output with Prettier.

## What the gallery is

Proof of real work. Each entry is one of three kinds:

| `kind`         | What it is                                       | Shown at                          |
| -------------- | ------------------------------------------------ | --------------------------------- |
| `installation` | A job by our own staff: site, system, lights on  | `/gallery`, `/gallery/installations/{slug}` |
| `product`      | Product photos or demonstrations                 | `/gallery/products`, `/gallery/products/{slug}` |
| `other`        | Training, deliveries, events                     | `/gallery/other`, `/gallery/other/{slug}` |

`/gallery/videos` lists every entry that has a video, of any kind.

An installation tells its story in three photos, tagged by `stage`: `before` (the bare site),
`installed` (the finished system) and `night` (the lights on after dark). Extra photos use
`stage: "other"`. Each entry can also list the products used, which the shop shows with live
prices and a single "Add this kit to cart" button.

## Objects

### GalleryEntry

```json
{
  "id": "uuid",
  "slug": "home-system-mukono",
  "kind": "installation",
  "title": "Home system",
  "summary": "Panels on the back roof, battery and inverter in the store room.",
  "story": "Longer text. Blank lines separate paragraphs.",
  "location": "Mukono",
  "system_size": "2.4 kW",
  "completed_on": "2026-11-20",
  "runs": ["8 lights", "a TV", "phone charging"],
  "products": [{ "product_id": "uuid", "quantity": 4 }],
  "media": [
    {
      "id": "uuid",
      "type": "image",
      "stage": "before",
      "image_id": "uuid",
      "video_url": null,
      "caption": null,
      "alt": "Bare iron-sheet roof before the work"
    },
    {
      "id": "uuid",
      "type": "video",
      "stage": "other",
      "image_id": null,
      "video_url": "https://www.youtube.com/watch?v=XXXXXXXXXXX",
      "caption": "Walk-through",
      "alt": null
    }
  ],
  "featured": false,
  "published": true,
  "created_at": "2026-11-21T09:00:00Z",
  "updated_at": "2026-11-21T09:00:00Z"
}
```

| Field          | Type                    | Rules                                                                 |
| -------------- | ----------------------- | --------------------------------------------------------------------- |
| `slug`         | string                  | Required, unique, `^[a-z0-9]+(-[a-z0-9]+)*$`, at most 80 characters    |
| `kind`         | enum                    | `installation`, `product` or `other`                                  |
| `title`        | string                  | Required, 3 to 120 characters                                        |
| `summary`      | string or null          | At most 300 characters                                               |
| `story`        | string or null          | At most 4000 characters                                              |
| `location`     | string or null          | Town or district only. Never a customer name or street address. 80 max |
| `system_size`  | string or null          | Free text, for example `2.4 kW`. 60 max                               |
| `completed_on` | date or null            | `YYYY-MM-DD`                                                          |
| `runs`         | string[]                | At most 12 items of 60 characters                                    |
| `products`     | `{product_id, quantity}`[] | Existing product ids, quantity 1 to 999, at most 20 rows          |
| `media`        | GalleryMedia[]          | At most 24 items                                                      |
| `featured`     | boolean                 | Featured entries lead the gallery and the home page                   |
| `published`    | boolean                 | Unpublished entries never appear on public routes                     |

### GalleryMedia

| Field       | Type           | Rules                                                                  |
| ----------- | -------------- | ---------------------------------------------------------------------- |
| `type`      | enum           | `image` or `video`                                                     |
| `stage`     | enum           | `before`, `installed`, `night` or `other`. At most one image per story stage |
| `image_id`  | uuid or null   | Required for images: an id from `POST /api/v1/images`                  |
| `video_url` | string or null | Required for videos: a YouTube link (`youtube.com/watch?v=`, `youtu.be/`, `/shorts/`). Store it normalised as `https://www.youtube.com/watch?v={id}` |
| `caption`   | string or null | At most 120 characters                                                 |
| `alt`       | string or null | Describes the photo for screen readers, at most 200 characters         |

Return media in the order it was saved. The shop orders the story frames itself.

## Public routes

No auth. Return published entries only.

### `GET /api/v1/gallery`

Query: `limit` (1 to 100, default 50), `offset` (default 0), optional `kind`.

```json
{ "data": [GalleryEntry], "pagination": { "limit": 100, "offset": 0, "total": 3, "has_more": false } }
```

Sort featured first, then `completed_on` newest first. The `pagination` object is the same one
the product list returns.

### `GET /api/v1/gallery/{slug}`

Returns `{ "data": GalleryEntry }`, or `404` when the entry is missing or unpublished. The shop
does not need this route today, because it reads the list, but other clients will.

## Admin routes

Same bearer token and `401` behaviour as `/api/v1/admin/products`.

| Method and path                   | Body               | Returns                     |
| --------------------------------- | ------------------ | --------------------------- |
| `GET /api/v1/admin/gallery`       | none               | Same list shape, drafts included |
| `POST /api/v1/admin/gallery`      | GalleryEntryInput  | `201 { "data": GalleryEntry }` |
| `PUT /api/v1/admin/gallery/{id}`  | GalleryEntryInput  | `200 { "data": GalleryEntry }`. Replaces the whole entry |
| `DELETE /api/v1/admin/gallery/{id}` | none             | `204` |

`GalleryEntryInput` is `GalleryEntry` without `id`, `created_at` and `updated_at`. Media in the
input carry no `id`: the server assigns ids on every write.

Write routes honour `Idempotency-Key` the way the product routes do. The spec lists the header
on PUT and DELETE only, but the API applies it to POST too, and the shop sends it on every save.
Errors use the existing `{ "error": { "code", "message" } }` shape. The shop shows `message` to
staff, so the API writes it for them, for example: "That web address is already used by another
entry."

- `400` for an invalid field, such as a second photo tagged `before`
- `409` for a duplicate slug. The shop checks the slug first, so staff see the problem on the field
- `422` for an unknown `product_id` or `image_id`, or a `video_url` that is not YouTube

The API trims text, stores blank text as null, and refuses line breaks in single-line fields. The
shop sends single-line fields with line breaks turned into spaces, and keeps them in `story`.

### Photos

Reuse `POST /api/v1/images` (raw body, JPEG, PNG or WebP, at most 5 MiB). The editor shrinks
photos in the browser to at most 1600px WebP before uploading, so most arrive under 400 KB. The
shop serves them through `/shop-image/{id}` with a one-year immutable cache, as it does for
product images.

The editor uploads each photo as soon as it is picked, so an abandoned form can leave unused
images behind. A periodic sweep of images that no product and no gallery entry references
would clean these up. It is optional.

## Caching

Public pages cache the gallery under the tag `gallery`, refreshed hourly. After any admin write
the shop expires that tag itself, so changes show within seconds. If the API ever gains
webhooks, send one on gallery writes too.

## Privacy

Installations show homes. Get the customer's permission before publishing, keep `location` to a
town or district, and avoid house numbers, number plates and faces unless the person agreed.
