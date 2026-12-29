# TFVM App

Independent Next.js frontend for the Tischfussballvereinigung München website, with October CMS as a headless backend.

The public frontend is the Next.js App Router app in `web/`. The October theme in `cms/themes/tfvm` supplies the content of static pages and still runs the old Twig site. It is not the styling reference for the frontend. Binding requirements and how the parts fit together are in [`docs/architecture.md`](docs/architecture.md).

Edit the repo on your own machine. `node_modules` is installed locally and stays out of git. Docker runs MariaDB and October, and with the `prod` profile also the production Next.js server.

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

## Browser tests

The tests use Playwright with its own Chromium. Install the browser once per machine, and again after a Playwright update:

```bash
pnpm --dir web exec playwright install chromium
```

If Chromium reports missing system libraries, run `pnpm --dir web exec playwright install-deps chromium`. It asks for the `sudo` password.

### Smoke tests

They check the structure of the main pages against a running frontend with the local CMS, either `pnpm --dir web dev` or the production container:

```bash
pnpm --dir web test
```

The default address is `http://localhost:3000`. Set `PLAYWRIGHT_BASE_URL` to test another one.

### Visual tests

They compare the homepage at desktop and mobile size with the approved images in `web/tests/visual/__screenshots__/`. They run against the production image on port 3100, which reads invented content from `web/tests/fixtures/cms-stub.mjs`. October and MariaDB are not needed.

```bash
pnpm --dir web test:visual:up   # build the image, start it with the stub
pnpm --dir web test:visual
```

Run `test:visual:up` again after every change to the frontend or the stub. Otherwise the tests check the old image. To remove both containers, run `docker compose --profile test rm -sf web-test cms-stub`.

After an intended design change, update the approved images, look at them, and commit them with the change:

```bash
pnpm --dir web test:visual:update
```

The images come from Chromium on Linux. Other operating systems render text differently and would need their own. The map is masked and the Instagram feed is empty, so neither is covered.

`pnpm --dir web test:report` opens the report of the last run, with traces and screenshots of failed tests.

### Browser from the terminal

For a quick look at a page without writing a test:

```bash
pnpm --dir web browser open http://localhost:3000/news
pnpm --dir web browser snapshot
pnpm --dir web browser screenshot --full-page --filename=.playwright-artifacts/manual/news.png
pnpm --dir web browser close
```

`pnpm --dir web browser --help` lists all commands. File names are relative to `web/`. Screenshots of real content belong in `web/.playwright-artifacts/manual/`, which Git ignores and test runs do not empty. `web/.playwright/cli.config.json` makes this command use the same Chromium as the tests instead of an installed Google Chrome.

## Production-like run

This tests the production image locally. The Compose file is not a production configuration.

Stop `pnpm dev` first. Both servers use port 3000.

```bash
docker compose --profile prod up --build
```

The image installs dependencies and builds Next inside Linux, then serves the standalone server. It does not use the `node_modules` folder on your machine. The build does not need the CMS (see [`docs/architecture.md`](docs/architecture.md#the-frontend-builds-without-a-cms)). Compose sets `CMS_ORIGIN=http://cms` and the `INSTAGRAM_*` values (from the root `.env`) when the container starts.

Without a profile, `docker compose up` starts only the database and October.

## Routing

Next.js is the public origin and passes the CMS's own paths on to October in `web/middleware.ts`. Both the middleware and the server-side API calls use `CMS_ORIGIN`: `http://localhost:8080` during `pnpm dev`, and `http://cms` in the production container.

- Proxied paths and the API: [`docs/cms-endpoints.md`](docs/cms-endpoints.md)
- Redirects and public URLs: [`docs/redirects.md`](docs/redirects.md)
- All pages: [`docs/sitemap.md`](docs/sitemap.md)
