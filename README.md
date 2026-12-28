# TFVM App

Independent Next.js frontend for the Tischfussballvereinigung München website, with October CMS as a headless backend.

The October CMS theme in `cms/themes/tfvm` is the reference for pages, layout, and styling. The public frontend is the Next.js App Router app in `web/`.

Edit the repo on your own machine. `node_modules` is installed locally and stays out of git. Docker runs MariaDB, October, and the production Next.js server.

## Requirements

On this machine, work inside Ubuntu (WSL). Node 22 and pnpm 9.15.3 come from nvm there. Open the project from a WSL terminal (`cursor .`) so the editor uses the Linux path.

Check the project out on a Linux filesystem and run Compose from the project root. On Windows that means the WSL filesystem (for example `/home/<user>/Development/Projects/TFVM App`), with Compose started from inside WSL.

Do not run Compose or `pnpm` from a Windows drive letter that maps to WSL. Docker Desktop cannot translate `u:\...` style paths and silently mounts empty directories instead of `cms/`, which leaves October serving 404s. Next's compiler also fails on that share.

## First run

Git holds the frontend, the `tfvm.api` plugin, the `tfvm` theme and the October configuration. October itself, the third-party plugins, the media files and the database are not in Git. Two private files supply them. Ask the project owner for both:

| File | Contains | Where it goes |
|---|---|---|
| `tfvm-dev.zip` | The administrator's October install: core, `vendor/`, plugins, media, uploads | Anywhere outside the repo |
| `dbexport.sql` | Database export from September 2026 | `docker/mysql/dumps/dbexport.sql` |

Both contain personal data or credentials. Never commit or share them. They are development seed data, not the source for production (see [`docs/go-live.md`](docs/go-live.md)).

The provisioning script needs `unzip` and `rsync`. From the project root:

1. Create the environment file. The values work as they are for local use.

   ```bash
   cp .env.example .env
   ```

2. Place the dump, then add the CMS files. The script never overwrites existing files, so it is safe to run again. It also creates `docker/php/local.env` (October's settings) with a new `APP_KEY`.

   ```bash
   mkdir -p docker/mysql/dumps
   cp /path/to/dbexport.sql docker/mysql/dumps/
   scripts/provision-cms.sh /path/to/tfvm-dev.zip
   ```

3. Start MariaDB and October. The first start imports the dump.

   ```bash
   docker compose up -d
   ```

4. Register the `tfvm.api` plugin and copy the legacy uploads.

   ```bash
   docker compose exec -u www-data cms php artisan october:migrate
   docker compose exec -u www-data cms php artisan tfvm:copy-legacy-uploads
   ```

5. Only after that copy, set `RELATIVE_LINKS=true` in `docker/php/local.env` and recreate the container. In the other order, older featured images return 404.

   ```bash
   docker compose up -d --force-recreate cms
   ```

   Use this command after every change to `local.env`. `docker compose restart` fails when the editor has replaced the file.

6. Set a password for one of the imported backend users. The command asks for both values.

   ```bash
   docker compose exec -u www-data cms php artisan october:passwd
   ```

7. Start the frontend as described under Development.

The seed database has October's maintenance mode switched on, so the old Twig pages on port 8080 answer 503. The API, the backend and the Next.js frontend work regardless. Switch it off under Settings in the backend if you need the Twig pages.

### Database credentials

`.env` is the only place for the database name, user and password. Compose passes them to MariaDB, October and phpMyAdmin. MariaDB reads them only while its volume is empty: changing them later does not change an existing database.

`docker compose down -v` deletes the database.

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

These ports, except 3000, and MariaDB's 3306 are only reachable from this machine.

`web/.env.local` sets `CMS_ORIGIN=http://localhost:8080` so the dev server can reach October on the host. For October commands, use `docker compose exec -u www-data cms php artisan <command>`. Without `-u www-data`, files the command creates belong to root and October cannot write to them.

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

This tests the production image locally. The Compose file is not a production configuration.

Stop `pnpm dev` first. Both servers use port 3000.

```bash
docker compose --profile prod up --build
```

The image installs dependencies and builds Next inside Linux, then serves the standalone server. It does not use the `node_modules` folder on your machine. The build does not need the CMS: every route renders at request time (`force-dynamic` in `web/app/layout.tsx`), so the image holds no CMS content and no CMS address. Compose sets `CMS_ORIGIN=http://cms` and the `INSTAGRAM_*` values (from the root `.env`) when the container starts.

Without a profile, `docker compose up` starts only the database and October.

## Routing

Next.js is the public origin. `web/middleware.ts` proxies `/api`, `/adm`, `/dynamic`, `/public`, and `/storage` to October, reading `CMS_ORIGIN` per request, so the browser only ever sees one host and the same image works against any CMS address. Server Components fetch the posts API through `CMS_ORIGIN`: `http://localhost:8080` during `pnpm dev`, and `http://cms` in the production container.

Article URLs are `/news/[slug]`. `/story/:slug` and `/results/:slug` send a permanent redirect (HTTP 301) to `/news/:slug`. Other public redirects (VDLP short links `/s/*`, `/kalender`, etc.) are listed in [`docs/redirects.md`](docs/redirects.md) for `web/next.config.ts`. File to add or edit redirects: [`web/redirects.ts`](web/redirects.ts)
