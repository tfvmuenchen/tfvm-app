# Architecture

Requirements that changes have to respect, and how they are met today.

- **Requirement** is binding. Changing it needs a decision by the project owner.
- **Current implementation** may be replaced by anything that still meets the requirement.
- **Basis** says where the requirement comes from: an owner decision, or verified findings
  that no owner decision has contradicted. Dated headings refer to
  [`learnings.md`](learnings.md).

"Verified" means verified locally unless a production host is named. Nothing is deployed
yet; assumptions about hosting are in [`go-live.md`](go-live.md).

## System overview

```mermaid
flowchart LR
  visitor[Visitor] --> next["Next.js (web/)"]
  next -->|"JSON API and proxied paths"| cms["October CMS (cms/)"]
  next -->|"Instagram Graph API"| meta[Meta]
  cms --> db[(MariaDB)]
```

Next.js is the public site. October supplies content through the `tfvm.api` plugin and
serves media, uploads and its backend.

## The frontend builds without a CMS

**Requirement.** The production `web` image builds without a reachable CMS and contains no
CMS content and no environment-specific CMS address. A shorter response time does not
justify a build that depends on the CMS.

**Why.** One image works in every environment, and a CMS outage cannot block a build.

**Basis.** Owner decision, 2026-12-27, "Runtime-only CMS access for the `web` image". ISR
was measured as faster (about 5 ms against 50 ms) and rejected.

**Current implementation.** `force-dynamic` in `web/app/layout.tsx` renders every route at
request time.

## Environment settings are read at runtime

**Requirement.** `CMS_ORIGIN`, `INSTAGRAM_ACCESS_TOKEN` and `INSTAGRAM_USER_ID` are supplied
when the container starts, never at build time.

**Why.** Build-time values end up in the image: `rewrites()` had fixed the CMS address in
Next's routes manifest, so the container's own setting was ignored.

**Basis.** Owner decision, same entry as above.

**Current implementation.** `web/lib/cms.ts`, `web/lib/instagram.ts` and
`web/middleware.ts` read `process.env`. Without Instagram credentials the feed is empty.

## CMS responses are reused, and outages degrade gracefully

**Requirement.** Page views must not translate one to one into CMS calls, and editors see a
change without a deployment.

**Why.** The API allows 60 requests per minute per IP, and all requests from Next share one
IP. Without reuse, a few visitors exhaust the limit.

**Basis.** Verified findings, 2026-12-11, "Content fetches cached for 60 s; errors are not",
2026-12-27, "Runtime-only CMS access for the `web` image", and 2026-12-29,
"`/api/v1/site` returns 503 without a database; invalid coordinates drop only the map".

**Current implementation.** Every CMS fetch sets a 60-second `revalidate`, Instagram 30
minutes. Next's Data Cache keeps working under `force-dynamic`, and stale entries carry
pages through a CMS outage. An edit appears after up to a minute plus one more visit. A
webhook that invalidates the cache would allow longer lifetimes; it is not planned.

The cache stores a successful HTTP response, including a malformed `200`. An HTTP error or
a failed connection is not stored: existing cached content stays, and without any, each
view asks the CMS again. A malformed `200` can therefore replace good content until the
next successful refresh.

## October is the only source of editorial content

**Requirement.** Texts, addresses, coordinates and links that editors maintain exist only in
October. The frontend contains no copy of them, in whatever form. An empty field is the
editor's decision and is never filled in.

**Why.** Two copies drift apart. The frontend copy also brought back content that editors had
removed, including outdated links and WhatsApp invitations.

**Basis.** Owner decision, 2026-12-29.

**Current implementation.** Defaults for settings that were never saved are in
`SiteSettings::initSettingsData()`. `GET /api/v1/site` returns `503` when
`App::hasDatabase()` is false, so those defaults cannot pass for saved content while the
database is down. `fetchSite()` in `web/lib/cms.ts` returns the CMS data, or `null` when there
is no usable response. It never rejects, so routes can start the request early. An invalid
coordinate becomes `null` and leaves out only the map.

- **Empty content:** headings, lists, cards and the map are left out when they have nothing to
  show.
- **Unavailable content:** the Data Cache covers outages. Without a cached response, the
  homepage shows a message and its other sections, pages and articles render without the info
  block, and a page that cannot be loaded shows `web/app/(site)/error.tsx` with status 500.
  Error texts are written in the frontend and contain no technical details.

## Next.js is the public origin

**Requirement.** Visitors use one host. Links and media URLs in API responses are
root-relative and never contain an internal address such as `http://cms`.

**Why.** Internal container names do not resolve in a visitor's browser.

**Basis.** Verified findings, 2026-10-08, "Local copy command and env-gated
relative_links", and 2026-12-27, "Runtime-only CMS access for the `web` image".

**Current implementation.** `web/middleware.ts` forwards the CMS's own paths at request
time; its `matcher` is the authoritative list. `RELATIVE_LINKS=true` and `withPath()` in the
posts controller keep payload URLs relative. Public URLs that differ from the CMS are mapped
in `web/lib/paths.ts`; see [`redirects.md`](redirects.md).

**Open.** Whether `/adm` stays reachable through Next depends on the hosting. October's
backend redirects to the internal address when used that way, and uploads over 10 MB fail.

## Theme pages are published by allowlist

**Requirement.** The pages API returns only theme pages that were explicitly released.

**Why.** Theme pages can contain PHP and internal tools. The check runs before rendering, so
the code of other pages is never executed.

**Basis.** Verified in `PagesController`; no separate owner decision is recorded.

**Current implementation.** `PagesController::EXPOSED`. Steps for adding a page are in
[`navigation.md`](navigation.md#adding-a-cms-page-to-the-react-app).

## Legacy uploads are copied before relative links are enabled

**Requirement.** On every machine, `tfvm:copy-legacy-uploads` runs before
`RELATIVE_LINKS=true` is set. The setting stays in the environment, not in code. `dynamic/`
is not deleted until the copies are confirmed on that server.

**Why.** Uploads from October 1 are in `dynamic/public`, newer ones in
`storage/app/uploads/public`. With relative links, October looks only in the second place,
and older featured images return 404. A code deployment must not be able to switch this on
too early. October cannot recreate the originals.

**Basis.** Verified locally and against the live host, 2026-10-02, "Uploads are split across
two trees with no overlap" and "`relative_links` alone breaks the legacy featured images".

**Current implementation.** `CopyLegacyUploads` in the plugin, `relative_links` in
`cms/config/system.php`. No `uploads` disk may be defined in `cms/config/filesystems.php`
that points at `dynamic`: it would break the newer files.

## Only public CMS folders are served as files

**Requirement.** Configuration, credentials, logs, sessions and member data are never
readable over HTTP, directly or through Next.

**Why.** October's document root is its whole installation.

**Basis.** Verified in the local image only, 2026-12-28, "Sensitive CMS files were readable
over HTTP; allowlist in Apache". Production has to be checked separately.

**Current implementation.** The allowlist in `docker/php/000-default.conf`.

**Open.** Member card images are still public in the local image. Whether that is intended
needs clarification; see [`go-live.md`](go-live.md#questions-for-the-project-owner).

## Development and production are separate

**Requirement.** Production has its own configuration and secrets. The September seed data
is never the source for production, and production data is never overwritten from a local
copy after go-live.

**Basis.** [`go-live.md`](go-live.md#development-and-production). The production setup itself
is still a working assumption.

**Current implementation.** `docker-compose.yml` is for local use only.

## The Twig theme supplies content, not design

**Requirement.** The theme's pages (`cms/themes/tfvm/pages`) supply the content that Next
shows for static pages. Its layouts and partials serve only the Twig site, which remains the
rollback option. The theme is not a styling reference for the React frontend.

**Why.** The React design has diverged from the theme.

**Basis.** Owner decision, 2026-12-28.

**Current implementation.** `PagesController` renders the page body without its layout. The
header menu exists in two copies that may differ; see [`navigation.md`](navigation.md).
