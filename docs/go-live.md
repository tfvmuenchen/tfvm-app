# Go-live — draft

**Status: draft.** Nothing is deployed. Local setup is described in the
[README](../README.md); verified facts and how they were checked are in
[`learnings.md`](learnings.md).

How certain the contents are:

- **Required:** the requirements in [`architecture.md`](architecture.md), which apply to
  every hosting variant, and the [blockers](#go-live-blockers) below.
- **Verified locally only:** the image build, the upload copy, the database import and the
  Apache allowlist. None of them has been tested on a production host.
- **Assumed:** the hosting, the hostnames and everything that follows from them, until the
  administrator confirms it.
- **Open:** the questions to the [administrator](#questions-for-the-administrator) and the
  [project owner](#questions-for-the-project-owner).

## Working assumption

Our complete stack is deployed: Next.js, October and MariaDB, each in its own container.

```mermaid
flowchart LR
  visitor[Visitor] --> proxy[Reverse proxy with HTTPS]
  editor[Editor] --> proxy
  proxy -->|"public hostname"| next[Next.js]
  proxy -->|"editor hostname"| cms[October CMS]
  next -->|"CMS_ORIGIN"| cms
  cms --> db[(MariaDB)]
```

- **Next.js** is the public site. Runtime settings: `CMS_ORIGIN`, `INSTAGRAM_ACCESS_TOKEN`,
  `INSTAGRAM_USER_ID`.
- **October** is reached by editors on its own hostname, not through Next. Host-header
  forwarding and a higher Next upload limit are deliberately not implemented. The `/adm`
  proxy in `web/middleware.ts` stays until the hosting is confirmed. Through it, October's
  redirects point at the internal address and uploads over 10 MB fail.
- **MariaDB** is reachable by October only.

If the existing Nethavn CMS has to stay, see [Alternative](#alternative-keep-the-nethavn-cms).

## Go-live blockers

1. **Hosting confirmed** by the administrator (questions below).
2. **Sensitive CMS files must not be readable over HTTP.** October's document root is its
   whole install. Our image served `.env`, `auth.json`, logs, sessions and a member list
   as plain files, some of them through Next as well. Fixed in
   `docker/php/000-default.conf`, which now serves only asset and media folders. This was
   verified in the local image only.
   Repeat the check on the real host before it is public, on both hostnames: request single
   files, not folders. None of these may return the file:
   `/.env`, `/auth.json`, `/composer.json`, `/storage/logs/<existing log>`,
   `/storage/app/media/mastore-2026/mastore-2026-verify.csv`.
   A `/storage/app/uploads/public/...` image and a `/public/...` PDF must still load.
3. **Production settings** in place, as listed in the next section.
4. **Backups** of the database and media are set up, and one restore has been tested.

## Development and production

`docker-compose.yml` is for local use only. A production Compose file is written once the
hosting requirements are known.

| | Development | Production |
|---|---|---|
| Database credentials | Example values from `.env.example` | Unique passwords, set on the server, never in Git |
| October `.env` | `docker/php/local.env` | Own file: `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL` with the editor hostname, `APP_KEY` carried over with the data |
| PHP errors | `display_errors=On` in `docker/php/php.ini` | `display_errors=Off` |
| Ports | 3306, 8080 and 8081 on this machine only | Only the reverse proxy is public. MariaDB is not published |
| phpMyAdmin | Optional | Not deployed |
| Data | Seed: `tfvm-dev.zip` and `dbexport.sql` from September 2026 | See below |

These have to survive every deployment and be backed up: the database, `storage/app/`,
`public/` and `dynamic/`.

Keeping Next's image cache (`.next/cache/images`) across deployments is optional. Without it,
images are resized again on first request. Not tested in the container.

## Initial production data

Pending confirmation, production starts with the **current local database and media**. The
project owner states that the remote database has not changed since the September export, so
nothing would be lost there. Two short links have conflicting records, which puts this in
question; see [question 1](#questions-for-the-project-owner).

The September seed is not used: it lacks the homepage texts, the `tfvm.api` registration and
every later change.

Take a fresh export on the day of deployment. The database dump has to come from
`mariadb-dump` for the single database, the media from `cms/`: `storage/app`, `public`,
`dynamic`, `static`. `docker/mysql/init.sh` imports such a dump into an empty volume
(tested). From go-live on, production is the source of truth and is never overwritten from
a local copy.

## Order of deployment

1. Settle the open questions. Set up the host, passwords and backups.
2. Provide the October files (as in the README) and the exported media. Import the database.
3. Run `php artisan october:migrate` as `www-data`.
4. Run `php artisan tfvm:copy-legacy-uploads --dry-run`. The local media already contain the
   copied files, so it should report nothing to copy. If it lists files, run it without
   `--dry-run` before the next step.
5. Only then set `RELATIVE_LINKS=true`. Before the copy, older featured images would return
   404. Keep it in the environment, not in `config/system.php`, where a code deployment
   would switch it on too early.
6. Start Next on a test hostname or spare port. Check pages, images, the editor login and
   blocker 2.
7. Point the public hostname at Next. Whichever server is public has to answer `/storage`
   and `/public`; Next passes both to October.
8. To roll back, point the public hostname back at the old site and leave it running until
   the new one has proven itself.

`dynamic/` may only be removed once the copied files are confirmed on that server. Uploads
are not in Git, and October cannot recreate originals.

## Alternative: keep the Nethavn CMS

`tfvm-dev.nhworld.net` runs `registry.nethavn.com/nethavn-we:latest` with a persistent
volume. If it stays, only Next is added, as a second container on the same Docker network.
The live database and media then remain in place, and the differences are:

- **Files to deliver:** `plugins/tfvm/api`, `config/system.php`, and from the theme
  `pages/media/instagram.htm`, `pages/media/medien.htm` and `partials/nav-items.htm`. The
  plugin alone is not enough: the live `config/system.php` ignores `RELATIVE_LINKS`, and the
  menu refers to the Instagram page. Compare the live files with `tfvm-dev.zip` first.
- **Order:** deliver the files, run `october:migrate`, run `tfvm:copy-legacy-uploads`, and
  only then set `RELATIVE_LINKS=true` in the live `.env`. Clear the config cache if there is
  one. Here the copy is really needed, because the live uploads are still split.
- **Homepage texts** have to be entered again under Settings, TFVM, Startseite.
- **HTTP exposure:** our Apache fix does not apply to their image. Blocker 2 has to be
  checked, and if needed fixed, by the administrator.
- **Maintenance mode** is on, on purpose, to hide the Twig site. The API and backend work
  with it on (tested locally), so it can stay on after cutover. Rolling back to Twig means
  switching it off first.

## Questions for the administrator

1. Can our three containers be deployed, or must the Nethavn CMS stay?
2. May the current local database and media become the first production data?
3. How does the `web` image reach the server: a registry, an image file, or a build there?
   Who runs deployments, and do we get access to Docker?
4. Which hostnames are used for the public site and for editors? Who sets up the proxy, DNS
   and HTTPS?
5. Who backs up the database and media, how often, and has a restore been tested?
6. How are passwords and tokens provided to the containers?
7. Are the files listed under blocker 2 readable on the servers running today? If so, block
   them and replace the database password, the October licence login and `APP_KEY`.
8. Where are `tfvm-dev.zip` and `dbexport.sql` kept for a future developer?

## Questions for the project owner

Unresolved. Do not settle them by assumption.

1. **Did the live database change after the September export?** The inventory of the live
   backend from 2026-10-12 shows other targets for `/s/jugendtraining` and `/s/dypturnier`
   than the export; see [`redirects.md`](redirects.md#vdlp-redirect-in-october). If it
   changed, starting production from the local database would lose those changes.
2. **Which old pages may disappear?** Next answers 404 for `/kategorie/:slug`,
   `/livestream`, `/tfvm/newsletter` and its unsubscribe page, `/sponsoren`,
   `/kalender/details/...` and old news list addresses such as `/news/2`. Each needs a
   decision: drop, redirect or rebuild. The full list is in
   [`sitemap.md`](sitemap.md#pages-not-in-the-main-nav).
3. **Are the member card images meant to be public?** The PNG files in
   `storage/app/media/mastore-2026/images` can be downloaded without a login. This was
   verified in the local image only; the servers running today were not checked. The Twig
   member cockpit (`dadm/ma-create.htm`) links to them by public URL, which may mean it is
   intended. If not, they have to be blocked before go-live.
