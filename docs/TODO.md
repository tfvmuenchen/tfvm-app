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

- [ ] Replace every `dangerouslySetInnerHTML` with `parse`, still passing the HTML through `rewriteCmsHrefs`. The only current call is `post.content_html` in `web/app/(site)/news/[slug]/page.tsx`.

## Replace CMS `<img>` tags with `next/image`

Do this in the `replace` option of `parse`, not with a regex. CMS images are often split across lines, as in `cms/themes/tfvm/pages/orte/spielstaetten.htm`. Match a domhandler `Element` whose `name` is `img` and return `<Image>`. Returning nothing leaves the original `<img>`.

Keep the original tag when `src` is empty (`cms/themes/tfvm/pages/media/medien.htm`) and for the 1×1 PayPal pixel in `cms/themes/tfvm/pages/tfvm/foerderer.htm`.

`src="/public/…"` and `src="/storage/…"` are rewrites to the CMS in `web/next.config.ts`. `next/image` treats a path starting with `/` as a file in `web/public`, and these files are not there. Pass an absolute CMS URL and allow that host in `images.remotePatterns`.

Pass `width` and `height` through when the tag has them. When it does not, use `fill` inside a sized wrapper, or the `width={0}` / `height={0}` plus `style={{ width: '100%', height: 'auto' }}` pattern already used for `featured_images` in `web/app/(site)/news/[slug]/page.tsx`.

Set `priority` only on the image that is the largest contentful paint, at most one or two per page. `priority` sets `fetchpriority="high"` and disables lazy loading. Every other replaced image keeps the default lazy behavior.

- [ ] Add `images.remotePatterns` for the CMS host in `web/next.config.ts`, and map `/public` and `/storage` sources to absolute CMS URLs before handing them to `Image`.
- [ ] In `web/app/(site)/[...slug]/_components/PageContent.tsx`, replace content `<img>` tags through `parse`'s `replace` option.
- [ ] Apply the same replacement when the news article in `web/app/(site)/news/[slug]/page.tsx` moves to `parse`.

## Resize already uploaded images in place

Already uploaded files are the problem. `getThumbUrl` and the `|resize` filter write a separate derivative and leave the original in place, so current URLs keep serving the large file. Theme pages use `/public/...`, featured images use `getPath()`, and blog HTML stores the original `src`.

`/public` is a symlink to `storage/app/media/public`. Attachments live under `storage/app/uploads/public`. Overwriting those files keeps every existing URL.

Use October's `Resizer` from a one-shot `tfvm:` artisan command, the same pattern as `tfvm:copy-legacy-uploads`. An upload hook cannot rewrite the files already on disk, so the command is what shrinks them. New files need the same rules at the moment they arrive, or the next photo is full size again. Keep the original filename and format. Converting to WebP would change filenames and break stored addresses.

`system_files` stores `file_size` only. Width and height are read from the file. The command must write the new byte size back onto the matching row. Media-library files have no row.

Walk JPEG, PNG, and WebP under both trees. Skip SVG, GIF, and PDF. Skip a file that is already inside the cap, so small logos are not enlarged. Fit anything larger inside the cap, save it to the same path, and delete sibling `thumb_*` files. Dry-run first, and keep a copy of both directories. Run it where those files live.

The same cap and the same fit apply to new uploads. Both listeners live in `cms/plugins/tfvm/api`.

The media library is what `/public/...` points at. `media.file.upload` fires after the file is stored. Fit the file at that path. There is no `system_files` row.

Attachments, including RainLab `featured_images`, are `System\Models\File`. Its own `beforeSave` writes the original and sets `file_size` from that upload. The listener has to run after those bytes are on disk, fit the file in place, and set `file_size` to the new size before the row is stored.

The maximum width and height are not chosen yet. Decide them when this work starts. The command and both listeners use that one cap.

- [ ] Decide the maximum width and height.
- [ ] Use the same cap and fit for the command and for new uploads.
- [ ] Add the dry-run command under `cms/plugins/tfvm`.
- [ ] After a dry run, run it against the directories that are actually served.
- [ ] On `media.file.upload`, fit a new JPEG, PNG, or WebP in place.
- [ ] On a new `System\Models\File` image, fit the stored file and save the new `file_size`.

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
