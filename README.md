# TFVM App

Independent Next.js frontend for the Tischfussballvereinigung München website, with October CMS as a headless backend.

The October CMS theme in `cms/themes/tfvm` is the reference for pages, layout, and styling. The public frontend is the Next.js App Router app in `web/`.

Edit the repo on your own machine. `node_modules` is installed locally and stays out of git. Docker runs MariaDB, October, and the production Next.js server.

## Requirements

On this machine, work inside Ubuntu (WSL). Node 22 and pnpm 9.15.3 come from nvm there. Open the project from a WSL terminal (`cursor .`) so the editor uses the Linux path.

Check the project out on a Linux filesystem and run Compose from the project root. On Windows that means the WSL filesystem (for example `/home/<user>/Development/Projects/TFVM App`), with Compose started from inside WSL.

Do not run Compose or `pnpm` from a Windows drive letter that maps to WSL. Docker Desktop cannot translate `u:\...` style paths and silently mounts empty directories instead of `cms/`, which leaves October serving 404s. Next's compiler also fails on that share.

## First run

```bash
cp .env.example .env
```

Then place the two files that stay local and unversioned:

- `docker/php/local.env` — October environment, mounted over `/var/www/html/.env`.
  After `php artisan tfvm:copy-legacy-uploads` has run on this machine, set
  `RELATIVE_LINKS=true` there so featured-image URLs in the API are root-relative.
- `docker/mysql/dumps/dbexport.sql` — imported on the first database start

Note that `cms/.env` on disk is ignored at runtime; the Compose mount takes precedence.

## Development

From the WSL project root, start MariaDB and October:

```bash
docker compose up
```

phpMyAdmin is optional:

```bash
docker compose --profile dev up
```

In another terminal, install frontend dependencies and start the Next.js dev server. `node_modules` is created on disk and gitignored. Each machine installs its own.

```bash
cp web/.env.local.example web/.env.local
pnpm --dir web install
pnpm --dir web dev
```

- Public site: http://localhost:3000
- October CMS and admin: http://localhost:8080 (`/adm`)
- phpMyAdmin: http://localhost:8081

`web/.env.local` sets `CMS_ORIGIN=http://localhost:8080` so the dev server can reach October on the host. For October commands, use `docker compose exec cms php artisan <command>`.

Check the frontend before committing:

```bash
pnpm --dir web lint        # ESLint (next/core-web-vitals + next/typescript)
pnpm --dir web lint:fix    # apply autofixes
pnpm --dir web typeCheck   # tsc --noEmit
pnpm --dir web format      # Prettier, rewrites files
pnpm --dir web format:check
```

The rules live in `web/eslint.config.mjs`. `next build`, including the Docker image build, also runs ESLint and fails on lint errors.

Formatting is done with Prettier (`web/.prettierrc.json`): single quotes, no semicolons, and double quotes in JSX attributes. ESLint leaves formatting to Prettier.

Formatting-only commits are listed in `.git-blame-ignore-revs`, so `git blame` shows the last real change instead. Git only reads that file when told to, so run this once in every clone:

```bash
git config blame.ignoreRevsFile .git-blame-ignore-revs
```

GitHub and GitLens use the file without this setting.

## Production-like run

Stop `pnpm dev` first. Both servers use port 3000.

```bash
docker compose --profile prod up --build
```

The image installs dependencies and builds Next inside Linux, then serves the standalone server. It does not use the `node_modules` folder on your machine. The build does not need the CMS: every route renders at request time (`force-dynamic` in `web/app/layout.tsx`), so the image holds no CMS content and no CMS address. Compose sets `CMS_ORIGIN=http://cms` and the `INSTAGRAM_*` values (from the root `.env`) when the container starts.

Without a profile, `docker compose up` starts only the database and October.

## Routing

Next.js is the public origin. `web/middleware.ts` proxies `/api`, `/adm`, `/dynamic`, `/public`, and `/storage` to October, reading `CMS_ORIGIN` per request, so the browser only ever sees one host and the same image works against any CMS address. Server Components fetch the posts API through `CMS_ORIGIN`: `http://localhost:8080` during `pnpm dev`, and `http://cms` in the production container.

Article URLs are `/news/[slug]`. `/story/:slug` and `/results/:slug` send a permanent redirect (HTTP 301) to `/news/:slug`. Other public redirects (VDLP short links `/s/*`, `/kalender`, etc.) are listed in [`docs/redirects.md`](docs/redirects.md) for `web/next.config.ts`. File to add or edit redirects: [`web/redirects.ts`](web/redirects.ts)
