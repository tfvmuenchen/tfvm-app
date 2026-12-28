# Go-live — draft

**Status: draft.** Hosting decisions below are the working cutover assumption. Exact
proxy/DNS on the live host is still the admin's. See `docs/learnings.md` for what has
been verified about that host.

Today `tfvm-dev.nhworld.net` serves the old October Twig theme from a single Nethavn
CMS container. Maintenance mode is on (on purpose; see below) and `tfvm.api` is not
installed.

## Decisions

**Shared CMS.** One October, one database. Twig and Next both read it, so blog content
stays in sync without a copy process.

**Keep their CMS image.** The live container stays `registry.nethavn.com/nethavn-we:latest`
with the persistent volume
`/data/docker/persistent/nhsites-ext-prod/tfvm-dev.nhworld.net` mounted at `/var/www`
(`Sources/documents-export-2026-09-15/docker-compose.yml`). Do not replace it with this
repo's `docker/php/Dockerfile`.

**Next as a sibling.** A second container built from `web/Dockerfile`, on the same Docker
network, with `CMS_ORIGIN` set to the CMS service name — the same pattern as the local
`web` service in `docker-compose.yml`. The handover template is that service, not a new
Compose file in this pass.

The image builds without a CMS and contains no CMS content or CMS address, so one image
serves every environment. Runtime settings: `CMS_ORIGIN`, `INSTAGRAM_ACCESS_TOKEN`,
`INSTAGRAM_USER_ID`. Verified on 2026-12-27 (`docs/learnings.md`).

**Public origin and fallback.** After cutover, visitors hit Next. The CMS container stays
up so a port / reverse-proxy change restores Twig. The Twig theme is not removed.
`RELATIVE_LINKS` only affects API featured-image URLs that Next consumes. Twig
`og:image` and `image.path|app` stay absolute (`Url::to`).

**Maintenance mode is deliberate.** The admin turned it on so the Twig site is not
public, instead of putting Basic Auth in front. `/adm` still works; theme pages return
503; `/storage` is served as usual (`docs/learnings.md`). While Next is on a spare port
and Twig still owns the hostname, leave it on. Cutover to Next does not require turning
it off (visitors never hit Twig). Rollback to Twig **does**: until it is off, visitors
sent back to the CMS container still get 503.

Whether `/api` is also 503 under maintenance is unverified until the plugin is on the
live host.

## Still open

Exact proxy or DNS change on their side. This repo does not control `NH_SERVER_DOMAIN`
or the container address `10.122.25.17`.

The October backend is not usable through the Next origin. October builds absolute URLs
from the request `Host`, and the Next proxy sends the CMS's own host (`CMS_ORIGIN`), so
redirects, form actions and most assets point at the internal address, for example
`http://cms/adm/...`. This was the same with the old `next.config.ts` rewrites.

Preferred by the project owner (2026-12-27): editors reach the October backend directly
on a separate hostname, not through Next. Host-header forwarding and a higher Next upload
limit are deliberately not implemented. The `/adm` proxy in `web/middleware.ts` stays
until the hosting is confirmed with the admin.

Uploads over 10 MB fail through the Next proxy (Next's `middlewareClientMaxBodySize`
default; PHP allows 64 MB locally). Also the same before the middleware. Irrelevant once
editors use the CMS hostname.

## Parallel run

For a period both frontends run against the same CMS.

1. Publish Next on a spare port (or a staging host) while Twig remains on the current
   hostname, so the new site can be checked without moving visitors.
2. Cutover: point the public hostname at Next.
3. Rollback: point it back at the CMS container. Do not shut the CMS container down.

```mermaid
flowchart LR
  visitor[Visitor]
  proxy[Public port or reverse proxy]
  next[Next container]
  cms[Existing October container]
  visitor --> proxy
  proxy -->|"new site"| next
  proxy -->|"fallback"| cms
  next -->|"CMS_ORIGIN, middleware proxy for /api /storage /adm"| cms
  cms --> twig[Twig theme]
```

## Ordering

1. Deploy the `tfvm.api` plugin to the live host. Nothing else about the API can be
   verified there until this is done.

2. Copy the legacy uploads with `php artisan tfvm:copy-legacy-uploads` (from the
   `tfvm.api` plugin). `--dry-run` first. This must happen **before** step 3, or three
   featured images start returning 404. The command never overwrites; the trees share no
   filenames today, and that is what makes it safe. Run it as `www-data` (on the live
   host the SSH session already is; locally `docker compose exec -u www-data cms …`).

3. Set `RELATIVE_LINKS=true` in that host's `.env` (the persistent `html/.env` on live,
   `docker/php/local.env` locally) and clear the config cache if one exists. Featured
   image URLs become `/storage/app/uploads/public/...`. Do not flip the flag in
   `config/system.php`: a code deploy would then turn it on before the copy has run.

4. Point the public hostname at Next when cutting over (or back at the CMS container to
   roll back). Whichever origin is public must answer `/storage`: Next rewrites it to
   October when Next is in front; October serves the files itself when Twig is in front.
   A root-relative image URL is only useful if the origin serving the HTML also answers
   `/storage`.

5. Leave maintenance mode on while Twig must stay hidden. Turn it off only when Twig
   should be public again (rollback, or the overlap ends with Twig as the public site).
   The admin owns the switch.

6. Retire `cms/dynamic` only after the copied files have been confirmed at their new
   URLs on every environment. Uploads are not in version control, so a deleted original
   is gone; October regenerates thumbnails but never originals.

## Per-environment, not per-release

The upload copy is a filesystem change, so it has to run once on every machine that has
its own `/var/www/html`. It is not something a release carries with it. That is also why
it is not an October update step: October records those as done in the database, and
`dbexport.sql` would carry that record to a machine whose disk never had the files.
