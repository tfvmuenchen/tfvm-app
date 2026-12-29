# CMS endpoints

JSON API that the Next.js frontend consumes from October CMS.

Source: plugin `cms/plugins/tfvm/api`.

- **Routes:** `cms/plugins/tfvm/api/routes.php`
- **Controllers:** `cms/plugins/tfvm/api/http/controllers/PostsController.php`, `cms/plugins/tfvm/api/http/controllers/PagesController.php`, `cms/plugins/tfvm/api/http/controllers/NavigationController.php`, `cms/plugins/tfvm/api/http/controllers/SiteController.php`
- **Response shapes:** `cms/plugins/tfvm/api/classes/PostTransformer.php` (posts). Page JSON is built in `PagesController`. Image sizes come from `cms/plugins/tfvm/api/classes/ImageDimensions.php`.
- **Client:** `web/lib/cms.ts` (server-side only)

All responses are `application/json`. URLs inside a payload are root-relative once
`RELATIVE_LINKS=true` is set on that machine (October's `system.relative_links`) and
the posts index uses Laravel's paginator with `withPath('/api/v1/posts')`. The frontend
resolves them against its own origin instead of the internal container host.

## Origins

| Context | Base URL |
|---|---|
| Browser (via `web/middleware.ts`, `/api/:path*`) | same origin as the frontend |
| Frontend server → CMS, Docker | `http://cms` (`CMS_ORIGIN`) |
| Frontend server → CMS, local dev | `http://localhost:8080` (default in `web/lib/cms.ts`) |

Rate limit: **60 requests per minute per IP** (`throttle:tfvm-api`, defined in
`cms/plugins/tfvm/api/Plugin.php`). Exceeding it returns `429`. All requests from Next come
from one IP, so visitors share the limit. The cache in `web/lib/cms.ts` keeps normal traffic
well below it. When it is exceeded and nothing is cached, a CMS page answers `500` with an
error text, while the homepage and news answer `200` with theirs.

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/v1/posts` | Paginated list of published blog posts |
| `GET` | `/api/v1/posts/{slug}` | Single published blog post incl. content |
| `GET` | `/api/v1/pages/{path}` | One allowlisted static theme page |
| `GET` | `/api/v1/navigation` | Header menu of the React app |
| `GET` | `/api/v1/site` | Startseite settings: section titles, info-block links, venue address, and map position |

`/api/v1/posts` serves **RainLab.Blog posts only**. `/api/v1/pages/{path}` serves an
allowlist of static theme pages under `cms/themes/tfvm/pages/`. Home, news, calendar,
newsletter, livestream, and the member apps are not on that list. The full site
map is in `docs/sitemap.md`.

### `GET /api/v1/posts`

Published posts, sorted by `published_at desc`.

| Query param | Type | Default | Notes |
|---|---|---|---|
| `page` | integer | `1` | Values below 1 are clamped to 1 |
| `per_page` | integer | `10` | Clamped to the range 1–50 |

```json
{
  "data": [
    {
      "id": 42,
      "title": "TFVM 1 gewinnt das Heimspiel",
      "slug": "tfvm-1-gewinnt-das-heimspiel",
      "excerpt": "Kurzfassung …",
      "published_at": "2026-09-20T18:30:00+02:00",
      "updated_at": "2026-09-21T09:00:00+02:00",
      "author": { "name": "Max Mustermann" },
      "categories": [{ "id": 3, "name": "Liga", "slug": "liga" }],
      "featured_image": {
        "url": "/storage/app/uploads/public/abc/def/spiel.jpg",
        "width": 1920,
        "height": 1080,
        "title": null,
        "description": null
      }
    }
  ],
  "links": {
    "first": "/api/v1/posts?per_page=10&page=1",
    "last": "/api/v1/posts?per_page=10&page=7",
    "prev": null,
    "next": "/api/v1/posts?per_page=10&page=2"
  },
  "meta": {
    "path": "/api/v1/posts",
    "per_page": 10,
    "total": 65,
    "current_page": 1,
    "last_page": 7,
    "from": 1,
    "to": 10
  }
}
```

`links.prev` and `links.next` are `null` at the first and last page. `meta.from` and
`meta.to` are `null` when the page is empty. A page beyond `last_page` returns an empty
`data` array with `200`, not a `404`.

### `GET /api/v1/posts/{slug}`

The slug must be URL-encoded by the caller. Returns the list-item fields plus the post body.

```json
{
  "data": {
    "id": 42,
    "title": "TFVM 1 gewinnt das Heimspiel",
    "slug": "tfvm-1-gewinnt-das-heimspiel",
    "excerpt": "Kurzfassung …",
    "published_at": "2026-09-20T18:30:00+02:00",
    "updated_at": "2026-09-21T09:00:00+02:00",
    "author": { "name": "Max Mustermann" },
    "categories": [{ "id": 3, "name": "Liga", "slug": "liga" }],
    "featured_image": { "url": "/storage/…", "width": 1920, "height": 1080, "title": null, "description": null },
    "content_html": "<p>Gerendertes HTML</p><img src=\"/storage/…\" width=\"1024\" height=\"684\">",
    "featured_images": [
      { "url": "/storage/…", "width": 1920, "height": 1080, "title": null, "description": null }
    ]
  }
}
```

`content_html` is RainLab's rendered HTML, with `width` and `height` added to `<img>`
tags whose file can be read. See [Image dimensions in `content_html`](#image-dimensions-in-content_html).

Unknown or unpublished slug:

```json
{ "message": "Post not found" }
```

with status `404`. The frontend maps this to its own not-found page via `isNotFound()` in
`web/lib/cms.ts`.

### `GET /api/v1/pages/{path}`

One static CMS theme page. `{path}` is the public URL without the leading slash, so
`/tut/dyp` is requested as `/api/v1/pages/tut/dyp`. The controller is
`PagesController` in `cms/plugins/tfvm/api/http/controllers/PagesController.php`.

The page is loaded with `Cms\Classes\Router::findByUrl()`. Its layout is cleared before
render, so October's fallback `{% page %}` returns only the page body. Twig in that body
(for example `{% content %}` on Spielstätten) is rendered. The theme nav and footer are
not included.

Only the theme files listed in `PagesController::EXPOSED` are available. How to add one is in
[`navigation.md`](navigation.md#adding-a-cms-page-to-the-react-app). From `media/instagram`
the frontend uses only the metadata; the posts on that page come from the Instagram Graph API
(`web/lib/instagram.ts`).

A missing URL, a hidden page (`is_hidden`), or any file not on that list returns `404`.
The allowlist is checked before render, so those other pages' PHP never runs.

```json
{
  "data": {
    "url": "/tut/dyp",
    "title": "Doppelturnierserie",
    "meta_title": "DYP-Doppelturnierserie",
    "meta_description": "Info zur DYP-Doppelturnierserie",
    "content_html": "<div class=\"row\">…</div>"
  }
}
```

`meta_title` and `meta_description` are `null` when the theme file leaves them empty.
When `meta_description` is `null`, Next omits `description` in `generateMetadata`, so
the root layout default stays in place instead of emitting an empty description.
`<img>` tags in `content_html` get `width` and `height` the same way as in a post body.
See [Image dimensions in `content_html`](#image-dimensions-in-content_html).
The TypeScript shape is `CmsPage` in `web/types/page.ts`. The Next catch-all
`web/app/(site)/[...slug]/page.tsx` loads it with `fetchPage()`.

Unknown, hidden, or disallowed path:

```json
{ "message": "Page not found" }
```

with status `404`. `isNotFound()` in `web/lib/cms.ts` maps that to the frontend
not-found page.

### `GET /api/v1/navigation`

The header menu of the React app as JSON. The Twig site has its own copy in
`cms/themes/tfvm/partials/nav-items.htm`, which is not read here. The entries are defined in
`cms/plugins/tfvm/api/classes/NavigationMenu.php`. How the two copies relate, and a
future single-source outlook, is in [`docs/navigation.md`](navigation.md). A theme page is stored there as its
file name (`news/news`, `team/team1`, …) and resolved with `Cms::pageUrl()`, the same
helper as the Twig `| page` filter, then reduced to a root-relative path. `/` and
`/adm` stay literal. The Kickerstudio URL stays absolute.

Dropdown parents (Mannschaften, Turniere und Trainings, Medien, Verein) have
`"href": null` and a `children` array. Leaf items omit `children`. Only the external
link sets `"external": true`.

`heading` is the page-header slogan for the section. It is set on the groups and on the
top-level in-app links (Startseite, News, Spielstätten). Children may omit `heading` and
then print their group's; optional child `heading` / `title` override that (Medien:
Instagram uses its own slogan, YouTube keeps the group heading). Kickerstudio and Login
leave the app and omit `heading`.

The header prints the matching item's `title` when present and its `label` otherwise, as
the big title, and its `heading` as the slogan below it. On a child page, `resolveSection()`
(`web/components/navigation/resolveSection.ts`) uses the child's `title` when set (else the
group `label`) and `child.heading ?? group.heading`. Team pages therefore still show
"Mannschaften". Only Startseite sets a top-level `title`.

The Twig partial swaps the last item’s label when a backend user is signed in. This
endpoint always returns `Login` pointing at `/adm`.

```json
{
  "data": [
    {
      "label": "Startseite",
      "title": "Vier Stangen. Zwei Tore.\nEine Leidenschaft.",
      "heading": "Tischfussball aus der Landeshauptstadt",
      "href": "/"
    },
    { "label": "News", "heading": "Was sich bei uns so tut.", "href": "/news" },
    {
      "label": "Mannschaften",
      "heading": "Wer spielt eigentlich wo?",
      "href": null,
      "children": [
        { "label": "Lust, Liga zu spielen?", "href": "/saison/aktuell/mitmachen" },
        { "label": "TFVM 1", "href": "/saison/aktuell/team1" }
      ]
    },
    {
      "label": "Kickerstudio",
      "href": "http://www.kickerstudio.de/base/de/kalender/?select_venue=city_22",
      "external": true
    },
    { "label": "Login", "href": "/adm" }
  ]
}
```

The example omits the rest of the children and the Spielstätten, Medien, Turniere und
Trainings, and Verein items. Those follow the same shape. The TypeScript type is
`NavItem` in `web/components/navigation/navigation.ts`. `fetchNavigation()` in
`web/lib/cms.ts` loads it, wrapped in React `cache()` so the header and the mobile nav
share one request per render.

If a referenced theme page cannot be resolved, a top-level in-app entry has no
non-empty `heading`, or the homepage entry has no non-empty `title`, the endpoint
returns `500`:

```json
{ "message": "Navigation could not be resolved" }
```

The missing-heading case is checked in `NavigationMenu::items()` and reported to the log
as `Navigation heading missing: <label>`. A homepage entry with no title is reported as
`Navigation title missing: Startseite`. The response body stays the same.

### `GET /api/v1/site`

Copy edited under **Einstellungen → TFVM → Startseite**. The controller is
`SiteController` in `cms/plugins/tfvm/api/http/controllers/SiteController.php`. It reads
the single settings record `tfvm_api_site_settings` (`Tfvm\Api\Models\SiteSettings`).
The six titles are the homepage sections. `infoQrCodes`, `infoLinks`, `venueAddress`,
and the two coordinates also feed the info block beside CMS pages and news.

If `App::hasDatabase()` is false, the controller returns `503` and
`{ "message": "Site settings unavailable" }`. It does not return the defaults from
`initSettingsData()` in that case. With a reachable database, a missing record or a
missing key still comes back as those defaults.

The six text fields and `venueAddress` are trimmed. A text field saved as an empty
string comes back as `""`. A key the saved record does not have is filled from
`initSettingsData()` when the record loads, and comes back as that value. A key that
is present is kept, including a saved empty string and a repeater October stored as
`null`.

`venueLatitude` and `venueLongitude` are JSON numbers. A saved value that is empty or
outside -90..90 and -180..180 is `null`. A coordinate key the record does not have
comes back as the `initSettingsData()` number.

`infoQrCodes` and `infoLinks` are arrays of `{ "title", "url" }`. A row missing either
value is dropped. A list key the record does not have comes back as the
`initSettingsData()` rows. A repeater saved empty, including one stored as `null`,
is `[]`, and the site renders no rows for it.

A newline the editor types in `missionDescription` or `venueAddress` is returned as
that character. The payload does not contain `<br>`.

The example below is the `initSettingsData()` copy. Keys the record does not contain
come back as these values. A title the record already saved stays that saved text.

```json
{
  "data": {
    "missionTitle": "Unsere Leidenschaft",
    "missionHeadline": "Tischfußball ist Sport.",
    "missionDescription": "Präzision, Reaktion und Taktik machen Tischfußball zu einem anspruchsvollen Wettkampfsport. Wir fördern Talente, leben den Wettbewerb und setzen uns für die Anerkennung unseres Sports ein.",
    "instagramTitle": "Neues von den Stangen",
    "newsTitle": "Aktuelles aus dem Verein",
    "communityTitle": "Gemeinsam am Tisch",
    "venueTitle": "Wir sind hier",
    "venueAddress": "Tischfußballvereinigung München e. V.\nKurt-Eisner-Straße 28\n81735 München\nU5 Haltestelle Quiddestraße (Neuperlach)",
    "venueLatitude": 48.105891,
    "venueLongitude": 11.652221,
    "infoQrCodes": [
      { "title": "TFVM Turniere", "url": "https://chat.whatsapp.com/JTFKNj7SOGCFgFgKe1qMkj" },
      { "title": "TFVM-Smalltalk", "url": "https://chat.whatsapp.com/FW49Yl9Iace7KdH13TiVBF" }
    ],
    "infoLinks": [
      { "title": "Mitglied werden", "url": "/tfvm/mitglied-werden" },
      { "title": "Infos zum Jugendtraining", "url": "/turniere-und-trainings/jugendtraining" },
      { "title": "Monster DYP am Montag", "url": "/turniere-und-trainings/doppelturnierserie" }
    ]
  }
}
```

`missionDescription` and `venueAddress` are the textarea fields, so they are the ones
that can contain a newline. The other text fields are single lines.

`instagramTitle` is the section title above the Instagram preview on the homepage.
`newsTitle` is the section title above the news list on the homepage. The news page
heading stays in `web/app/(site)/news/_components/NewsHeader.tsx` and is not this field.
The TypeScript shape is `SiteCopy` in `web/types/site.ts`. The frontend has no defaults of its
own: an empty text, list or coordinate leaves out the element it belongs to. The map needs
both coordinates; the address is shown without it.

`fetchSite()` in `web/lib/cms.ts` checks that the texts and the two link lists are present
and have the right type. A coordinate that is missing, not a number, not finite, or outside
-90..90 / -180..180 becomes `null`; the rest of the response stays, and the map is left
out. Zero is a valid coordinate. If a text or a list is wrong, or the request fails, it
logs the reason and returns `null`. **A new field therefore has to be deployed in the
plugin before the frontend that expects it.** What visitors see without a response is
described in
[`architecture.md`](architecture.md#october-is-the-only-source-of-editorial-content).

An HTTP error such as this `503` is not stored in the Data Cache. A `200` whose body
`fetchSite()` rejects is stored like any other `200`, so it can replace good content
until the next successful refresh.

## Object shapes

Mirrored in TypeScript in `web/types/post.ts`, `web/types/page.ts`, `web/types/site.ts` and
`web/components/navigation/navigation.ts`.

| Object | Fields |
|---|---|
| `author` | `name` — full name, falling back to the backend login. `null` when no user is attached |
| `category` | `id`, `name`, `slug` |
| `navigation item` | `label`, optional `title` (Startseite top-level, and Medien children; the header prints it instead of `label` / group `label`), `href` (`null` on a dropdown parent), `heading` (required on in-app groups and top-level links; optional on children — when set, overrides the group slogan; absent on links that leave the app), optional `external`, optional `children` |
| `site copy` | `missionTitle`, `missionHeadline`, `missionDescription`, `instagramTitle`, `newsTitle`, `communityTitle`, `venueTitle`, `venueAddress` — trimmed strings; a saved empty string is `""`; a key absent from the saved JSON is the `initSettingsData()` value. `venueLatitude`, `venueLongitude` — numbers, or `null` when the saved value is empty or outside -90..90 / -180..180; an absent key is the default coordinate. `infoQrCodes`, `infoLinks` — `{ "title", "url" }[]`; a row missing either value is dropped; an absent key is the default rows; a repeater saved empty, including `null`, is `[]` and the site renders no rows |
| `featured_image` | `url` (root-relative), `width`, `height` (pixel size of the stored file; both `null` when it cannot be read or is not a raster image, for example SVG), `title`, `description` — the latter two may be `null` |
| `excerpt` | Manual excerpt if the editor wrote one, otherwise the first 40 words of the content with tags stripped. `null` when both are empty |

`featured_image` is the first entry of `featured_images`, or `null` when the post has no
images. Timestamps are ISO 8601 with offset, or `null`.

## Image dimensions in `content_html`

`ImageDimensions::annotateHtml()` runs on the post `content_html` in
`PostTransformer::detail()` and on the page `content_html` in `PagesController`. It finds
each `<img ...>` tag and only adds attributes to that opening tag. The rest of the HTML
stays byte for byte the same.

- Only root-relative `/storage/...` and `/public/...` sources are read, and the resolved
  file must stay inside that folder. Absolute URLs, SVGs, missing files and theme paths
  are left alone.
- If `width` and `height` are both whole numbers, the tag is left alone.
- If only one is a whole number, it is kept and the other is added from the file's
  proportion.
- If neither is a whole number (missing, `100%`, `auto`), the invalid attributes are
  removed and both are written from the file.

The frontend's `renderCmsHtml()` (`web/lib/cmsHtml.tsx`) swaps a tag for `CmsImage`
(`next/image`) only when it has a `/storage/` or `/public/` source and both dimensions.
Every other `<img>` is rendered as it is, including external images and tags with an empty
`src`.

Why it works this way:

- The CMS supplies the dimensions because `next/image` cannot read the size of a runtime
  file, and without them the page shifts while images load.
- The PHP side changes attributes with a regular expression, because `DOMDocument` would
  rewrite the whole fragment. A literal `>` inside an attribute value ends the match early;
  that image keeps its original tag.
- The frontend parses the HTML instead of inserting it as a string. CMS HTML can contain
  unbalanced tags, which would otherwise break the surrounding layout.
- The stored files are never resized. Next fetches the original once per width, quality and
  format, and caches the result in `.next/cache/images`. Resizing files in the CMS is not
  needed. Next produces WebP; AVIF would need `images.formats` in `web/next.config.ts`.
- `CmsImage` limits the display size and never enlarges; the limits are in
  `web/components/image/CmsImage.tsx`. It sets no `sizes`, because a `vw` value would make
  Next offer far larger files. Only the first featured image of an article gets `priority`.

## Non-API paths proxied to the CMS

Not part of the JSON API, but served by October through the proxy in
`web/middleware.ts`, which reads `CMS_ORIGIN` at request time. Needed so that asset URLs in
API payloads resolve. `/modules` is not proxied.

| Path | Purpose |
|---|---|
| `/storage/:path*` | Uploads, including `featured_image.url`, and files from the media library |
| `/adm`, `/adm/:path*` | October backend. Restrictions are in [`go-live.md`](go-live.md) |
| `/dynamic/:path*` | Uploads from October 1, before they are copied to `/storage` |
| `/public/:path*` | Media library files used in theme pages, such as photos and PDFs |
