# TODO

## Remove raw `content` from the post detail JSON

RainLab.Blog keeps two columns on a post. `content` is what the editor saved. `content_html` is written in `beforeValidate` by `Post::formatHtml()`. The Twig article prints `content_html`.

The JSON API did not start with both. On 18 September 2026 `PostTransformer::detail()` sent only `content_html`, and the first article page rendered that. The raw `content` key was added on 22 September 2026 and has never been read. `GET /api/v1/posts` sends neither field. The excerpt is built on the server from the post's `excerpt`, or from `summary` when that is empty. RainLab's summary is a slice of `content_html`, so the JSON `content` key is not part of that path.

The article page at `web/app/(site)/news/[slug]/page.tsx` is the only reader of a blog body. It passes `content_html` through `rewriteCmsHrefs`. Static pages have their own `content_html`, rendered by `PagesController`, and are a different field.

October still needs the `content` column so the backend can reopen a post and regenerate the HTML. Only the JSON copy should go.

- [ ] Drop `'content' => $post->content` from `detail()` in `cms/plugins/tfvm/api/classes/PostTransformer.php`. Keep `content_html`.
- [ ] Drop `content` from `PostDetail` in `web/types/post.ts`.
- [ ] Remove `content` from the `GET /api/v1/posts/{slug}` example in `docs/cms-endpoints.md`.

## Render CMS HTML with `parse`

CMS HTML can omit end tags. `dangerouslySetInnerHTML` inserts that string into the server-rendered document, so a stray `</div>` can close the surrounding layout. `parse` from `html-react-parser` repairs the fragment first, and React then emits balanced tags. Static pages already do this in `web/app/(site)/[...slug]/_components/PageContent.tsx`.

- [x] Replace every `dangerouslySetInnerHTML` with `parse`, still passing the HTML through `rewriteCmsHrefs`. The only current call is `post.content_html` in `web/app/(site)/news/[slug]/page.tsx`.

## Replace CMS `<img>` tags with `next/image`

Do this in the `replace` option of `parse`, not with a regex. CMS images are often split across lines, as in `cms/themes/tfvm/pages/orte/spielstaetten.htm`. Match a domhandler `Element` whose `name` is `img` and return `<Image>`. Returning nothing leaves the original `<img>`.

Keep the original tag when `src` is empty (`cms/themes/tfvm/pages/media/medien.htm`) and for the 1×1 PayPal pixel in `cms/themes/tfvm/pages/tfvm/foerderer.htm`.

Every image keeps its own proportion. The CMS sends each image's real `width` and `height`, and the browser reserves space from those two attributes before the file loads, so nothing shifts. Next resizes the untouched originals.

### Optimizer

A relative `src` needs no `remotePatterns` and no absolute URL. In Next 15.5 (`next/dist/server/next-server.js`), a URL starting with `/` is fetched with an internal request through the Next router, so the `/storage` and `/public` proxy in `web/middleware.ts` applies (verified on 2026-12-27). `remotePatterns` is only checked for absolute URLs.

On 4 December 2026, DevTools showed the news article's featured image with a `srcset` of `/_next/image?url=%2Fstorage%2F...` entries. The `/_next/image` responses for `/storage/...` and `/public/...` images were checked later the same day; see `docs/learnings.md`.

How the optimizer works, so resizing the stored files is not planned again:

- The browser picks one `srcset` entry and requests only that from `/_next/image`.
- On a cache miss, the Next server fetches the full-size original from the CMS through the middleware proxy. The visitor never downloads it. This happens once for each width, quality and format combination, not once per file.
- Next resizes the original, encodes it as WebP for browsers that accept it, and caches the result in `.next/cache/images`.
- AVIF needs `images.formats: ['image/avif', 'image/webp']` in `web/next.config.ts`. The default is WebP only.
- The stored CMS files stay unchanged, and the Twig site keeps serving them as before.
- Keep `.next/cache/images` across deploys if the container allows it.

### Dimensions from the CMS

`next/image` cannot read the size of a runtime CMS file, and `width={0}` plus `height: auto` reserves no space. The CMS reads the size from the file.

A small class under `cms/plugins/tfvm/api/classes` maps a `src` to a file and calls PHP `getimagesize()`, which only reads the file header. `/storage/...` maps to `base_path()` plus the path. `/public/...` maps the same way, because `/public` is the symlink to `storage/app/media/public`. Reject paths containing `..`. Skip external URLs, missing files and SVGs.

For `content_html`, find each `<img ...>` tag with `preg_replace_callback`. Multi-line tags still match because `[^>]` also matches newlines. The regex only adds attributes to the opening tag and leaves the rest of the HTML byte for byte the same; all `<img>` replacement still happens in `parse`. `DOMDocument` is not used because it re-serializes the whole fragment and its encoding.

- Both `width` and `height` present as whole numbers: leave the tag alone. The editor chose that size.
- Only one present: keep it, and add the other from the file's proportion.
- Neither present, or values that are not whole numbers (`100%`, `auto`): write both from the file and drop the invalid ones.
- Never write a second `width` or `height` attribute.
- A literal `>` inside an attribute value ends the match early. That image gets no dimensions and stays a plain `<img>`.

Apply it to `detail()` in `cms/plugins/tfvm/api/classes/PostTransformer.php` and to `$html` in `PagesController::show()`. For `featured_images`, add `width` and `height` in `featuredImages()` by passing `$image->getPath()` through the same URL resolver.

### Fit on the frontend

A shared `CmsImage` takes `src`, `alt`, `width` and `height` and scales the image down. It never enlarges. A rendered image is never wider than 600px in landscape and never taller than 320px in portrait.

- Landscape (`width > height`): at most 600px wide.
- Portrait and square (`width <= height`): at most 320px tall. A square renders at 320×320 at most, not 600×600.
- It passes the fitted `width` and `height` to `Image`, with `style={{ maxWidth: '100%', height: 'auto' }}`. Narrow screens shrink it further and keep the proportion.
- No `sizes` prop. With a numeric `width` and no `sizes`, `next/image` writes a 1x and 2x `srcset` (640w and 1200w for a 600px image, per `next/dist/shared/lib/get-img-props.js`). A `vw` value in `sizes` would switch it back to the full 640w-to-3840w list.
- `CmsImage` takes an optional `maxWidth`, default 600, and an optional `maxHeight`, default 320. News list preview images in `web/app/(site)/news/_components/ListNews.tsx` (each post's `featured_image`) pass `maxWidth` 300 instead of the fixed `300px` style. The 320px portrait cap stays.
- When an image arrives without `width` and `height` (external URL, missing file), keep the original `<img>`.

```tsx
const scale = width > height ? Math.min(1, maxWidth / width) : Math.min(1, maxHeight / height)
<Image
  src={src}
  alt={alt}
  width={Math.round(width * scale)}
  height={Math.round(height * scale)}
  style={{ maxWidth: '100%', height: 'auto' }}
/>
```

Set `priority` only on the image that is the largest contentful paint, at most one or two per page. `priority` sets `fetchpriority="high"` and disables lazy loading. Every other replaced image keeps the default lazy behavior.

- [x] Add the `getimagesize` class in `cms/plugins/tfvm/api/classes`.
- [x] Add `width` and `height` to `<img>` tags in `content_html` in `PostTransformer::detail()` and `PagesController::show()`.
- [x] Add `width` and `height` to `featured_images` in `PostTransformer`, `web/types/post.ts` and `docs/cms-endpoints.md`.
- [x] Add `CmsImage` under `web/components` with the 600px wide / 320px tall fit.
- [x] In `web/app/(site)/[...slug]/_components/PageContent.tsx`, replace content `<img>` tags through `parse`'s `replace` option.
- [x] Apply the same replacement when the news article in `web/app/(site)/news/[slug]/page.tsx` moves to `parse`.
- [x] Render the article's `featured_images` and the news list preview images through `CmsImage`.
- [x] Set `priority` on the article's first featured image only. Every other `CmsImage` stays lazy.
- [x] Open one `/storage/...` and one `/public/...` image and check that the `/_next/image` request returns 200 with an image content type. Record the result in `docs/learnings.md`.

## Page header heading from the navigation menu

The slogan is section chrome. Which header to print depends on which part of the site the URL belongs to. That grouping exists only in `cms/plugins/tfvm/api/classes/NavigationMenu.php`. `label` stays the menu text. `heading` is the page-header slogan for that item, or for every child of a group.

Two other CMS homes were considered and rejected:

- A field on the theme page, next to `title`. `title` is already the page's own name (`Team 1`), not the section slogan (`Mannschaften`). Repeating the slogan on `team/team1.htm` through `team/team5.htm` means a rename touches every child. The pages API also does not cover every in-app route: home, the news index, and news articles are not on the allowlist in `PagesController` (`cms/plugins/tfvm/api/http/controllers/PagesController.php`). The header renders outside the page, so a field on the page file still would not arrive there without a second fetch that 404s for those routes. A custom INI key is not an editor field in `/adm` unless the page form is extended.
- A settings form, like Startseite under Einstellungen → TFVM. That is the understandable place for an editor, and the wrong place here. The form does not know which URLs are Mannschaften, so it would store the same groups again and could drift from the menu. The copy will not change often, and new pages are not expected.

`heading` on the menu entry is the shorter version of that map: the group or top-level item already lists the URLs.

Add a `heading` string on every entry that stays inside the Next app:

- Groups (Mannschaften, Turniere und Trainings, Verein). A child page prints the group's heading, so TFVM 1 can read `Mannschaften` or a different slogan. Children do not each store a copy.
- Top-level in-app links (Startseite, News, Spielstätten, Medien). They have no parent, so the heading sits on the item itself.

Omit `heading` on the two links that leave the app: Kickerstudio (`external: true`) and Login (`/adm`). `item()` copies the field through for everything else. A missing heading on an in-app entry fails `GET /api/v1/navigation` the same way an unknown page file does, so a new item cannot ship without one.

The Twig partial `cms/themes/tfvm/partials/nav-items.htm` stays unchanged. The live theme header does not print this slogan.

The header cannot get this from the page. `web/app/(site)/layout.tsx` renders `SiteFrame`, which paints `Header` and the default `Brand` before `[...slug]/page.tsx` runs. There is no middleware exposing the path to that layout.

Keep a single `GET /api/v1/navigation`. Wrap `fetchNavigation` in React `cache()` in `web/lib/cms.ts`. Next.js 15 already memoizes identical `fetch` calls for one render, including `cache: 'no-store'`; the mobile `SiteNav` in the root layout and the sticky `SiteNav` in `Header` are that case today. `cache()` keeps a third call on the same promise.

Fetch in `SiteFrame` (or the `(site)` layout) and pass the items into `SiteNav` and into a small client heading beside `Brand`. The heading uses `usePathname()`, the same way `DesktopNav` does. Compare public paths from `withPublicHrefs` / `toPublicPath`, because `/tfvm/mitgliedwerden` is shown as `/tfvm/mitglied-werden`.

Lookup order:

- Exact match on a group's child href: print the group's `heading`.
- Exact match on a top-level in-app href: print that item's `heading`.
- Otherwise the longest in-app nav href that is a prefix of the pathname, so `/news/some-slug` prints the News heading.
- No match: print nothing. Kickerstudio and Login never match an in-app route.

Do not lift the array from the root layout through the offcanvas. The root mobile nav keeps calling `fetchNavigation()`; `cache()` joins it to the header's call.

The homepage uses the same `Brand` and `SectionHeading` as every other page. `web/app/(home)/layout.tsx` passes `home` only so the banner is taller. The hero title and slogan come from the Startseite menu entry (`title` and `heading`), not from the Startseite settings.

When this is implemented, update the navigation example and the `navigation item` row in `docs/cms-endpoints.md`, and `NavGroup` / `NavLink` in `web/components/navigation/navigation.ts`.

- [x] Add `heading` on each in-app group and top-level item in `NavigationMenu.php`. Leave Kickerstudio and Login without it.
- [x] Include `heading` in the JSON from `item()`, and fail the endpoint when an in-app entry has none.
- [x] Add `heading` to the TypeScript nav types and to `docs/cms-endpoints.md`.
- [x] Wrap `fetchNavigation` in `cache()`.
- [x] Pass the menu from `SiteFrame` into `SiteNav` and into a client heading that resolves the slogan from the pathname.
- [x] Render the Startseite heading in the home layout as well.

## CMS pages render no meta description

Lighthouse reports "Document does not have a meta description" on the `[...slug]` routes,
which costs the SEO score. Checked on the production build on 11 December 2026:
`/orte/spielstaetten` and `/tfvm/geschichte` carry no `<meta name="description">` at all,
while `/`, `/news` and `/news/pizza-cat` do.

The root layout sets `description: 'Tischfussballvereinigung München'`, which every route
inherits unless it overrides the field. `generateMetadata` in
`web/app/(site)/[...slug]/page.tsx` returns `description: page.meta_description ?? undefined`,
and an explicitly present key overrides the parent rather than falling back to it. Every
page exposed by `PagesController` has `meta_description: null` in October (checked for
`orte/spielstaetten`, `medien`, `tfvm/geschichte`, `tfvm/mitgliedwerden` and
`saison/aktuell/team1`), so the field is always cleared. The rendered titles are correct
(`TFVM | Alle TFVM Spielstätten im Überblick`), so `generateMetadata` is succeeding; this is
not the catch branch.

`articleMetadata` in `web/app/(site)/news/[slug]/_meta/articleMetadata.ts` already does it
the safe way with `...(description ? { description } : {})`, which omits the key and keeps
the inheritance. That is the pattern to copy. It also means a post without an excerpt falls
back to the generic club sentence, which satisfies Lighthouse but says nothing about the
post.

The line dates from `707d278` (16 November 2026), so it is older than the fetch-caching
work and unrelated to it.

- [ ] In `web/app/(site)/[...slug]/page.tsx`, omit `description` when `meta_description` is
  empty so the root default is inherited.
- [ ] Write a real `meta_description` in October for the exposed pages, starting with
  `orte/spielstaetten`, `medien`, `tfvm/geschichte` and `tfvm/mitgliedwerden`. The generic
  club sentence is a fallback, not a description of the page.
- [ ] Re-run Lighthouse on a CMS page, not only on `/` or `/news`, and note the score.
