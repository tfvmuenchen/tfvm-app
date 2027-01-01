# Learnings

Append-only record of things that were checked rather than assumed, so later work does
not rediscover them. Each entry says how it was verified. Keep assumptions out of this
file, or label them clearly.

This file lives in the repo on purpose. Cursor plan files are stored per workspace and
are lost when the workspace path changes, which already happened once.

Entries describe the state on their date. They are evidence, not current requirements:
those are in [`architecture.md`](architecture.md), and current behaviour is in the reference
documents. A `> Note` under a heading says what has changed since. Entries without a note may
still be outdated.

## Finding an entry

List all headings with `rg -n '^## 20' docs/learnings.md`, or search for a term below, and
read only the entries that match. Later entries take precedence.

| Topic | Search terms |
|---|---|
| Live host | `live host`, `SSH`, `Nethavn`, `maintenance mode` |
| Local Docker and database | `bind mount`, `force-recreate`, `MariaDB`, `provision`, `profile` |
| Uploads and media | `dynamic/public`, `relative_links`, `copy-legacy-uploads`, `symlink` |
| HTTP exposure | `allowlist`, `mastore` |
| Build, runtime settings, proxy | `force-dynamic`, `CMS_ORIGIN`, `middleware`, `standalone` |
| Caching, performance, rate limit | `revalidate`, `Data Cache`, `429`, `latency` |
| API and site settings | `/api/v1/`, `initSettingsData`, `featured_images` |
| Navigation and redirects | `NavigationMenu`, `resolveSection`, `/s/`, `not-found` |
| Images, PDFs, layout shift | `next/image`, `ImageDimensions`, `PreviewLink`, `layout shift` |
| Venue map | `MapLibre`, `venue.json` |
| Tooling and browser checks | `ESLint`, `data-cursor-ref`, `Playwright`, `meta description`, `pnpm` |

## Adding an entry

Append new entries at the end. Older entries keep their format.

```text
## YYYY-MM-DD — What was found

Topic: one of the topics above, or a new one

The finding.

Verified: environment (local, production host) and method.
Status: limitation, open question or follow-up decision, if there is one.
```

When a new entry replaces an older one, add a `> Note` under the older heading and leave its
text as it is. Extend the table only for a new topic.

## 2026-10-02 — Live host does not run this repo's Docker image

`Sources/documents-export-2026-09-15/docker-compose.yml` shows the live site running the
prebuilt image `registry.nethavn.com/nethavn-we:latest`, with
`/data/docker/persistent/nhsites-ext-prod/tfvm-dev.nhworld.net` bind-mounted to
`/var/www`. Local Compose builds `docker/php/Dockerfile` instead and mounts `./cms` to
`/var/www/html`.

Anything added to `docker/php/Dockerfile`, including a startup script, therefore only
affects local development. Steps that have to run in both places belong in the
`tfvm.api` plugin as an artisan command, or get run by hand.

Verified by reading the exported Compose file.

## 2026-10-02 — SSH lands inside the CMS container

The `tfvm-dev` entry in `~/.ssh/config` connects to the container, not to the Docker
host. Host, port and user are deliberately not recorded here; the port is non-standard.
The session starts as `www-data` (uid 82) in `/var/www/html` on Alpine with BusyBox, so
do not rely on GNU flag behaviour such as `cp -rn`. There is no `docker` command.

A `ForceCommand` wrapper discards commands passed as arguments. `ssh tfvm-dev 'hostname'`
fails with `the input device is not a TTY`, and adding `-t` opens an interactive shell
that ignores the argument. Drive it by piping instead:

```bash
printf 'hostname\nexit\n' | ssh -tt tfvm-dev
```

Verified by connecting and running `hostname`, `pwd` and `id`.

## 2026-10-02 — The live frontend's 503 is maintenance mode, not an outage

`Cms\Models\MaintenanceSetting::get('is_enabled')` returns `'1'`, so October answers
theme pages with 503 while leaving the backend alone. `/adm/backend/auth/signin` returns
200 and renders fully, and static files under `/storage` are served normally.

The hosting error page reads "Backend endpoint is down for maintenance or currently
busy". That is proxy jargon for a dead upstream and is misleading here; PHP and MySQL
are both healthy.

Verified over HTTP and with `php artisan tinker` in the container.

## 2026-10-02 — Uploads are split across two trees with no overlap

`dynamic/public` holds 21 files and `storage/app/uploads/public` holds 31, with no
shared paths. The counts and paths are identical on this machine and on the live host.
Of the 14 `system_files` records, 4 point into `dynamic` (3 blog featured images with
their thumbnails, plus a WordPress import XML) and 10 into `storage`.

October 4 registers a default `uploads` disk rooted at `storage/app/uploads` because
`cms/config/filesystems.php` defines none. Defining one that points at `dynamic` would
replace that default and 404 the 10 newer records. The `system.storage` block in
`cms/config/system.php` that points at `/dynamic` is an October 1 leftover and is not
read.

Verified by listing both trees locally and over SSH, and by querying `system_files`.

## 2026-10-02 — `relative_links` alone breaks the legacy featured images

On the live host, a file that already lives under storage returns 200 at
`/storage/app/uploads/public/671/22a/f10/67122af105792791199692.png`. A legacy featured
image returns 404 at the same prefix and 200 at
`/dynamic/public/619/a71/5c4/619a715c4d16e705373914.jpg`.

So the legacy files must be copied into `storage/app/uploads/public` before
`system.relative_links` is turned on, or three featured images break.

Verified with HTTP status checks against the live site.

## 2026-10-02 — Laravel pagination ignores `relative_links`

The paginator builds links from `request()->url()`, so the flag has no effect there.
`withPath('/api/v1/posts')` makes them root-relative but drops `per_page`; pair it with
`appends(['per_page' => $perPage])` using the already-clamped value, because
`withQueryString()` would copy the raw query and echo back an out-of-range `per_page`.

Verified in the local container with `per_page=1`.

## 2026-10-02 — Live layout details

`public` is a symlink to `storage/app/media/public`, and the document root is
`/var/www/html`, which is why `/storage/...` is served as plain files. `plugins/tfvm`
does not exist on the live install, so the API is local-only for now.

Verified by listing the directory over SSH.

## 2026-10-08 — Local copy command and env-gated relative_links

`php artisan tfvm:copy-legacy-uploads` as `www-data` copied 21 files from
`dynamic/public` into `storage/app/uploads/public` (0 failed). A second run copied 0
and skipped 21. New partition folders inherit the parent mode (`777`); when created
by `www-data` they are owned by `www-data`, which can write thumbnails. `docker compose
exec` without `-u` is root with umask `022`, so the command must still chmod (and
chown when root) rather than relying on mkdir defaults.

With `RELATIVE_LINKS=true` in `docker/php/local.env`, a request with `Host: cms` returns
`featured_image.url` `/storage/app/uploads/public/619/a71/5c4/619a715c4d16e705373914.jpg`
(HTTP 200) for the legacy post and the same prefix for `dyp-turnierserie-2025`
(HTTP 200). `/api/v1/posts?per_page=1` returns `links.next`
`/api/v1/posts?per_page=1&page=2`, `links.prev` `null`, and no `http://cms` in the JSON.

Verified in the local `tfvm-cms` container.

## 2026-10-13 — Footer social links are Vdlp `/s/` rules, not CMS pages

> Note: Next now answers `/s/*` itself through `web/redirects.ts`, and `web/middleware.ts` has
> replaced the rewrites. An inventory of the live backend shows other targets for two of these
> links; see `redirects.md`.

There is no theme page under `cms/themes/tfvm/pages/` for `/s/facebook` or any other
`/s/…` path. Destinations are not in theme settings or `tfvm.api`. They are rows in
`vdlp_redirect_redirects`, served by `Vdlp.Redirect` middleware on the October frontend
(not `/adm`). Edit them at `/adm/vdlp/redirect/redirects` (sidebar **Redirect**).

The MySQL dump has six enabled rules, all `exact` / `path_or_url` / HTTP 303:

Category **Media Auftritte** (footer):

- `/s/facebook` → `https://www.facebook.com/Tischfussballvereinigung/`
- `/s/youtube` → `https://www.youtube.com/@tfv_muenchen`
- `/s/instagram` → `https://www.instagram.com/tfv_muenchen/`
- `/s/whatsapp` → `https://chat.whatsapp.com/EoHqZgGIBehIcIhnvuVzYp`

Category **General** (QR / short links, not in the footer):

- `/s/jugendtraining` → `/`
- `/s/dypturnier` → `/`

Twig (`cms/themes/tfvm/partials/footer.htm`) hard-codes `https://tfvm.de/s/{platform}`.
The same `/s/youtube` URL is used from `cms/themes/tfvm/pages/media/medien.htm`. Next
(`web/components/layout/footer/Footer.tsx`) uses relative `/s/{platform}`. Twitter and
LinkedIn are commented out in Twig (`href="#"`) and have no Vdlp rows.

`web/next.config.ts` rewrites `/api`, `/adm`, `/dynamic`, `/public`, and `/storage` to
October, not `/s/*`, and there is no `web/app/s/` route, so the headless footer never
reaches Vdlp.

Every dump row also has a `vdlp_domain` condition `{"domain":"tfvm.de"}`.
`DomainCondition` only passes when `Request::getHost()` is exactly `tfvm.de`, so a
rewrite of `/s/*` to `http://cms` or `http://localhost:8080` would match the path and
then skip the redirect.

`/kalender` is a different mechanism: theme page
`cms/themes/tfvm/pages/calendar/kalender.htm` issues `header("Location: …kickerstudio.de…")`
in `onEnd()`.

Verified by reading `INSERT INTO vdlp_redirect_redirects` and
`vdlp_redirectconditions_condition_parameters` in the MySQL dump, the Twig and Next
footers, `web/next.config.ts`, `cms/plugins/tfvm/api/routes.php`, and
`cms/plugins/vdlp/redirectconditionsdomain/classes/DomainCondition.php`.

## 2026-10-14 — Navigation JSON uses root-relative theme URLs

> Note: `media/medien` is now at `/medien/youtube`, and `/members-verify` was removed from
> the JSON on 2026-12-27.

`GET /api/v1/navigation` resolves theme page file names with `Cms::pageUrl()` and
`Url::makeRelative()`. With `RELATIVE_LINKS=true`, the body has no `http://cms` or
`http://localhost`. File names that do not match the public path:

- `news/news` → `/news` (optional `:page` is dropped)
- `turniere-trainings/dyp` → `/tut/dyp`
- `turniere-trainings/kjt` → `/tut/kjt`
- `media/medien` → `/medien`
- `dadm/mitglieder-verifizierung` → `/members-verify`

Dropdown parents are `"href": null`. Kickerstudio stays the absolute `http://www.kickerstudio.de/…` URL with `"external": true`.

Verified with `curl -H 'Accept: application/json' http://localhost:8080/api/v1/navigation` (HTTP 200).

## 2026-11-16 — Unknown URLs end at `(site)/not-found.tsx`

> Note: The `/medien` result is superseded by the next entry. `/medien` now redirects to
> `/medien/youtube`.

`web/app/(site)/[...slug]/page.tsx` matches every URL that no other route claims, so
there is no path to Next's bare root 404. The catch-all calls `notFound()` when
`/api/v1/pages/…` returns 404, and `web/app/(site)/not-found.tsx` renders
"Seite nicht gefunden." inside the normal header and footer with HTTP 404. This covers
`/does-not-exist`, `/foo/bar/baz` and `/medien` alike. `/news/does-not-exist` instead
hits `news/[slug]/not-found.tsx` (also 404, with a link back to `/news`).

`/medien` is a 404 because `GET /api/v1/pages/medien` itself returns 404, even though
the navigation links to it. `/tut/dyp` answers 301 to
`/turniere-und-trainings/doppelturnierserie` (from `web/redirects.ts`), which returns 200.

Running `pnpm build` while `pnpm dev` is up overwrites the shared `web/.next` folder.
The dev server then returns 500 with `Cannot find module './NNN.js'` until it is
stopped, `.next` is deleted, and it is restarted.

Verified with `curl -w '%{http_code}'` against `next start` after a clean
`pnpm build`, and again against `pnpm dev`, with the local CMS container running.

## 2026-11-16 — All header menu links resolve in Next; API rate limit surfaces as 500

> Note: `/members-verify` was removed from the React app on 2026-12-27, and `/medien` now
> redirects. Caching since 2026-12-11 makes the rate limit much harder to reach. The footer
> links were given root-relative public URLs on 2026-12-30; see the entry for that date.

This supersedes the `/medien` 404 noted in the previous entry. With `team/mitmachen`,
`team/team1`–`team5` and `media/medien` added to `PagesController::EXPOSED`, and
`/members-verify` ported to its own Next route, all eight menu links that used to 404
in Next return 200: `/saison/aktuell/mitmachen`, `/saison/aktuell/team1`–`team5`,
`/medien`, `/members-verify`. The BTFV Sportdirector and YouTube iframes in those
pages come through `PageContent` unchanged (one per team page, ten on Medien).
`medien.htm` also yields seven empty `<videostuff>` elements and one iframe with an
empty `src`; that is theme content, not a rendering fault.

`POST /api/v1/members/verify` reads `storage/app/media/mastore-2026/mastore-2026-verify.csv`.
That file exists in the local container. A code from it returned `found: true`, `T00000`
returned `found: false`, and a malformed value returned 422. The route needs no CSRF token.

The CMS API limit (60 requests per minute per IP) is easy to hit: a link crawl of the
frontend tripped it within seconds. Once it is exceeded, the CMS answers `429` and Next
renders `500` for any page whose fetch fails with a status other than 404. All requests
from Next reach the CMS from the Next server's IP, so the budget is shared by every
visitor.

Footer links (still open): `web/components/layout/footer/Footer.tsx` uses relative
hrefs `rechtliches/impressum`, `rechtliches/datenschutz` and `tfvm/foerderer`. On any
page two or more segments deep they resolve under the current path and 404. The
Förderer page's URL is `/foerderer`, so `tfvm/foerderer` 404s everywhere.

Verified by crawling `pnpm dev` from `/` with a Python script (83 pages), then
rechecking failures with `curl` spaced 3–4 s apart, and testing the verify form in the
browser.

## 2026-11-17 — Frontend lint setup and its ESLint version ceiling

`web` had no ESLint before this date; only the editor linted. It now uses ESLint 9 with
`eslint-config-next` pinned to the installed Next version (15.5.25), configured in
`web/eslint.config.mjs` through `FlatCompat`, and run with `pnpm --dir web lint`.

ESLint cannot go to 10 while Next is on 15: `eslint-config-next@15.5.25` declares
`eslint: ^7.23.0 || ^8.0.0 || ^9.0.0`, and its bundled `eslint-plugin-react` declares up
to `^9.7`. pnpm flags ESLint 9 as unsupported upstream; that warning is expected until a
Next 16 upgrade. `next lint` is deprecated in 15.5, so the script calls `eslint` directly.

`next build` (and therefore the `web` Docker image build) runs ESLint and fails on lint
errors: `next/dist/lib/verifyAndLint.js` throws a `CompileError` when the lint result is
an error, and `next.config.ts` does not set `eslint.ignoreDuringBuilds`.

Verified by reading both packages' `peerDependencies` in `node_modules`, reading the Next
build source, and running `pnpm --dir web lint` (clean after fixing one
`react/no-unescaped-entities` error in `NewsHeader.tsx`).

## 2026-11-17 — Hydration warnings caused by the Cursor browser tool

Opening a page with the Cursor IDE browser's navigate or snapshot tool adds
`data-cursor-ref="eNN"` attributes to the DOM before React hydrates. Next's dev overlay
then reports "A tree hydrated but some attributes of the server rendered HTML didn't
match the client properties", and the diff lists only `data-cursor-ref` lines. That
warning does not point to an app bug. After a reload done with `location.reload()`
through CDP, with no snapshot taken, the page had no `data-cursor-ref` attributes and
no hydration issue was logged.

Verified on `pnpm dev` at `/` and `/news` by reading the overlay's diff text, then
reloading without a snapshot.

## 2026-11-29 — Blog images are one `featured_images` relation

RainLab.Blog `v1.7.3` (`cms/composer.lock`) has no singular featured-image field.
`RainLab\Blog\Models\Post` declares `attachMany`: `featured_images` (ordered by
`sort_order`) and `content_images`. The Twig article loops `post.featured_images`;
the list partial shows no images at all.

`featured_image` exists only in `PostTransformer`. `listItem()` keeps the first
file, or `null`. `detail()` merges that and adds the full `featured_images` array,
so a single post response contains both keys.

Verified by reading `cms/plugins/tfvm/api/classes/PostTransformer.php`, the theme
partials under `cms/themes/tfvm/partials/news/`, and
`models/Post.php` at tag `v1.7.3` of `rainlab/blog-plugin`.

## 2026-12-02 — The `cms` bind mount went stale; a clean Docker start fixed it

> Note: It happened again on 2026-12-11, and recreating the container was enough. Try that
> first.

Symptom: every request to the `cms` container returned Apache 404, and the log showed
`script '/var/www/html/index.php' not found`. `docker inspect` still listed the
correct WSL bind source (`…/TFVM App/cms`), but inside the container `/var/www/html`
held only the `.env` file mount. The Next frontend's calls to `/api/v1/*` failed the
same way.

Recreating only the container did not fully help. `docker compose up -d
--force-recreate cms` brought the files back and the API answered 200, but files saved
from the editor still did not reach the container. A `grep` inside it kept finding
the old text several seconds after a save.

A clean start of Docker, followed by a restart of the Next dev server, fixed it. The
exact Docker steps were not recorded. Afterwards a new file, an edit to it, and its
deletion each showed up in the container within 2 seconds, and `NavigationMenu.php`
inside the container matched the host copy. The cause was not identified.

To check whether the container is serving current code after a PHP edit, `diff` the
output of `docker exec tfvm-cms cat /var/www/html/<path>` against the host file.

Verified with `docker compose logs cms`, `docker exec tfvm-cms ls /var/www/html`, and
probe-file writes from the editor checked with `docker exec tfvm-cms cat`.

## 2026-12-02 — Next dedupes the navigation fetch per render, even with `no-store`

> Note: The fetch now uses `cache()` and `revalidate`; see the caching entries of 2026-12-11.

Each page render calls `fetchNavigation()` twice: once from the mobile `SiteNav` in
`web/app/layout.tsx`, and once from the sticky `SiteNav` in
`web/components/layout/header/Headers.tsx`. At the time of this check,
`fetchNavigation()` was not wrapped in React `cache()`, and `request()` in
`web/lib/cms.ts` passes `cache: 'no-store'`. The CMS still received exactly one
`GET /api/v1/navigation` per page load. Next 15's request memoization (identical
`GET` `fetch` calls during one render) therefore applies despite `no-store`, which
only skips the persistent Data Cache.

That memoization works on the `fetch` level. Each caller still gets its own response
copy and parses the JSON again. React `cache()` would share one promise as well.

Verified by loading `/` and `/tfvm/geschichte` on `pnpm dev` (port 3000), and the same
two paths on `next start` (port 3001), one request at a time with `curl`. Navigation
requests were counted in `docker compose logs --since <timestamp> cms`. Every load
showed one navigation request, next to the page's own `/api/v1/pages/…` request.

## 2026-12-02 — Navigation headings: API, missing-heading 500, and header output

> Note: The header output is superseded by the next entry. The heading texts have changed
> since; `NavigationMenu.php` has the current ones.

`GET /api/v1/navigation` returns `heading` on Startseite, News, Spielstätten, Medien
and the three groups. Children, Kickerstudio and Login have none. Removing Medien's
heading made the endpoint return `500` with `{"message":"Navigation could not be
resolved"}`. The reason does not go to `docker compose logs`. It is in
`storage/logs/system-<date>.log` inside the container, as
`Navigation heading missing: Medien`.

In the header, `/` shows Startseite between the club title and the hero `h1`.
`/news` and `/news/pizza-cat` show News, `/saison/aktuell/team1` shows Mannschaften,
`/tfvm/mitglied-werden` shows Verein, and `/turniere-und-trainings/doppelturnierserie`
shows Turniere und Trainings. These also update on client-side navigation inside
`(site)`, so `usePathname()` re-resolves without a reload. `/does-not-exist` has no
`<p>` in `<header>`.

Verified with `curl` against `localhost:8080` and by reading `header p.font-brand`
through CDP on `pnpm dev`, after a `location.reload()` that cleared the
`data-cursor-ref` hydration warning.

## 2026-12-02 — Header title now comes from the menu label (`resolveSection`)

> Note: The homepage part is superseded by "Header reads the menu" (2026-12-04). The big title
> is now an `h1` on every page (`PageTitle.tsx`).

This supersedes the header output in the previous entry. `/` no longer shows
Startseite. Its lockup is the club title, the hero `h1` and `heroSubtitle`
("Tischfussball aus der Landeshauptstadt"). On subpages the lockup is the club title,
then a `<p class="text-7xl …">` with the matching menu `label` (the group's label for a
child), then the menu `heading` as the slogan. `/news` shows News / News, and its only
`h1` is still `NewsHeader`'s "Was gibt es Neues aus unserem Verein?".
`/saison/aktuell/team1` shows Mannschaften / Mannschaften, and the page has no `h1` of
its own (its first heading is the `h2` "Aktuelle Saison:"). `/does-not-exist` shows only
the club title.

Verified by reading the children of `header .font-brand .flex-col` and all `h1`
elements through CDP on `pnpm dev`, plus a `tsx` run of `resolveSection` against a
sample menu (`/teams/a` → `{ label: 'Mannschaften', heading: <group heading> }`,
unknown paths → `null`).

## 2026-12-04 — Startseite navigation `title` and slogan `heading`

> Note: The next entry covers the page header, which now reads the hero from the menu.

`GET /api/v1/navigation` returns `title` only on Startseite:
`Vier Stangen. Zwei Tore.` plus a newline plus `Eine Leidenschaft.`. Its `heading` is
`Tischfussball aus der Landeshauptstadt`. News still has `heading`
`Was sich bei uns so tut.` and no `title`. The other entries have no `title` either.

Setting Startseite's `title` to `""` made the endpoint return `500` with
`{"message":"Navigation could not be resolved"}`. The reason is not in
`docker compose logs`. It is in `storage/logs/system-2026-12-04.log` inside the
container, as `Navigation title missing: Startseite`. The title was restored
after that check, and the endpoint returned `200` again.

Verified with `curl` against `localhost:8080`. The public header still reads the
hero from site settings; this check did not cover the page.

## 2026-12-04 — Header reads the menu; site settings no longer include the hero

This supersedes the header note in the previous entry. `GET /api/v1/site` returns
`missionTitle`, `missionHeadline`, `missionDescription`, `newsTitle`, and
`communityTitle`. It does not return `heroTitle` or `heroSubtitle`. The Startseite
settings form lists those same five fields. The saved `tfvm_api_site_settings` record
still contains `heroTitle` and `heroSubtitle`; the form and the API no longer read them.

On `/`, the header `h1` is `Vier Stangen. Zwei Tore.` with a line break before
`Eine Leidenschaft.`, and the slogan is `Tischfussball aus der Landeshauptstadt`.
The menu label is still Startseite. The homepage body still shows the mission copy,
`newsTitle`, and `communityTitle` from site settings. `/news` shows News as the big
title and `Was sich bei uns so tut.` as the slogan. The menu label there is News.

Verified with `curl` against `localhost:8080`, `SiteSettings::getFieldConfig()` and
`getSettingsRecord()` inside the cms container, and by reading `header h1` inner text
through CDP on `pnpm dev` (port 3000). The admin settings page redirected to the
backend sign-in, so the form fields were checked through `getFieldConfig()` rather
than the rendered page.

## 2026-12-04 — `next/image` sends relative `/storage` paths through `/_next/image`

> Note: The open check was completed in "CMS image dimensions and `/_next/image` responses".
> `web/middleware.ts` has replaced the rewrites since 2026-12-27.

The news article's featured image, with `src`
`/storage/app/uploads/public/6ac/df2/a49/6acdf2a4944ab103765946.jpg`, is rendered with
a `srcset` of `/_next/image?url=%2Fstorage%2F...` entries from 256w to 3840w (it uses
`width={0}` and a `vw` `sizes`). No `remotePatterns` is configured.

In the installed Next 15.5 source, `next-server.js` fetches a `url` that starts with `/`
through an internal request to the Next router, so the `/storage` and `/public`
rewrites in `web/next.config.ts` reach the CMS. `remotePatterns` is only checked for
absolute URLs.

Verified from the rendered markup in DevTools and by reading
`web/node_modules/next/dist/server/next-server.js` and `image-optimizer.js`. The HTTP
status and content type of a `/_next/image` response were not checked, and no
`/public/...` image was looked at.

## 2026-12-04 — Local `public` is a plain directory, not the live symlink

In the local `tfvm-cms` container, `/var/www/html/public` is a real directory owned by
uid 1000, and `readlink -f public` returns `/var/www/html/public`. On the live host it
is a symlink to `storage/app/media/public` (see "Live layout details"). Code that maps
`/public/...` URLs to files therefore cannot assume they resolve inside `storage`.
`ImageDimensions` checks each URL against the real path of its own top-level folder.

With that check, `ImageDimensions::forUrl()` returned `[1024, 684]` for
`/public/Spielstaetten/Flex-Ludwigsvorstadt/Flex.jpg` and `[1907, 1073]` for
`/storage/app/uploads/public/619/a71/5c4/619a715c4d16e705373914.jpg`. It returned
`null` for an SVG logo, a missing file, `/public/../../../../.env`, an absolute
`http://cms/public/...` URL and a theme path.

Verified with `ls -ld` and `readlink -f` in the container, and by running the class
through `php artisan tinker`.

## 2026-12-04 — CMS image dimensions and `/_next/image` responses

> Note: The next entry corrects two points. The size limits have changed since (see
> `CmsImage.tsx`), and the news list no longer shows images.

This completes the open check in "`next/image` sends relative `/storage` paths through
`/_next/image`".

API: `featured_image` now carries `width` and `height`. `pizza-cat` returns 12000×9000
and `btfv-challenger-im-september-bei-uns` returns 940×788. `vereinsheim-2026` has no
featured image (`null`). `File::getPath()` returns a root-relative `/storage/app/uploads/...`
path once `RELATIVE_LINKS=true`, so `ImageDimensions::forUrl()` can resolve it directly.
`GET /api/v1/pages/orte/spielstaetten` returns its three `/public/Spielstaetten/...`
images with `width="1920" height="1920"`, `width="779" height="344"` and
`width="1024" height="684"`. These were inserted inside the existing multi-line tags.

`annotateHtml()` was run on the `content_html` of all 65 posts. Only `pizza-cat` changed.
Removing the added ` width="…" height="…"` again gave back the original string in every
case. The single image in `vereinsheim-2026` has the absolute source
`http://www.tischfussballvereinigung.de/storage/app/media/uploaded-files/ZF_SF2026.jpeg`,
so it gets no dimensions and the frontend keeps it as a plain `<img>`. `width="100%"`
was replaced by the file's `1024`×`684`. `width="512"` alone gained `height="342"`.

Frontend markup from the Next server on port 3000:

- `/orte/spielstaetten`: the square photo renders at 320×320, the logo at 600×265 and
  the landscape photo at 600×401.
- `/news/pizza-cat`: the featured image renders at 600×450 and the two content images
  at 600×338.
- `/news`: preview images are 300 wide (300×225, 300×251, 300×169). A square GIF renders
  at 320×320, and a portrait PNG at 226×320.
- Each replaced image has inline `width:<n>px;max-width:100%;height:auto` and a 1x/2x
  `srcSet` (640w and 1200w for a 600px image).
- On the article, only the first featured image has `fetchPriority` and a
  `<link rel="preload" as="image">`, and it has no `loading="lazy"`. Every other image
  is lazy.

Optimizer: with `Accept: image/avif,image/webp,*/*`, four `/_next/image` URLs returned
`200 image/webp`. Two were `/public/Spielstaetten/...` images (`w=1200` and `w=640`),
one was a featured image under `/storage/app/uploads/...`, and one was a content image
under `/storage/app/media/uploaded-files/...`.

Layout shift was not measured in a browser. The server HTML already carries `width` and
`height` on every replaced image, which is what reserves the space.

Verified with `curl` against `localhost:8080` and `localhost:3000`, and by running
`annotateHtml()` over every post in `php artisan tinker`. Tinker as `www-data` needs
`-e HOME=/tmp` on `docker exec`, because otherwise psysh fails to write
`/var/www/.config/psysh`.

## 2026-12-04 — CMS images in the browser: rendered sizes and layout shift

> Note: The news list no longer shows images. The large layout shift is still open; see
> `TODO.md`.

This corrects two points in the previous entry. Those points were read from server
markup only.

`priority` on Next 15.5's `Image` adds a `<link rel="preload" as="image">` and turns off
lazy loading, but sets no `fetchpriority` on either the `img` or the link.
`get-img-props.js` only passes `fetchPriority` through when the caller sets it.

On `/news`, the preview images first rendered at 300×268, 300×240 and 199×199
instead of 300×251, 300×169 and 320×320. The image and the excerpt share a
`flex justify-between` row. The default `align-items` stretched the image to the
excerpt's height, and `flex-shrink: 1` squeezed it when the excerpt was long. The
stretch also caused a small image-driven layout shift (0.025). With `shrink-0 self-start`
on the list image class, all five render at their `width`/`height` attributes, and no
layout shift lists an `IMG` source. The homepage list uses the same class, plus `mx-0`.

On `/orte/spielstaetten` the images render at 320×320, 600×265 and 600×401. On
`/news/pizza-cat` the two content images render at 600×338. The featured image renders
at 531×398 because its parent `section.mx-18` is 531 px wide and `max-width: 100%` applies;
the 4:3 proportion is kept. Every `/_next/image` request on the three pages returned 200,
as `image/webp` (`image/gif` for the GIF). That covers `/public/Spielstaetten/...`,
`/storage/app/uploads/...` and `/storage/app/media/uploaded-files/...` sources.

All CMS-backed pages still report one large layout shift (0.57 to 0.93) on a hard load.
`<main>` grows from 46 px to 603 px while the footer moves, before any image has loaded.
`/tfvm/geschichte`, which has no images, shows the same shift. On `/news` and
`/news/pizza-cat`, a separate small shift moves the header and `<main>` down 32 px.
Neither shift comes from images. `/does-not-exist` reports none. The cause was not
investigated.

`pnpm --dir web lint` has 0 errors. `tsc --noEmit` reports three unused imports
(`ArrowUpRight` in `ListNews.tsx`, plus `ColsLayout` and `InfoBlock` in
`news/page.tsx`). The `ListNews.tsx` import is only referenced inside an already
commented-out footer. `news/page.tsx` was not part of this change.

Verified on `pnpm dev` (port 3000, viewport 1281 px wide) with a `layout-shift`
`PerformanceObserver` (`buffered: true`), `getBoundingClientRect()` and resource timing
`responseStatus`/`contentType`, read through CDP after a navigation without snapshots.

## 2026-12-09 — MapLibre in InfoBlock: worker URL and `ssr: false`

> Note: The map components are now in `web/components/venue-block/`. The style is a local file;
> see "Venue map theme is the committed style file".

Next.js 15.5.25 rejects `next/dynamic(..., { ssr: false })` in a Server Component.
The compile error is `` `ssr: false` is not allowed with `next/dynamic` in Server
Components ``. `InfoBlock` stays a server component. The dynamic import lives in the
client component `web/components/info-block/VenueMapBoundary.tsx`, which is what keeps
`VenueMap` out of the server render.

`setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url))`
works on `next dev` (webpack). The worker is emitted as
`/_next/static/media/maplibre-gl-worker.<hash>.mjs` and returns
`200 application/javascript`. No copy into `web/public` was needed. The OpenFreeMap
Liberty style (`https://tiles.openfreemap.org/styles/liberty`) paints tiles, and the
map's `z-0` wrapper stays under the sticky nav (`z-10`): with the map scrolled under
the header, `elementFromPoint` in the nav band hits the nav, not the canvas.

Verified on `pnpm dev` (port 3000) from the compile error, the worker response
headers, and the home page in the browser (tiles, marker, popup, keyboard pan/zoom).

## 2026-12-09 — Venue map theme is Liberty with paint colors replaced

> Note: Superseded by the next entry. `venueMapStyle.ts` no longer exists.

MapLibre does not read the CSS variables in `web/app/globals.css`.
`web/components/info-block/venueMapStyle.ts` fetches
`https://tiles.openfreemap.org/styles/liberty` once, caches the promise, and
replaces paint colors with the site hex palette (`#414245` land, `#0a0a0a` water,
buildings, casings, and label halos, `#f2ef42` main roads and the pin, `#f0f0ed`
side streets and labels, `#5c5a32` parks). Sprite, glyph, and tile URLs stay as
Liberty published them. The map stays on a `#414245` block until that promise
resolves. A failed fetch falls back to the Liberty URL.

On a full load the marker rule lives in the VenueMap CSS chunk
(`/_next/static/css/_app-pages-browser_components_info-block_VenueMap_tsx.css`),
which contains `.maplibregl-marker{position:absolute}`. A hot update during this
check dropped that stylesheet and left the pin in normal flow; reloading the
page put it back.

Verified on `pnpm dev` (port 3000). Home, `/news/pizza-cat`, and
`/tfvm/geschichte` all report tiles loaded, land `#414245`, main roads
`#f2ef42`, minor roads and `highway-name-*` labels `#f0f0ed` with halo
`#0a0a0a`, and rendered names including Kurt-Eisner-Straße. The marker SVG fill
includes `#f2ef42`. On the home page ArrowRight changes the center and a wheel
event changes the zoom. With the map scrolled under the sticky nav (`z-10`,
92px tall), `elementFromPoint` in the nav band hits the nav, and a point just
below the nav hits the canvas.

## 2026-12-09 — Venue map theme is the committed style file

`web/public/maps/venue.json` is the style MapLibre loads from `/maps/venue.json`.
`web/scripts/generate-venue-map-style.mjs` recolors Liberty into that file. It is
a manual maintenance command (`node scripts/generate-venue-map-style.mjs` from
`web/`). Dev and build do not run it. The live Liberty document's sprite, glyph,
and source URLs are already absolute, and the script copies them unchanged.
`sources.openmaptiles.url` stays `https://tiles.openfreemap.org/planet`. That
TileJSON is what supplies the on-map credit (OpenFreeMap, © OpenMapTiles, Data
from OpenStreetMap). The style JSON has no `attribution` field. License notices
for the copy live in `web/public/maps/LICENSE.md`.

Verified on `pnpm dev` (port 3000). `/maps/venue.json` returns 200
`application/json`, and its layer JSON matches the previous recolor. Home,
`/news/pizza-cat`, and `/tfvm/geschichte` load that style with land `#414245`,
main roads `#f2ef42`, minor roads and labels `#f0f0ed`, halo `#0a0a0a`, the
rendered name Kurt-Eisner-Straße, and a marker fill of `#f2ef42`. The attribution
control reads `MapLibre | OpenFreeMap © OpenMapTiles Data from OpenStreetMap`.
On the home page ArrowRight changes the center and `=` changes the zoom from 17
to 18. With the map scrolled under the sticky nav (`z-10`, 92px),
`elementFromPoint` in the nav band hits the nav, and a point just below it hits
the canvas.

## 2026-12-10 — `GET /api/v1/site` returns `venueTitle` last

> Note: Superseded by "Absent Startseite keys are filled" (2026-12-10): missing keys now return
> their defaults.

`curl -H 'Accept: application/json' http://localhost:8080/api/v1/site` returned
HTTP 200. The `data` keys, in order, are `missionTitle`, `missionHeadline`,
`missionDescription`, `newsTitle` (`Aktuelles aus unserem Verein`),
`communityTitle`, and `venueTitle`. `venueTitle` is `""`.

`SiteSettings::getSettingsRecord()->value` for `tfvm_api_site_settings` has no
`venueTitle` key. It still holds `heroTitle` and `heroSubtitle` plus the five
fields the form already saved. A missing key is not a string, so the controller
returns `""`. `initSettingsData()` sets `venueTitle` to `Wir sind hier`; that
default is not in this response because the record already exists.

Verified with that curl and `php artisan tinker` in the `tfvm-cms` container
(`docker compose exec -T -u www-data -e HOME=/tmp cms`).

## 2026-12-10 — `GET /api/v1/site` adds address, coordinates, and info lists

> Note: The values for missing keys are superseded by "Absent Startseite keys are filled"
> (2026-12-10). The range checks still apply.

`curl -H 'Accept: application/json' http://localhost:8080/api/v1/site` returned
HTTP 200. After the six text fields, `data` continues with `venueAddress`
(`""`), `venueLatitude` (`null`), `venueLongitude` (`null`), `infoQrCodes`
(`[]`), and `infoLinks` (`[]`).

`SiteSettings::instance()->value` for `tfvm_api_site_settings` has none of those
keys. A missing address is not a string, so the controller returns `""`. Missing
coordinates are not numbers, so they return `null`. A missing repeater is not an
array, so each list returns `[]`. `initSettingsData()` defines defaults for these
fields; they are absent from this response because the record already exists.
October saves an empty repeater as `null` (`Repeater::processSaveForJson`), which
this controller also returns as `[]`.

The same process checked the helpers without saving settings. Coordinates outside
-90..90 or -180..180 (`90.0001`, `-90.0001`, `180.1`) return `null`; `-90`, `90`,
`-180`, and `180` are kept. `"48.105891"` and `"11.652221"` encode as JSON
numbers `48.105891` and `11.652221`. Repeater rows missing `title` or `url` are
dropped, and a null or empty repeater encodes as `[]`.

Verified with that curl and `php -r` in the `tfvm-cms` container
(`docker compose exec -T -u www-data -e HOME=/tmp cms`).

## 2026-12-10 — `GET /api/v1/site` body recorded for the endpoint docs

> Note: Superseded by the next entry.

`curl -sS -D - -H 'Accept: application/json' http://localhost:8080/api/v1/site`
returned HTTP 200 `application/json`. `data` keys, in order:

- `missionTitle`: `Unsere Leidenschaft`
- `missionHeadline`: `Tischfußball ist Sport.`
- `missionDescription`: `Präzision, Reaktion und Taktik machen Tischfußball zu einem anspruchsvollen Wettkampfsport. Wir fördern Talente, leben den Wettbewerb und setzen uns für die Anerkennung unseres Sports ein.` (one line, no newline)
- `newsTitle`: `Aktuelles aus unserem Verein`
- `communityTitle`: `Gemeinsam am Tisch`
- `venueTitle`: `""`
- `venueAddress`: `""`
- `venueLatitude`: `null`
- `venueLongitude`: `null`
- `infoQrCodes`: `[]`
- `infoLinks`: `[]`

`newsTitle` in this body is `Aktuelles aus unserem Verein`, which differs from the
`initSettingsData()` default `Aktuelles aus dem Verein`. The address, coordinates,
and both lists are the same empty values as the previous entry, not the default
address, `48.105891` / `11.652221`, or the default QR and link rows. This curl did
not re-read the settings record.

Verified with that curl, compared with `initSettingsData()` in
`cms/plugins/tfvm/api/models/SiteSettings.php`.

## 2026-12-10 — Absent Startseite keys are filled; a saved empty list stays empty

> Note: `web/lib/siteCopy.ts` and its built-in copy were removed on 2026-12-29. See "The
> frontend has no editorial content of its own".

`php artisan tinker --execute` in the `tfvm-cms` container read
`system_settings` item `tfvm_api_site_settings` before loading the model. The
stored JSON keys are `heroTitle`, `heroSubtitle`, `missionTitle`,
`missionHeadline`, `missionDescription`, `newsTitle`, `communityTitle`.
`newsTitle` is `Aktuelles aus unserem Verein`. `venueTitle`, `venueAddress`,
the coordinates, `infoQrCodes`, and `infoLinks` are absent. Loading
`SiteSettings::instance()` leaves `newsTitle` as that saved sentence and fills
the absent keys from `initSettingsData()`: `venueTitle` `Wir sind hier`, the
Kurt-Eisner-Straße address, `48.105891` / `11.652221`, two WhatsApp rows, and
three link rows. The raw row was unchanged after that load.

`curl -sS -D - -H 'Accept: application/json' http://localhost:8080/api/v1/site`
returned HTTP 200 `application/json`. `data`, in order:

- `missionTitle`: `Unsere Leidenschaft`
- `missionHeadline`: `Tischfußball ist Sport.`
- `missionDescription`: `Präzision, Reaktion und Taktik machen Tischfußball zu einem anspruchsvollen Wettkampfsport. Wir fördern Talente, leben den Wettbewerb und setzen uns für die Anerkennung unseres Sports ein.` (one line)
- `newsTitle`: `Aktuelles aus unserem Verein`
- `communityTitle`: `Gemeinsam am Tisch`
- `venueTitle`: `Wir sind hier`
- `venueAddress`: `Tischfußballvereinigung München e. V.\nKurt-Eisner-Straße 28\n81735 München\nU5 Haltestelle Quiddestraße (Neuperlach)`
- `venueLatitude`: `48.105891`
- `venueLongitude`: `11.652221`
- `infoQrCodes`: `TFVM Turniere` → `https://chat.whatsapp.com/JTFKNj7SOGCFgFgKe1qMkj`, `TFVM-Smalltalk` → `https://chat.whatsapp.com/FW49Yl9Iace7KdH13TiVBF`
- `infoLinks`: `Mitglied werden` → `/turniere-und-trainings/doppelturnierserie`, `Infos zum Jugendtraining` → `/tfvm/mitglied-werden`, `Monster DYP am Montag` → `/turniere-und-trainings/doppelturnierserie`

On `pnpm dev` (port 3000) the homepage shows those two QR links and three text
links, the address line Kurt-Eisner-Straße 28, and the news heading
`Aktuelles aus unserem Verein`. The same five links are on `/news/pizza-cat`
and `/tfvm/geschichte`. The news index does not render the info block (the
aside in `web/app/(site)/news/page.tsx` is commented out).

`GET /adm/system/settings/update/tfvm/api/site` without a session returned
302 to `/adm/backend/auth`, so the Startseite form itself was not opened.

`linksOr()` in `web/lib/siteCopy.ts` was run from that file in Node after the
type annotations were stripped. `[]` stays `[]`. `undefined`, `null`, and a
non-array use the built-in list. No empty repeater was saved.

Verified with that tinker command (`docker compose exec -T -u www-data -e HOME=/tmp cms`),
that curl, the Node run of `linksOr()`, and the three pages above.

## 2026-12-10 — `/public/*.pdf` can be framed; PDF links open in a dialog

> Note: `PdfLink` is now `PreviewLink`; see "Linked CMS images open in the same dialog as
> PDFs". The link without an accessible name is still open; see `TODO.md`.

`curl -sI http://localhost:3000/public/Organisatorisches/Satzung_TFVM.pdf` through
the Next rewrite returned `200`, `content-type: application/pdf`, and no
`X-Frame-Options`, `Content-Security-Policy`, or `Content-Disposition` header. A
same-origin `<iframe>` therefore shows the file inline. The headers come from the
local CMS Apache; the live host's headers were not checked.

`PdfLink` (`web/components/pdf/PdfLink.tsx`) results on `pnpm dev` (port 3000):

- `/tfvm/vereinsrechtliches`: there is no PDF `iframe` before a click. A plain click
  on Satzung opens a modal `dialog`, titled Satzung, with focus on Schließen. Its
  iframe loads `/public/Organisatorisches/Satzung_TFVM.pdf` (200), and the Chromium
  viewer renders the 5 pages. The new-window link has the same `href`,
  `target="_blank"` and `rel="noopener noreferrer"`. Escape, a click on the backdrop,
  and Schließen each remove the dialog and return focus to the Satzung link. A click
  inside the dialog leaves it open. Ctrl-click opens the PDF in a new tab and opens
  no dialog.
- `/tfvm/mitglied-werden`: the Kickerflat link still wraps its image, served from
  `/_next/image?url=%2Fpublic%2FFlyer%2FKickerflat.png`. Clicking it opens the
  dialog titled `Kickerflat.pdf`, the decoded file name, because the image has
  `alt=""`. The same empty `alt` leaves the link without an accessible name.

The Cursor browser tool's clicks and key presses are untrusted (`isTrusted: false`).
Chromium ignores untrusted events for a dialog's Escape and `closedby` light dismiss,
so that tool cannot test closing. The close checks above used Playwright with system
Chrome 124 in `--headless=new`, which sends trusted input. Chrome 124 has no
`HTMLDialogElement.prototype.closedBy`, so the backdrop close went through the
component's pointer fallback. The native `closedby="any"` path in Cursor's Electron
(Chrome 150, `closedBy` supported) was seen to open and render but was not closed with
trusted input. Chrome's old headless mode reports `navigator.pdfViewerEnabled` as
`false`, and `--headless=new` reports `true`.

Verified with that curl, Playwright (`playwright-core` against `/usr/bin/google-chrome`),
and the Cursor browser, which provided the rendered-PDF screenshots. After a reload
without snapshots, the Next dev overlay showed no issues.

## 2026-12-10 — Plans cover the React frontend only

> Note: The current wording is in `AGENTS.md`. On 2026-12-28 the owner clarified that this
> applies to frontend tasks and does not limit explicitly requested CMS or infrastructure
> work.

Unless the user explicitly asks for a Twig theme change, plans and changes cover only
the React frontend (`web/`). Leave `cms/themes/` untouched, including the header copy
in `cms/themes/tfvm/partials/nav-items.htm` that `docs/navigation.md` asks to keep in
sync.

Source: instruction from the project owner, not a technical check.

## 2026-12-10 — Always put conditional bodies in a braced block on their own lines

> Note: `curly` still enforces the braces. `brace-style` was removed on 2026-12-16 when
> Prettier took over formatting.

Do not write one-line conditions such as `if (!href) return null`. Write the body
inside a braced block on its own line:

```ts
if (!href) {
  return null
}
```

Source: instruction from the project owner, not a technical check.

`web/eslint.config.mjs` enforces this as an error with `curly: ["error", "all"]` and
`"brace-style": ["error", "1tbs", { allowSingleLine: false }]`. `curly: all` also covers
`else`, `for` and `while` bodies. With `allowSingleLine: false`, a block such as
`if (x) { return }` is also rejected when it sits on one line. In ESLint 9.39.5,
`brace-style` is a deprecated core rule (its replacement is in `@stylistic`), but it
still runs and auto-fixes.

`eslint --fix` adds the braces but leaves the moved body and the closing `}` at
column 0. Re-indent them afterwards. Run on 2026-12-10, it fixed 27 statements in 7 files
under `web/`, and `pnpm lint` then reported no errors. Afterwards,
`node scripts/generate-venue-map-style.mjs` rewrote `public/maps/venue.json`
byte-identical to the committed file. The image and PDF dialog checks in the next entry
still passed.

## 2026-12-10 — Linked CMS images open in the same dialog as PDFs

`PdfLink` was renamed to `PreviewLink` (`web/components/preview/PreviewLink.tsx`) and
takes `kind: 'pdf' | 'image'`. `web/lib/cmsHtml.tsx` uses `kind="image"` for links
whose `href` ends in jpg/jpeg/png/gif/webp/avif and starts with `/storage/` or
`/public/`. The dialog shows the image with `next/image` (`fill`, `object-contain`).
The dialog title comes from the link text, then from the `alt` of an `<img>` inside
the link, then from the file name.

A scan of the local API (`/api/v1/pages/{path}` for the 18 paths in
`/api/v1/navigation`, and `/api/v1/posts/{slug}` for the first 50 posts) found one
`<a>` pointing at an image file. It is on CMS page `/tut/kjt` (public path
`/turniere-und-trainings/jugendtraining`): the thumbnail
`/public/Flyer/tfvm-flyer_jtraining-2026-v2-front-thumb.jpg` (`alt="Flyer Training"`)
links to `/public/Flyer/tfvm-flyer_jtraining-2026-v2-front.jpg`.

Results on `pnpm dev` (port 3000), using Playwright with system Chrome in `--headless=new`
at a 1280×900 viewport:

- A plain click opens a dialog titled `Flyer Training` with no iframe and focus on
  Schließen. The image loads from
  `/_next/image?url=%2Fpublic%2FFlyer%2Ftfvm-flyer_jtraining-2026-v2-front.jpg&w=1200&q=75`
  (`200 image/webp`, 1152×1628 natural size). The new-window link points to the
  original `.jpg`.
- Escape, a click on the backdrop, and Schließen each close the dialog. After Escape,
  focus is back on the link. A click on the image inside the dialog leaves it open.
- Ctrl-click opens the `.jpg` in a new tab and opens no dialog.
- `/tfvm/vereinsrechtliches`: Satzung still opens the PDF dialog with the iframe
  `/public/Organisatorisches/Satzung_TFVM.pdf`.
- There were no page errors.

## 2026-12-11 — The stale `cms` bind mount recurred; force-recreate was enough

Same symptom as the 2026-12-02 entry: `docker compose ps` showed `tfvm-cms` up, but
`docker exec tfvm-cms ls /var/www/html` printed nothing and every request logged
`script '/var/www/html/index.php' not found or unable to stat`. `curl` against
`http://localhost:8080/api/v1/navigation` returned 404, and the Next production server
repeated `Error: API request failed (404)` for every page render. The container had
been up 10 minutes and the db was healthy, so neither status told anything.

This time `docker compose up -d --force-recreate cms` alone fixed it; no clean Docker
restart was needed. Afterwards `/api/v1/navigation` and `/api/v1/site` returned 200, and
a probe file written on the host appeared in the container within 2 seconds, so editor
saves propagate again.

Worth checking first when the frontend 404s on every CMS call, because the container
looks healthy either way.

Verified with `docker compose ps`, `docker compose logs cms`,
`docker exec tfvm-cms ls /var/www/html`, two curls, and a probe-file write.

## 2026-12-11 — `next start` on a non-default port, and the standalone warning

`web/package.json`'s `start` script hard-coded `--port 3000`, so
`pnpm --dir web start --port 3005` expanded to `next start --port 3000 --port 3005`.
Commander keeps the last occurrence, so it did listen on 3005, but `--port:3005` and
`--p 3005` both failed with `unknown option`. The script now reads `next start`; Next's
own default is 3000, so `pnpm --dir web start` is unchanged and `--port` works.

`next start` also warns `"next start" does not work with "output: standalone"
configuration`. The server still runs. To exercise the real production entry point
locally, copy `public` and `.next/static` into `.next/standalone` (what `web/Dockerfile`
does) and run `PORT=3005 node .next/standalone/server.js`; `.next/standalone` carries no
`.env.local`, so `CMS_ORIGIN` has to be passed on the command line.

Verified from the terminal transcript of those four invocations and by reading
`web/Dockerfile`.

## 2026-12-11 — The `web` container is behind the `prod` profile, so `startProd` skips it

> Note: The image was rebuilt on 2026-12-27, so the remarks about its age no longer apply.
>
> Note: On 2026-12-30 `startProd` was changed to
> `docker compose --profile prod up --build`.
>
> Note: On 2026-12-30 the scripts were renamed to `startProdLike` and `endProdLike`.
> They start and stop the local Compose stack, not a production host.

`docker compose config --services` lists only `db` and `cms`.
`docker compose --profile prod config --services` adds `web`. The `web` service in
`docker-compose.yml` sets `profiles: [prod]`, so `docker compose up` — which is what
`pnpm --dir web startProd` runs — starts the CMS and the database and never builds or
runs the Next frontend. Starting it needs `docker compose --profile prod up`. That
service publishes `3000:3000`, so `pnpm dev` has to be stopped first. `phpmyadmin` is
likewise behind a `dev` profile.

`docs/go-live.md` calls the `web` service "the local `web` service in
`docker-compose.yml`" as the handover template, which is accurate, but nothing in the
default `up` exercises it.

`tfvmapp-web:latest` exists and was created 2026-09-22, so the image has not been
rebuilt since. Running it (`--network tfvmapp_default`, `CMS_ORIGIN=http://cms`) served
`/` as 200, and the CSS and webpack chunk referenced in that HTML returned 200 from
`/_next/static/...`. `/app/public` exists in the image but is empty, because `web/public`
was empty at that build date; `/maps/venue.json` and `/favicon.ico` therefore 404 there.
So the three `COPY` lines in `web/Dockerfile` do put `.next/static` and `public` where
the standalone server expects them; only the image's age explains the missing assets.

Verified with those two `docker compose config --services` calls, `docker image inspect`,
`docker run` plus curls against the container, and `docker exec ... ls /app/public`.

## 2026-12-11 — CMS HTML parsing is not a cost; the serial CMS round-trips are

Measured against the production build (`pnpm --dir web build`, `pnpm --dir web start
--port 3005`) with the local CMS container, and with a microbenchmark that uses the same
`html-react-parser` 6.1.8 from `web/node_modules` and the same `replace()` logic as
`web/lib/cmsHtml.tsx`, on the real content of all 64 posts and every navigation page.

Content is small. The largest HTML in the site is `content_html` of
`/api/v1/pages/orte/spielstaetten` at 48 KB; the largest post is 5.0 KB and the median
post is 517 bytes. All 55 non-empty documents together are 112 KB.

Parsing that content into React elements, p50 per document:

| work | 48 KB page | 5 KB post |
| --- | --- | --- |
| `rewriteCmsHrefs` regex | 0.044 ms | 0.007 ms |
| `parse()` incl. `replace()` | 1.29 ms | 0.39 ms |
| `renderToStaticMarkup` of the tree | 0.24 ms | 0.15 ms |

The `replace()` callback — the PDF/image/`img` filtering — accounts for 0.1 ms of that
1.29 ms (`parse()` without options is 0.60 ms, with options 0.71 ms). Parsing every
document in the site in one pass is 5.2 ms.

End to end on port 3005, p50 over 30 warm requests: `/orte/spielstaetten` (48 KB of CMS
HTML) 109 ms, `/saison/aktuell/team1` (0.2 KB) 115 ms, `/news/pizza-cat` 99 ms, `/news`
80 ms. Document size does not move page latency.

What the ~110 ms is: a page view makes 2–3 CMS calls (`/navigation`, `/site`, and the
page or post; `/news` makes only 2), confirmed by watching the CMS access log during
single requests. One call is 44 ms p50; three issued in series are 114 ms, and
`Promise.all` over the same three is 46 ms. Every call passes `cache: 'no-store'` with
`dynamic = 'force-dynamic'` on both routes, so nothing is reused between requests. The
next entry changes this and has the per-fetch timeline.

Under 8 concurrent clients the big page does drop to 16.9 req/s against 24.0 req/s for
the small one, but the CMS alone shows the same split — 59.5 req/s for
`/api/v1/pages/orte/spielstaetten` against 95.2 req/s for the small page — so October,
not the parser, is the throughput limit.

Payload cost: the parsed element tree is serialized into the RSC flight payload, which
grows from 44.6 KB to 96.9 KB when the 48 KB document is added, and the whole response
from 88.9 KB to 191 KB (61 KB gzipped). The tree costs roughly what inlining the raw
HTML string would, so `dangerouslySetInnerHTML` would not save meaningful bytes either.

Benchmarking needed the 60/min API throttle raised temporarily in
`cms/plugins/tfvm/api/Plugin.php` plus `php artisan cache:clear`, and it was put back to
`Limit::perMinute(60)` afterwards. With the limit in place, 26 page views in about five
seconds exhausted it, after which `[...slug]` pages returned 500 while `/`, `/news` and
`/news/<slug>` stayed 200 and showed their error fallbacks. That matches the
2026-11-16 entry above.

## 2026-12-11 — Page latency halved by caching the menu and site copy, and by `cache()`

> Note: Posts and pages are cached too since the next entry. Member verification was removed
> on 2026-12-27. `loadSiteCopy` and `builtinSiteCopy` were removed on 2026-12-29; the routes
> that show the info block now start the request themselves.

Measured by logging the start and end of every call in `request()` (`web/lib/cms.ts`)
against the production build on port 3005, which showed what the previous entry's
round-trip numbers could not: which calls overlap.

Before, for `/orte/spielstaetten` (offsets from the first call):

```
   0.0 ms  start /api/v1/navigation      (34 ms)
   2.0 ms  start /api/v1/pages/orte/...  (40 ms)
   2.7 ms  start /api/v1/pages/orte/...  (40 ms)
  43.7 ms  start /api/v1/site            (25 ms)
```

So `/navigation` already ran alongside the page fetch — the layout does not block it.
Two other things did cost time. The page or post was fetched **twice**, once by
`generateMetadata` and once by the route; the two run in separate render passes, so
Next's per-render `fetch` memoization does not join them, and both reach October.
And `/site` only started after the page fetch had finished, because `InfoBlock` sits in
the subtree the route returns and the route `await`s its own promise first.

Three changes, all in `web/lib/cms.ts` except the last:

- `fetchPost` and `fetchPage` are wrapped in React `cache()`. That does join the
  metadata pass and the render pass: the duplicate call is gone.
- `fetchNavigation` and `fetchSite` pass `next: { revalidate: 60 }` instead of
  `cache: 'no-store'`. **`revalidate` is honoured even though both routes export
  `dynamic = 'force-dynamic'`** — verified, not assumed: those two calls now return in
  2–4 ms instead of 25–36 ms, and over 10 page views spread across 150 s the CMS logged
  3 `/navigation` and 3 `/site` hits (once per minute) against 10 for the post. Posts
  and pages are left uncached, so content edits still appear immediately.
- `SiteFrame` calls `void loadSiteCopy()` so the site copy starts next to the
  navigation request rather than after the page fetch. `loadSiteCopy` catches its own
  errors, so the floating promise cannot reject unhandled.

`request()` took `(path, body?)` and now takes `(path, { body?, revalidate? })`, which
only `verifyMember` passes a body to.

Result, p50 of 30 warm requests on port 3005, with the API throttle temporarily raised
during both runs so no measurement hit a 429:

| page | before | after |
| --- | --- | --- |
| `/news` | 80 ms | 49 ms |
| `/news/pizza-cat` | 99 ms | 46 ms |
| `/news/<biggest post>` | 106 ms | 46 ms |
| `/saison/aktuell/team1` | 115 ms | 49 ms |
| `/orte/spielstaetten` | 109 ms | 57 ms |

CMS load per page view fell from 3–4 calls to 1: 30 page views across three routes cost
33 CMS requests (30 posts/pages, plus 2 `/navigation` and 1 `/site` for the whole run).
Against the 60/min throttle that is roughly 60 page views per minute rather than 15–20.

Responses are byte-identical before and after (`/orte/spielstaetten` 190,956 vs 190,999
bytes, the difference being generated ids; same `svg`, info-link and heading counts), so
nothing dropped out of the tree. A halved response size seen during one benchmark run
was the throttle degrading `InfoBlock` to `builtinSiteCopy` mid-run, not a regression.

`members-verify` was checked through the real form in the browser after the `request()`
signature change: a valid member code returns the active-player message with the member's
name and code (personal data removed from this entry on 2026-12-28).
`tsc --noEmit` and `pnpm lint` are clean, and all eleven public routes return 200.

Note for future benchmarking: `next start` prints `"next start" does not work with
"output: standalone"`, and a `pnpm build` while `pnpm dev` is running stops the dev
server on port 3000.

## 2026-12-11 — Content fetches cached for 60 s; errors are not

`fetchPosts`, `fetchPost` and `fetchPage` now pass `next: { revalidate: contentRevalidate }`
with `contentRevalidate = 60`, beside the existing `shellRevalidate = 60` for navigation
and site copy. `fetchPosts` is also wrapped in React `cache()` so `ListNews`'s
`use(result(...))` does not open a second memoized fetch on `/news`. HTML stays
uncached (`dynamic = 'force-dynamic'` unchanged).

### Errors are not cached (so no `unstable_cache` fallback)

Probed on the production build on port 3005:

- **404:** two requests to `/news/kein-solcher-post` five seconds apart each produced a
  CMS hit for `/api/v1/posts/kein-solcher-post`. Both page responses were 404. Error
  responses are not kept in the Data Cache.
- **429:** with `contentRevalidate` temporarily raised to 300 so the entry would outlive
  the throttle window, a cold server, and the CMS burned past 60/min: while throttled,
  `/news/pizza-cat` rendered the news error fallback (HTTP 200 with the German error
  copy — not 500; the detail route catches non-404 CMS failures). After the throttle
  reset the same URL returned the real post and the CMS logged a fresh 200. A 429 is
  not pinned for the lifetime.

Because only successful bodies are reused, the `next: { revalidate }` path on `fetch`
is enough. The `unstable_cache` fallback (cache only after a successful return, move
shell fetches onto it too) was **not** applied.

### CMS load

Ten views of `/news/pizza-cat` spaced 15 s apart (~2.25 min) produced **3** CMS hits
each for `/posts/pizza-cat`, `/navigation` and `/site` — one set per minute, not per
view. Steady-state content cost is roughly one CMS call per cached URL per minute.

### Latency

p50 of 30 warm requests on port 3005, throttle temporarily raised to
`Limit::perMinute(100000)` then restored to 60 (`git diff` on `Plugin.php` empty
afterwards):

| page | before content cache | after |
| --- | --- | --- |
| `/news` | 49 ms | 43 ms |
| `/news/pizza-cat` | 46 ms | 34 ms |
| `/news/<biggest post>` | 46 ms | 39 ms |
| `/saison/aktuell/team1` | 49 ms | 58 ms (min 25) |
| `/orte/spielstaetten` | 57 ms | 76 ms (min 46) |

Post and list routes dropped as expected. The two page routes' p50s rose in this run
while their minima (25 ms / 46 ms) sit at or below the previous p50 — the spread matches
stale-while-revalidate samples paying a CMS round-trip mid-bench; CMS itself was also
slower that day (`/api/v1/pages/orte/spielstaetten` p50 73 ms). Not the 15–25 ms
render-only floor the plan hoped for on every route, but content is no longer on the
critical path when the Data Cache hits.

A 404 is a poor render-only floor here: errors are uncached, so each miss still hits
the CMS (post 404 p50 66 ms). Prefer a warm cache-hit minimum, or a route that makes
no CMS calls, once member verification is gone.

### Editor-visible freshness

Editing `cms/themes/tfvm/pages/tfvm/vereinsrechtliches.htm` and polling
`/tfvm/vereinsrechtliches` every 10 s, after a cold Next restart warmed on the clean
page:

- The CMS API shows the marker **immediately** only after `php artisan cache:clear` —
  October caches theme page output; a file append alone is not enough to prove the
  delay belongs to Next.
- Frontend: marker absent through the **60 s** sample, present from **70 s** onward.
  That is the stale-while-revalidate pattern: the first request after expiry can still
  serve the old body while refreshing in the background; the next visit is fresh. So
  "up to a minute" for editors is really "up to a minute, then one more visit".
- Theme file reverted; CMS marker gone after another `cache:clear`.

**Lifetime decided at 60 s** — same as the shell, easy to explain to editors, and a
webhook/`revalidateTag` on publish remains the path to a longer lifetime later.

`tsc --noEmit` and `pnpm lint` are clean; the nine listed public routes return 200 on
port 3005.

## 2026-12-16 — `GET /api/v1/site` returns `instagramTitle`

`instagramTitle` is a new site-settings field. It holds the section title above the Instagram
preview on the homepage, which used to be hard-coded in `InstagramFeed.tsx`. Checked with
`curl http://localhost:8080/api/v1/site` against the local `tfvm-cms` container: the key comes
back between `missionDescription` and `newsTitle` as `Neues von den Stangen`. The saved record
in the local database does not contain the key yet, so this is the `initSettingsData()` default
filled in by `fillAbsentSettings()`. No migration or re-save was needed. Not yet checked on the
live host.

## 2026-12-27 — Home page without `force-dynamic`: build, staleness, CMS outage

> Note: The recommendation and the failing image build are superseded by "Runtime-only CMS
> access for the `web` image" (2026-12-27).
> `loadSiteCopy` and `builtinSiteCopy` were removed on 2026-12-29.

Run in a worktree of `5d22823` (`../tfvm-test-dynamic`, branch `test/no-force-dynamic`) with
only `export const dynamic = 'force-dynamic'` removed from `web/app/(home)/page.tsx`. Each
build started from `rm -rf .next`, so no Data Cache from an earlier build was reused. Served
with `PORT=3005 node .next/standalone/server.js` and the `.env.local` values exported
(`INSTAGRAM_ACCESS_TOKEN` and `INSTAGRAM_USER_ID` were set).

### A build with the CMS down fails already on `main`

With `docker compose stop cms`, `pnpm build` fails with `TypeError: fetch failed`
(`ECONNREFUSED 127.0.0.1:8080`). Next stops at the first failing page. With
`experimental.prerenderEarlyExit: false` set temporarily, the full list was:

- line removed: `/`, `/_not-found`, `/members-verify`
- line kept (as on `main`): `/_not-found`, `/members-verify`

So removing the line does not change whether a CMS-less build fails. Every static page fails
on the navigation fetch; `/_not-found` renders nothing but the root layout. Every consumer of
`fetchNavigation()` already sits inside an `AsyncBoundary`: `SiteNav` (root layout and sticky
header) and `SectionHeading` (via `SiteFrame`). The prerender still fails, so wrapping the
call in an error boundary does not make a CMS-less build pass. Only a loader that catches
the error itself, the way `loadSiteCopy` does, would avoid the failure. That fix is inferred
and was not tried. `loadSiteCopy` catches its own errors, so `builtinSiteCopy` is never the
cause. No static HTML is produced, so there is no fallback-baked page to observe. The
consequence for `docker compose --profile prod build web` (`CMS_ORIGIN` unset at build time,
so `localhost:8080` inside the builder) was confirmed later; see "Docker image build" below.

### With the CMS up, `/` becomes ISR

The route table shows `○ /` with `Revalidate 1m`, `Expire 1y`. `.next/server/app/index.html`
contains the CMS `newsTitle` (`Aktuelles aus unserem Verein`, not the built-in `…aus dem
Verein`), the four current posts, and 16 `cdninstagram` URLs, with no `Couldn't load` text.
The build made 1 `/navigation`, 1 `/posts?page=1&per_page=4` and 2 `/site` calls.

The response header changes from `private, no-cache, no-store, max-age=0, must-revalidate`
to `s-maxage=60, stale-while-revalidate=31535940`. A CDN or proxy in front of Next would
be allowed to cache `/` with that header; none exists locally, so this was not tested further.

### Editor-visible staleness

The `pizza-cat` title was changed with `php artisan tinker` 15 s after the page was
regenerated, then `/` was polled every 10 s. It stayed `HIT` with the old title through
41 s. At 51 s it answered `STALE` with the old title, and from 61 s on it showed the new
title. The rebuild fetched fresh posts, so the 60 s Data Cache did not add a second
delay here. This is the same "up to a minute, then one more visit" as the 2026-12-11
content-cache entry. The title was reverted afterwards.

### CMS outage at runtime

Line removed: with the CMS stopped for 169 s and `/` polled every 12 s, every response was
200 with identical bytes, the CMS copy, four posts and Instagram images. The server logged
`fetch failed` on each background refetch, yet `index.html` on disk was rewritten during
the outage with the same content, rebuilt from Data Cache entries. After `docker compose
start cms`, the first request was `STALE`, the rebuild succeeded, and no further errors
were logged.

Line kept (baseline build): the same 97 s outage test also returned 200 with the full CMS
content on every request, because each render reads the stale Data Cache entries. Surviving
a CMS outage is therefore not a benefit of removing the line.

### CMS load and latency

19 views of `/`, 10 s apart (about 190 s), cost 3 `/navigation`, 3 `/posts` and 3 `/site`
calls both with and without the line, which works out to one set per minute. The
Data Cache already makes `/` independent of view count. Removing the line does not reduce
CMS calls; the 2026-12-11 "1 call per view" figure was from before content fetches were
cached.

Warm latency, 30 sequential `curl` requests: p50 5.1 ms (min 3.6, max 9.2) without the
line, against 50.6 ms (min 35.2, max 93.1) with it.

During the baseline run the CMS log also showed `GET /api/v1/pages/_next/static/...` and
`/api/v1/pages/assets/images/...` requests that the `curl` loop did not make. Without
`.next/static` copied into the standalone folder, a browser loading a page on 3005 sends
asset requests into the `[...slug]` catch-all, which then asks the CMS for them. Who made
that browser load was not identified.

### Owner context for the `force-dynamic` decision

We run the CMS ourselves, so its availability during builds and deploys is under our
control. A build can be ordered to run only while the CMS is reachable. Weigh that before
treating "the build needs the CMS" as an argument for `force-dynamic`. The `web` Docker
build would still need a reachable `CMS_ORIGIN` at build time; today it is only set at
runtime.

Source: instruction from the project owner, not a technical check.

### Docker image build (`docker compose --profile prod build web`)

Run from the worktree with `--progress=plain`, with `tfvm-cms` up on the host. Both builds
fail in `RUN pnpm build` with `TypeError: fetch failed`, `ECONNREFUSED`. The builder has no
`CMS_ORIGIN`, so `cms.ts` uses `http://localhost:8080`, and nothing listens there inside
the build container.

- line removed: compiles (about 34 s), then fails prerendering `/_not-found`
- line kept (`HEAD` as committed, via `git stash` of the one-line change): fails
  prerendering `/members-verify`

So the production `web` image cannot be built from `HEAD` today, with or without the
line. The only local `tfvmapp-web:latest` image dates from 2026-09-22, and its container
`tfvm-web` exited 3 months ago. Fixing the build means giving the builder a reachable
CMS, for example a build arg for `CMS_ORIGIN` plus a network the builder can use, or
making the static pages tolerate a missing CMS. Neither was tried.

### Recommendation: replace `force-dynamic` with `export const revalidate = 60`

Superseded the same day: the project owner chose a CMS-independent build over the ISR
latency gain. See "Runtime-only CMS access for the `web` image" below.

Removing the line was measured to make `/` ISR with `Revalidate 1m`, cut warm p50 from
about 50 ms to about 5 ms, leave CMS calls at one set per minute, keep the same outage
behaviour, and keep editor-visible staleness at "up to a minute, then one more visit",
the same as before. The build already needs the CMS with the line kept, so removing it
adds no new build requirement.

An explicit `export const revalidate = 60` is preferred over a bare removal. The measured
`1m` comes from the lowest fetch-level `revalidate` in `cms.ts` (`contentRevalidate` and
`shellRevalidate`). A segment value keeps the page at 60 s if those constants are raised
later. That this produces the same route table and behaviour as the bare removal is
inferred from how Next combines segment and fetch revalidation, and was not built.

Two things to keep in mind, both inferred and not tested. First, the HTML baked at build
time reflects whichever CMS the build reached, so a build against a local CMS would serve
local content until the first regeneration. Second, `s-maxage=60` lets any future CDN cache
`/`.

Logs from these builds were kept in `../tfvm-test-dynamic/.test-results/` until the
worktree was removed. They were not preserved.

## 2026-12-27 — Member verification removed from the React app and the API

This supersedes the `/members-verify` notes in earlier entries. The Next route, its server
action, `verifyMember()`, `POST /api/v1/members/verify` and the "Mitglieder Verifikation"
item in `NavigationMenu.php` are gone. `request()` in `web/lib/cms.ts` is GET-only now.

The Twig page `dadm/mitglieder-verifizierung.htm` and its entry in `nav-items.htm` were left
in place. That page has its own AJAX handler and does not use the API; it still returns 200
on `localhost:8080/members-verify`.

`GET /api/v1/navigation` returns 200 without the item, and `POST /api/v1/members/verify`
returns 404. `pnpm lint`, `pnpm build` and `tsc --noEmit` pass. The only prerendered route
left in the build output is `/_not-found`.

Verified with `curl` against the local `tfvm-cms` container and the `pnpm build` output.

## 2026-12-27 — Runtime-only CMS access for the `web` image

> Note: The resulting requirements are in `architecture.md`. The built-in site copy mentioned
> below was removed on 2026-12-29.

Decision by the project owner: the production image must build without a CMS and get all
environment settings at runtime. The ISR latency gain (about 5 ms against 50 ms) was not
worth a build that depends on the CMS.

Change: `export const dynamic = 'force-dynamic'` in `web/app/layout.tsx` (the three
page-level copies were removed), and `web/middleware.ts` (`runtime: 'nodejs'`) proxies
`/api`, `/adm`, `/adm/*`, `/dynamic`, `/public` and `/storage` to `process.env.CMS_ORIGIN`.
`rewrites()` was removed from `web/next.config.ts`: its destinations were resolved at build
time into `.next/routes-manifest.json` (`"destination":"http://localhost:8080/api/:path*"`
in the dev build), so a container's `CMS_ORIGIN` never reached them. Compose now also passes
`INSTAGRAM_ACCESS_TOKEN` and `INSTAGRAM_USER_ID` to `web`; before, the production feed would
have been empty.

### Data Cache is kept under `force-dynamic`

In Next 15.5.25 `force-dynamic` only changes fetches without any cache option
(`lib/patch-fetch.js`, `noFetchConfigAndForceDynamic`). Every CMS and Instagram fetch sets
`revalidate`. Measured on the image: 19 views of `/`, 10 s apart (192 s), cost 3
`/navigation`, 3 `/site` and 4 `/posts` calls, about one set per minute as before. With the
CMS stopped for 72 s, `/` returned 200 with the full CMS content on every request;
`/api/v1/site` returned 500 and recovered after `docker compose start cms`.

### Build with the CMS stopped

`docker compose stop cms`, then `docker compose --profile prod build --no-cache
--progress=plain web`. Only the base image and `WORKDIR` were `CACHED`; `RUN pnpm build`
ran in full (108 s) and succeeded. Every route is `ƒ`, including `/_not-found`.

Inside the image (`docker run --rm --entrypoint sh tfvmapp-web -c 'grep -rIlF … /app'`):
no current post titles, no CMS `newsTitle` (`Aktuelles aus unserem Verein`), no
`cdninstagram`, no `http://cms`, no `tfvm-cms`. `localhost:8080` occurs only in the
`process.env.CMS_ORIGIN ?? 'http://localhost:8080'` fallbacks of `cms.ts` (chunk `655.js`)
and `middleware.js`. `routes-manifest.json` has empty rewrite lists. The only HTML file is
Next's built-in `pages/500.html`. The Node middleware appears in
`server/functions-config-manifest.json`, not in `middleware-manifest.json`.

### One image, several `CMS_ORIGIN` values

The same image ID ran on `tfvmapp_default` with `CMS_ORIGIN=http://cms`, `http://tfvm-cms`
and `http://no-such-cms`. Both valid values served `/`, `/news`, `/news/pizza-cat`,
`/saison/aktuell/mitmachen`, `/api/v1/site`, a `/storage` PNG and its `/_next/image` URL
with 200 and identical sizes. So `next/image` reaches `/storage` through the middleware. With
the invalid value, `/api`, `/storage` and `/adm` returned 500, `/_next/image` 400, the CMS
page 500, and `/`, `/news` and the post 200 with error fallbacks and the built-in site copy.

### October backend through Next: unchanged, and not really used

Driven with `curl` and a temporary local superuser (deleted afterwards), first on the old
rewrites (`pnpm dev`), then through the middleware (image on 3011), against the local CMS.
Results were the same in both: signin page 200 with `october_session`; wrong password
200; bad `_token` 302; correct login 302 with `admin_auth`; AJAX `onSave`
(`X-AJAX-HANDLER`, `X-CSRF-TOKEN`) created a post; a 13 KB featured-image upload via
`formFeaturedImages::onUpload` arrived byte-identical; signout cleared `admin_auth`. Test
posts and files were deleted with `tinker`.

October builds absolute URLs from the request `Host` (`LINK_POLICY=detect`; a direct request
with `Host: example.test:3000` got `Location: http://example.test:3000/...`). Both the old
rewrites and the middleware send the CMS's own host, so `Location`, form actions and most
asset URLs point at `CMS_ORIGIN`: `http://localhost:8080` in dev, `http://cms` in the image.
A browser therefore leaves Next after the first `/adm` response. In production `http://cms`
does not resolve for visitors. This existed before the change; it is listed as open in
`docs/go-live.md`.

`/modules` was never proxied. October's relative `/modules/...` URLs reach the `[...slug]`
catch-all, which asks `GET /api/v1/pages/modules/...` and returns 404, before and after.

### Uploads over 10 MB fail through Next, before and after

A 12.6 MB upload through Next failed with 500 after about 30 s, both on the old rewrites
and through the middleware: `Request body exceeded 10MB … Failed to proxy … socket hang up`.
Next 15.5.25 sets up a 10 MB request-body clone for every request
(`router-utils/resolve-routes.js`, `experimental.middlewareClientMaxBodySize`, default
`10485760`), not only for middleware. Direct to the CMS the same file arrived intact (PHP
allows 64 MB, `docker/php/php.ini`). Not changed: it is not a regression.

### Routes not affected

Static assets, `public/` files (`/assets/images/tfvm-logo.svg`, `/maps/*`), the redirects
`/story/:slug`, `/medien` and `/kalender`, and unknown paths (404) behave as before, and
none of them reached the CMS log. `pnpm dev` picks up the middleware: pages, `/api`,
`/storage` and `/adm` work. `pnpm lint` and `tsc --noEmit` pass. A local `pnpm build` was
not run separately, because `pnpm dev` was up; the Docker build runs the same command.

## 2026-12-28 — What a fresh checkout needs, and where it comes from

Compared `tfvm-dev.zip` (SHA-256 `1b4f69d3…f22d1`) with `cms/` file by file (CRC). Outside
`storage/`, every untracked file in `cms/` is identical to
the archive, so Git plus the archive gives the complete CMS code. Tracked files that differ
from it: `config/system.php`, `bootstrap/app.php`, `pages/media/medien.htm`,
`partials/nav-items.htm`; new: `pages/media/instagram.htm` and `plugins/tfvm/api`. The
archive has no SQL dump. `composer.lock` matches `vendor/`, but 13 packages come from
`gateway.octobercms.com` (licence login) and `nolan/blogsearch` is not in Composer.

`scripts/provision-cms.sh` overlays the archive without overwriting files. Archive files are
`0640`, so the script opens them for Apache's user. Tested in a fresh clone as a separate
Compose project: `git status` stayed clean, a second run changed no file, a wrong archive and
a missing dump each stopped with a message. The import, `october:migrate` (registers
`Tfvm.Api` 1.0.1), the upload copy (21 files), backend login, pages, images, PDFs and
`/_next/image` worked. All 5 featured images returned 200 both before and after
`RELATIVE_LINKS=true`, which was set after the copy.

## 2026-12-28 — Sensitive CMS files were readable over HTTP; allowlist in Apache

> Note: Whether the member card images may stay public is unresolved; see `go-live.md`.

Requested one existing file per path and compared the response hash with the file on disk;
no contents were printed. Before: Apache served 20 of 24 sensitive files unchanged (`.env`,
`auth.json`, Composer files, theme sources, `themes/tfvm/.git`, logs, sessions, cache). Next
served 5 of them, all under `/storage`, because it proxies that whole path.

`docker/php/000-default.conf` now serves files only from `assets/` and `resources/` folders
in `modules`, `plugins` and `themes`, and from `public`, `static`, `dynamic/public`,
`storage/app/{media,resources,uploads/public}` and `storage/temp/public`. Everything else
goes to October. After: 0 of 24 through Apache and Next; all 18 public samples still load,
as do the 69 assets of four backend pages. The change needs `docker compose build cms`.

`storage/app/media/mastore-2026/mastore-2026-verify.csv` is a member list (97 rows, with
email addresses) in a public folder. CSV files under `storage/app/media` are blocked too.
`/members-verify` and `/dadm/macp` read it from disk; `/dadm/macp` is a hidden page and
returns 404 without a backend login. The member card PNGs next to it are still public.

Only the local image was tested. The Nethavn servers were not requested.

## 2026-12-28 — MariaDB initialisation, credentials and Compose behaviour

- With `MARIADB_DATABASE` set, the image creates the database before the init scripts run,
  and the Adminer dump's plain `CREATE DATABASE` fails (`ERROR 1007`, container exits).
  Without it, a `mariadb-dump` export has no database to go into. `init.sh` handles both and
  was tested with both. It also sets `utf8mb4_unicode_ci`, because the server default is
  `utf8mb4_uca1400_ai_ci`.
- The variables are ignored when the volume already holds a database. The existing local
  volume kept its data and login (row counts compared before and after).
- `DB_*` from the container environment take precedence over October's `.env` file.
- The dump and `local.env` are mounted with `create_host_path: false`, so Compose reports a
  missing file instead of creating a directory with its name.
- After an editor replaces `local.env`, `docker compose restart cms` fails on Docker Desktop
  with a mount error. `docker compose up -d --force-recreate cms` works.
- Ports bound to `127.0.0.1` in WSL are reachable from Windows as `localhost` and not on the
  WSL network address.
- The seed dump has maintenance mode on: theme pages return 503, while `/api/v1/*` and the
  backend return 200.

## 2026-12-29 — Playwright setup: browser choice, API calls and image contents

Topic: Tooling and browser checks

- `playwright cli` (1.66.1) starts the installed Google Chrome when no browser is configured,
  here version 124 instead of the Chromium 161 the tests use. `browserName: "chromium"` in
  `web/.playwright/cli.config.json` is enough to get the same browser as the tests. The file
  is found relative to the working directory, which `pnpm --dir web` sets to `web/`.
- A smoke run against a freshly started production container makes 5 API calls: site,
  navigation, one page and two post lists. The limit is 60 per minute. The caches answer the
  rest.
- With an unreachable `CMS_ORIGIN`, `/` and `/news` still return 200, and all four smoke
  tests fail. A status check alone would not notice the outage.
- One changed word in the stub fails the visual test at both sizes (215 and 146 pixels).
  Without changes, repeated runs pass and leave the approved images untouched.
- The production image contains no Playwright package, browser or test file. A search for
  "playwright" still finds the folder `next@…_@playwright+test@…`: Next lists Playwright as an
  optional peer dependency, and pnpm puts peer versions into the folder name.

Verified: local. CLI session and smoke tests against `pnpm dev`; smoke tests against the `web`
container and one without a CMS; visual tests against `web-test`; calls counted in the
`tfvm-cms` access log; `find` in both images.
Status: the map and the Instagram feed are not covered by the visual tests.

## 2026-12-29 — The frontend has no editorial content of its own

> Note, 2026-12-29: `/api/v1/site` now answers `503` while the database is down. A
> malformed `200` is cached; see the later entry of the same day.

Topic: API and site settings

`web/lib/siteCopy.ts` is gone. `fetchSite()` returns the CMS data or `null`.

- **Unchanged with complete content:** screenshots of `/`, `/orte/spielstaetten`,
  `/news/pizza-cat` and `/news` at 1440 and 390 px are byte-identical before and after.
- **Not in the image:** the old image had the address, a WhatsApp link, "Unsere Leidenschaft"
  and the latitude in 3 files each, the new one in none. It was built with the CMS stopped.
- **Requests with a cold cache:** pages and articles start `/navigation`, `/site` and their own
  request within 2 ms. `/news` and `/medien/instagram` no longer request `/site`.
- **Only `/site` fails** (500, not JSON, or a missing field): pages and articles return 200
  without the info block. The homepage shows its message and the news. A failed response is not
  cached, so every view asks again.
- **CMS stopped, warm cache:** full content for 100 s, past the 60 s lifetime.
- **CMS stopped, cold cache:** `/`, `/news` and articles return 200 with an error text. A CMS
  page returns 500. The text from `error.tsx` is not in that HTML; the browser adds it with
  JavaScript. The same container recovered on the first view after the CMS was back.
- The server log had no unhandled rejections in any of these runs.

**Database stopped, CMS running:** `/api/v1/site` returns 200 with the defaults from
`initSettingsData()` after 6 to 10 s, because `SiteSettings::getSettingsRecord()` returns `null`
when `System::hasDatabase()` is false. `/api/v1/posts/pizza-cat` returns 500. The homepage
switched to the defaults 63 to 79 s after the stop, and back between 24 and 36 s after the
database was started again.

Verified: local, production image. Failures of `/site` alone came from a temporary proxy in
front of October; empty texts, lists and an invalid latitude were also saved in October itself
and the record was restored byte for byte.
Status: the database case is open, see `TODO.md`.

## 2026-12-29 — `/api/v1/site` returns 503 without a database; invalid coordinates drop only the map

Topic: API and site settings

`SiteController` now answers `503` with `{"message":"Site settings unavailable"}` when
`App::hasDatabase()` is false. `System::hasDatabase()` was not used: with `APP_DEBUG=false`
it can stay `true` from `storage/cms/manifest.php` after a successful check.

- **Development CMS, database stopped:** `/api/v1/site` returned `503` in about 7 s
  (13 s on the first stop). `/api/v1/navigation` stayed `200`. `/api/v1/posts/pizza-cat`
  returned `500`. After the CMS was restarted with MariaDB still down, `/site` was still
  `503`. After MariaDB came back, the body matched the saved response.
- **`APP_DEBUG=false`:** a second CMS container used its own copies of `storage/cms`,
  `storage/framework` and `storage/logs`. With and without that container's
  `manifest.php` (`database.check` true), a stopped database still produced `503`, never
  the defaults. The development tree still had no `storage/cms/manifest.php`.
- **Database reachable:** a missing settings record and a missing `instagramTitle` still
  returned the `initSettingsData()` values with `200`.
- **Warm cache:** the homepage kept "Unsere Mission" for 95 s after MariaDB stopped.
  `/api/v1/site` through Next returned `503`.
- **Cold cache:** the homepage showed "Einige Inhalte der Startseite", not "Unsere
  Leidenschaft". Three seconds after MariaDB was back, the saved title was on the page
  again. The server log had no unhandled rejections.
- The settings record was restored and compared with the backup after every change.

A temporary copy of the CMS stub sent coordinates as raw JSON, including `1e999`.
`JSON.stringify()` would have turned `Infinity` into `null`. The production image showed
the map for the saved pair, `0`/`0` and `-90`/`180`. Latitude `91`, longitude `-181`, a
string, a missing latitude and `1e999` left out the map; the mission and the address
stayed. The browser console had no MapLibre error.

A stub `200` that omitted `venueTitle` made `fetchSite()` return `null`. Three homepage
views produced one `/api/v1/site` request. After 65 s the stub saw the request again.
`/kein-solcher-pfad` and `/news/kein-solcher-beitrag` returned `404`; the messages and
links were white and the brand colour. Proxied `/api/v1/site` matched October, and a
proxied `/storage` JPEG matched the CMS file. Smoke tests, visual tests, `typeCheck`,
`lint` and `format:check` passed.

Verified: local. Database and cache checks used the development CMS and a production
image. Coordinate, malformed-`200` and not-found checks used that image. Smoke tests ran
against `pnpm dev`. Visual tests ran against `web-test`.

## 2026-12-29 — CMS pages emit a meta description; Lighthouse still looks in `<head>`

> Note: Rechecked on 2026-12-30 with Lighthouse 13.9.1. The default CLI audit still fails;
> see that date.
>
> Note: Rechecked again on 2026-12-30 against the Docker production container. Placement
> depends on the route, the User-Agent and whether that URL has already been requested;
> see the later entry of that date.

Topic: Tooling and browser checks

After omitting an empty `description` in `generateMetadata` and adding `meta_description`
to the exposed theme pages, every checked CMS URL on the local production build included
a `<meta name="description">` with the theme text. `/orte/spielstaetten` used
"Spielstätten der TFVM: das Vereinsheim in Neuperlach für Turniere, Liga und Training
sowie das Flex in der Ludwigsvorstadt." `/`, `/news` and pages whose theme field is empty
keep the layout default "Tischfussballvereinigung München".

Lighthouse with Chrome on `/orte/spielstaetten` scored SEO 91. The audit
"Document does not have a meta description" still failed. The same audit failed on `/`.
In the rendered DOM the tag is a child of `<body>`, not `<head>`. Next.js 15 streams
metadata into the body for user agents that are not HTML-limited bots. A `bingbot`
request put the homepage description in `<head>`; Chrome and Googlebot did not.

Verified: local, `pnpm --dir web build` then `next start -p 3005`, with October on
port 8080. HTML was read with `curl` and with `pnpm --dir web browser`. Lighthouse used
system Chrome. Nothing was checked on a production host.

## 2026-12-29 — Handover audit: reachable Git history had no live secrets; the working tree did

Topic: Local Docker and database

A refs-only review of all local branches found no tracked `.env`, `auth.json`, dump, zip,
SSH key or `Sources/` file, and no current local secret values in reachable commits.
The working tree still held ignored private files: local env files, `cms/auth.json`,
`docker/mysql/dumps/dbexport.sql`, CMS runtime data, membership CSV, and
`Sources/documents-export-2026-09-15/registry-credentials.txt`. `tfvm-dev.zip` was not
in the working tree. An unreachable blob identical to ignored `web/TFVM.txt` was present
in this clone only; it was not reachable from any branch.

`.gitignore` was then extended to cover `*.zip`, `auth.json`, SSH private-key filenames,
`.env.*` except the tracked examples, dump variants and `docker/php/local.env.*`.

Verified: local, `git status`, `git ls-files`, `git check-ignore`, `git fsck --unreachable`,
and a value scan of reachable commits that reported only filenames and object ids.

The unreachable `web/TFVM.txt` blob was packed, so `git prune` did not remove it.
`git gc --prune=now` then removed it from this clone. Reachable branch tips were unchanged.
The ignored working-tree file was left in place. The Instagram token was not rotated.

Status: seed archives, dumps, media and live credentials still have to be transferred
separately. The Instagram token still has to be rotated if copies of this checkout or
the old object may exist elsewhere.

## 2026-12-30 — React footer legal links use root-relative public URLs

Topic: Navigation and redirects

`web/components/layout/footer/Footer.tsx` now links Impressum, Datenschutz and Förderer
to `/rechtliches/impressum`, `/rechtliches/datenschutz` and `/foerderer`. The hrefs stayed
root-relative on `/`, `/orte/spielstaetten`, `/news/vereinsheim-2026` and
`/rechtliches/datenschutz`. Clicking them opened the matching pages. Kontakt still uses
`mailto:`. This is a temporary frontend fix; the footer is not loaded from
`fetchNavigation()`.

Verified: local, `pnpm --dir web dev` against October on port 8080, with
`pnpm --dir web browser` and `curl`. Nothing was checked on a production host.

## 2026-12-30 — Default Lighthouse CLI still misses the streamed meta description

Topic: Tooling and browser checks

`/orte/spielstaetten` on the local production build still emits
`<meta name="description" content="Spielstätten der TFVM: das Vereinsheim in Neuperlach für Turniere, Liga und Training sowie das Flex in der Ludwigsvorstadt.">`.
Chrome DevTools can show that tag in `<head>` after the page has loaded. The first HTML
depends on the User-Agent: a desktop Chrome UA and the default Lighthouse 13.9.1 network
UA (`... Chrome/161.0.0.0 Mobile Safari/537.36`) receive `title` and `description` in
`<body>`; a UA that contains `Chrome-Lighthouse` receives both tags in `<head>`.

Lighthouse CLI 13.9.1, SEO category only, default UA: SEO 0.91, `meta-description` score 0,
title "Document does not have a meta description". The same audit with
`--emulatedUserAgent` ending in `Chrome-Lighthouse`: SEO 0.92, `meta-description` score 1.
System Chrome on this machine is 124.0.6367.60; the CLI run used Playwright Chromium
161.0.8219.4 because Lighthouse 13 needs a current Chrome.

Verified: local, `pnpm --dir web build` then `next start -p 3005`, with October on
port 8080. HTML placement was read with Python `urllib` and distinct User-Agent headers.
Nothing was checked on a production host.

> Note: Rechecked on 2026-12-30 against the Docker production container. The default CLI
> audit still fails on a warm request. A first request after a container restart often
> puts the same tags in `<head>` and the audit then passes; see the later entry.

## 2026-12-30 — Docker production: meta description placement depends on cache, route and User-Agent

Topic: Tooling and browser checks

Every checked public URL on the local Docker production container (`tfvm-web` on port
3000, `CMS_ORIGIN=http://cms`) included exactly one `<meta name="description">`.
`/orte/spielstaetten` used the theme text "Spielstätten der TFVM: das Vereinsheim in
Neuperlach für Turniere, Liga und Training sowie das Flex in der Ludwigsvorstadt."
The Lighthouse SEO failure is systemic. It is not limited to that page, and it is not a
missing CMS field.

Next.js 15.5.25 streams metadata into `<body>` when the User-Agent is not in the default
HTML-limited bot list (`web/node_modules/next/dist/shared/lib/router/utils/html-bots.js`).
That list contains `Chrome-Lighthouse` and `Bingbot`. It does not contain a normal Chrome
UA, the default Lighthouse 13.9.1 network UA
(`... Chrome/161.0.0.0 Mobile Safari/537.36`), or `Googlebot`. `web/next.config.ts` does
not set `htmlLimitedBots`.

After `docker compose --profile prod restart web`, the first Chrome request of each URL
put `title`, `description` and, where present, `canonical` in `<head>` on 25 of 26 routes.
`/medien/instagram` put them in `<body>`. The second Chrome request flipped most of those
pages: `/` and the CMS catch-all routes, including `/orte/spielstaetten` and
`/news/vereinsheim-2026`, then had the tags in `<body>`. `/news` stayed in `<head>`.
`/medien/instagram` moved to `<head>`. Later warm Chrome and default Lighthouse-CLI
requests repeated that warm pattern. A User-Agent containing `Chrome-Lighthouse`, and
`bingbot`, put the tags in `<head>` on every route, cold and warm. Googlebot matched
Chrome.

Rendered DOM followed the HTML of that response. Playwright Chromium after a warm load
found the description in `<body>` on `/` and on every CMS page except `/medien/instagram`;
`/news` and Instagram had it in `<head>`. The first Playwright load of
`/orte/spielstaetten` after a restart found title, description and canonical in `<head>`.
A reload of the same page found them in `<body>`. Chrome DevTools "View Rendered Source"
can therefore show those tags in `<head>` when the response that built the document
already placed them there.

Lighthouse 13.9.1, SEO category only, default UA, Playwright Chromium as `CHROME_PATH`:
the first pass after a container restart passed `meta-description` on 25 of 26 routes and
failed on `/medien/instagram`. The immediately following warm pass passed only `/news` and
`/medien/instagram` and failed the other 24 routes, including `/` (SEO 0.91) and
`/orte/spielstaetten` (SEO 0.91, "Document does not have a meta description"). The same
warm `/orte/spielstaetten` audit with `--emulatedUserAgent` ending in `Chrome-Lighthouse`
scored SEO 0.92 and `meta-description` 1.

Route differences that matched the measurements: `/news` has no `generateMetadata` and
does not await CMS data in the page function; the list loads inside `AsyncBoundary`.
`/` uses the layout description and `await fetchSite()` in the page. CMS catch-all pages
and news articles resolve `generateMetadata` from `fetchPage` or `fetchPost`. Instagram
has its own `generateMetadata` and also loads the feed inside `AsyncBoundary`. The
Instagram placement was the inverse of the other CMS pages in this run. Warm failures
were reproducible. Cold first-hit passes on CMS pages were reproducible in this restart
sequence. Individual later requests can still land on either side when timing changes.

No application, cache or streaming setting was changed.

Verified: local, `docker compose --profile prod`, image already built, against October on
port 8080. HTML was read with Python `urllib`. Rendered DOM was read with
`pnpm --dir web browser`. Lighthouse used Playwright Chromium 161 because system Chrome
is 124. Nothing was checked on a production host.

Status: open. Default Lighthouse CLI still fails on a warm container. A decision is
needed only if that audit must pass: either run Lighthouse with a User-Agent that
contains `Chrome-Lighthouse`, or treat more User-Agents as HTML-limited bots in
`htmlLimitedBots`. Next documents `htmlLimitedBots: /.*/` as the way to disable
streaming metadata; that option replaces the default bot list.

## 2026-12-30 — Lighthouse on WSL wrote Chrome profiles into the project root

Topic: Tooling and browser checks

After the Lighthouse CLI runs from the WSL checkout, the project root contained
107 directories named like
`C:\Users\office\AppData\Local\lighthouse.00ot6S`, about 325 MB. They were Chrome
user-data profiles, not Lighthouse JSON reports.

`chrome-launcher` treats WSL as its own platform. It creates the profile under
Windows `AppData\Local` and always passes `--user-data-dir` as a Windows path.
The production investigation set `CHROME_PATH` to Playwright Chromium 161, a
Linux binary. Linux Chromium does not treat `C:\Users\...` as an absolute path,
so it created that directory in the current working directory, which was the
project root. A leftover headless Windows `chrome.exe` was still running with
`--user-data-dir=C:\Users\office\AppData\Local\lighthouse.XBGzAT`.

Verified: local, listing the project root and `git status`, reading
`chrome-launcher` 1.2.3 in the pnpm dlx cache, and inspecting the leftover
process. The project directories were removed. Nothing was checked on a
production host.

Status: `.gitignore` now ignores `C:\Users\*`. A later Lighthouse run from WSL
needs a Linux `--user-data-dir`, or Windows Chrome, so those directories are not
created in the checkout again.

## 2027-01-01 — pnpm 12.31.0 installs from the existing Corepack pin

> Note: The frontend image is now `node:26-alpine`, which has no Corepack. `web/Dockerfile`
> installs pnpm 12.31.0 with npm. See "Node 26 Alpine has no Corepack; pnpm is installed with
> npm" (2027-01-01).

Topic: Tooling and browser checks

The frontend was pinned to `pnpm@9.15.3`. The host CLI was 10.7.1.
`pnpm self-update` from that 10.7.1 install failed with
`ERR_PNPM_NO_MATCHING_VERSION` for `@pnpm/linux-x64@12.31.0`; the latest
published version of that package was 11.29.2. The official install script with
`PNPM_VERSION=12.31.0` installed 12.31.0.

`node:22-alpine` still ships Corepack 0.34.6. `corepack prepare pnpm@12.31.0 --activate`
succeeded both in a throwaway container and in `web/Dockerfile`. After the pin
change, `pnpm --dir web install` rewrote `web/pnpm-lock.yaml` by prepending a
second YAML document that records `packageManagerDependencies.pnpm` 12.31.0 and
the `@pnpm/exe.*` packages. The previous lockfile document stayed after a `---`
separator. `pnpm --dir web install --frozen-lockfile`, `lint`, `typeCheck` and
`format:check` succeeded on the host. `docker compose --profile prod build web`
also succeeded: Corepack activated 12.31.0, `pnpm install --frozen-lockfile`
accepted the new lockfile, and `pnpm build` completed.

Verified: local, host pnpm 12.31.0 on Node 26.15.1, and the `web` image build
from `node:22-alpine`. Nothing was checked on a production host.

## 2027-01-01 — Node 26 Alpine has no Corepack; pnpm is installed with npm

> Note: Smoke tests against the local CMS and visual tests against `cms-stub` later
> passed on this Node 26 image. See "Node 26 smoke and visual tests passed" (2027-01-01).
> The image now installs pnpm with `npm install --global --ignore-scripts`. See
> "pnpm 12.31.0 lifecycle scripts are not required for the Docker build" (2027-01-01).

Topic: Tooling and browser checks

`node:26-alpine` reported Node `v26.15.1` and npm `11.21.3`. `corepack` and
`pnpm` were absent. BusyBox `wget` was present at `/usr/bin/wget`.
`npm install --global pnpm@12.31.0` installed pnpm `12.31.0` at
`/usr/local/bin/pnpm`. npm warned that `pnpm@12.31.0` has install scripts not
covered by `allowScripts`. The native `pnpm` binary was still present, `pnpm -v`
succeeded, and the later image build used that CLI.

On the host, Node `v26.15.1` and pnpm `12.31.0` were already installed.
`pnpm --dir web install` moved `@types/node` from `22.20.4` to `26.6.12` and
`undici-types` from `6.21.0` to `8.9.0`. Application package versions stayed
the same. The lockfile also rewrote peer suffixes: `next` and `sharp` now name
`@types/node@26.6.12`, and many snapshots now record the already locked
`supports-color@7.2.0` peer. The two-document pnpm 12 lockfile stayed.
`pnpm --dir web install --frozen-lockfile` left the lockfile unchanged.
`lint`, `typeCheck` and `format:check` succeeded. No `pnpm-workspace.yaml` was
needed; install did not report ignored dependency builds.

`docker compose --profile prod build --pull web` succeeded from
`node:26-alpine`. The base stage had Node `v26.15.1` and pnpm `12.31.0`, and
no Corepack. `pnpm install --frozen-lockfile` and `pnpm build` completed. The
runner reported Node `v26.15.1`, ran as `uid=1001(nextjs)`, and had neither
pnpm nor Corepack. Host Playwright packages were absent from the runner
`node_modules`. A standalone container started without a CMS answered
`GET /` with HTTP 200.

`cms-stub` on `node:26-alpine` reported Node `v26.15.1`. Its BusyBox `wget`
healthcheck reached `/api/v1/site` and Compose marked the service healthy.

Verified: local, host Node 26.15.1 and pnpm 12.31.0, a throwaway
`node:26-alpine` container, the `web` image build, a standalone runner without
CMS, and `cms-stub`. Smoke tests, visual tests, and a production host were not
checked.

Status: npm's `allowScripts` warning did not block this install. If a later
`node:26-alpine` npm refuses those pnpm scripts, the image build will need an
explicit allow.

## 2027-01-01 — Node 26 smoke and visual tests passed

> Note: The image build no longer uses that unflagged npm install. See
> "pnpm 12.31.0 lifecycle scripts are not required for the Docker build" (2027-01-01).

Topic: Tooling and browser checks

Host Node `v26.15.1` and pnpm `12.31.0` ran `pnpm --dir web install --frozen-lockfile`
without changing `web/pnpm-lock.yaml`. `lint`, `typeCheck` and `format:check`
succeeded. `lint` printed no ESLint 9 unsupported warning.

`docker compose --profile prod build --pull --no-cache web` succeeded from
`node:26-alpine`. npm again warned that `pnpm@12.31.0` install scripts were not
covered by `allowScripts`; `pnpm -v` in the base stage still reported `12.31.0`.
The frozen install in that build used pnpm `12.31.0` and `pnpm build` completed.
The runner reported Node `v26.15.1`, ran as `uid=1001(nextjs)`, and had neither
pnpm nor Corepack. Runner `node_modules` contained the standalone trace only;
`@playwright` and `eslint` were absent.

The production container with the local CMS answered `GET /` with HTTP 200.
`pnpm --dir web test` passed 4 smoke tests. `pnpm --dir web test:visual:up`
started `cms-stub` on `node:26-alpine`; the stub reported Node `v26.15.1`,
BusyBox `wget` reached `/api/v1/site`, and Compose marked it healthy.
`pnpm --dir web test:visual` passed the desktop and mobile homepage checks
without updating screenshot baselines.

Verified: local, host Node 26.15.1 and pnpm 12.31.0, a no-cache `web` image
build, the production container with the local CMS, smoke tests, `cms-stub`,
and visual tests. Nothing was checked on a production host.

## 2027-01-01 — pnpm 12.31.0 lifecycle scripts are not required for the Docker build

Topic: Tooling and browser checks

`pnpm@12.31.0` declares `preinstall` and `postinstall`, both `node install.js`,
plus a non-lifecycle `bundle-node-gyp` script. The published `pnpm` bin is a
4794-byte shell placeholder. `install.js` hard-links or copies the optional
native package over that placeholder. On Linux, `postinstall` only regenerates
Windows npm shims and returns immediately. The placeholder runs `bin/pnpm.mjs`,
which finds the already installed `@pnpm/exe.*` binary.

On `node:26-alpine` with npm `11.21.3`, `npm install --global pnpm@12.31.0`
printed `install scripts not yet covered by allowScripts` and still replaced
the placeholder with the 66513736-byte musl binary. The same install with
`--ignore-scripts` printed no `allowScripts` warning, left the placeholder in
place, kept `@pnpm/exe.linux-x64-musl`, and `pnpm -v` reported `12.31.0`.
`--allow-scripts=pnpm` also installed the native binary and skipped the warning.

`web/Dockerfile` now uses `npm install --global --ignore-scripts pnpm@12.31.0`.
That flag applies only to the global pnpm install. `pnpm install --frozen-lockfile`
still runs dependency lifecycle policy as before. A
`docker compose --profile prod build --pull --no-cache web` printed no
`allowScripts` warning. The deps stage used pnpm `12.31.0`, and `pnpm build`
completed. The base image reported Node `v26.15.1` and pnpm `12.31.0`. Slow
tarball download warnings from pnpm were unchanged.

Verified: local, published `pnpm@12.31.0` metadata and `install.js`, throwaway
`node:26-alpine` installs, and a no-cache `web` image build. Nothing was
checked on a production host.
