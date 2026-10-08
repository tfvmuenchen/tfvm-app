# Go-live — draft

**Status: draft.** Written before the deployment method for the Next frontend was known,
so the ordering is sound but the hosting steps are guesses. Resolve the open questions
below before treating any of this as a checklist.

Today the live host at `tfvm-dev.nhworld.net` serves the old October theme, with
maintenance mode on and no `tfvm.api` plugin installed. See `docs/learnings.md` for what
has actually been verified about that host.

## Open questions

Where does the Next server run? The live Compose file defines a single CMS container, so
there is no service for it yet. It could be a second container on the same Docker
network, in which case `CMS_ORIGIN=http://<cms-service>` works as it does locally, or it
could be hosted elsewhere, which makes the CMS reachable over the public hostname and
changes the URL handling.

Which origin is public? Locally Next is the public origin and rewrites `/api`, `/adm`,
`/dynamic`, `/public` and `/storage` to October. On the live host October currently *is*
the public origin. Both cannot be true at `tfvm-dev.nhworld.net` without deciding which
one the DNS record points at.

Is maintenance mode deliberate? If the old theme is parked on purpose, turning it off
during cutover needs a reason. The admin owns that switch.

Does the old theme stay reachable? If yes, it keeps needing absolute `og:image` URLs and
working media paths after `relative_links` is on.

## Ordering

The dependencies between steps are clear even if the hosting is not.

1. Deploy the `tfvm.api` plugin to the live host. Nothing else about the API can be
   verified there until this is done.

2. Copy the legacy uploads out of `dynamic/public` into `storage/app/uploads/public`.
   This must happen **before** step 3, or three featured images start returning 404.
   `storage/app/uploads/public` is writable by `www-data`, and the copy must not
   overwrite: the trees share no filenames today, and that is what makes it safe.

3. Set `system.relative_links` to `true` and clear the config cache. Featured image URLs
   become `/storage/app/uploads/public/...`.

4. Point the public hostname at whichever origin was chosen, and make sure that origin
   proxies or serves `/storage`. A root-relative image URL is only useful if the origin
   serving the HTML also answers `/storage`.

5. Turn maintenance mode off, once the admin agrees.

6. Retire `cms/dynamic` only after the copied files have been confirmed at their new
   URLs on every environment. Uploads are not in version control, so a deleted original
   is gone; October regenerates thumbnails but never originals.

## Per-environment, not per-release

The upload copy is a filesystem change, so it has to run once on every machine that has
its own `/var/www/html`. It is not something a release carries with it. That is also why
it is not an October update step: October records those as done in the database, and
`dbexport.sql` would carry that record to a machine whose disk never had the files.
