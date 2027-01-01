# TFVM App

Independent Next.js frontend for the Tischfussballvereinigung München website, with October CMS as a headless backend.

The public frontend is the Next.js App Router app in `web/`. The October theme in `cms/themes/tfvm` supplies the content of static pages and still runs the old Twig site. It is not the styling reference for the frontend. Binding requirements and how the parts fit together are in [`docs/architecture.md`](docs/architecture.md).

Edit the repo on your own machine. `node_modules` is installed locally and stays out of git. Docker runs MariaDB and October, and with the `prod` profile also the production Next.js server.

## Requirements

Check the project out on a filesystem that Docker can bind-mount, and run the commands below from the project root. The Compose file is for local development, not production hosting (see [`docs/go-live.md`](docs/go-live.md)).

### Docker Compose stack

Needed to run MariaDB and October, and optionally phpMyAdmin or the production-like Next.js container:

- Docker Engine or Docker Desktop, with Compose v2 (`docker compose`)
- A clone of this repository
- The private seed files from [First run](#first-run): `dbexport.sql` and, after provisioning, `docker/php/local.env`

The stack does not need Node.js or pnpm on the host. The `web` image installs those inside the build.

Host ports used by the default files: `3306` (MariaDB), `8080` (October), `8081` (phpMyAdmin, `dev` profile) and `3000` (Next.js, `prod` profile). The published Compose ports except `3000` bind to `127.0.0.1`.

### Local frontend development outside Docker

Needed for `pnpm --dir web dev`, lint, type checks and browser tests on the host:

- Node.js 26
- pnpm 12.31.0, as declared in `web/package.json`
- A running Compose stack if the pages must load CMS content

Any Node installer is fine. nvm is not required. `web/.nvmrc` contains `26` for installers that read that file. Node 25 and later no longer bundle Corepack, so install the pinned pnpm with npm:

```bash
node -v    # v26.x
npm install --global pnpm@12.31.0
pnpm -v    # 12.31.0
```

`web/package.json` declares `"engines": { "node": ">=26" }`. pnpm warns when the host Node is older; it does not refuse the install.

### Migrating from Node.js 22

These steps are for a machine that already ran the frontend on Node.js 22 and pnpm 9. The Docker-only setup stays independent of host Node and pnpm.

1. Install Node.js 26 with the same installer you already use.
2. Install pnpm 12.31.0 as above. Do not rely on Corepack.
3. Reinstall frontend dependencies so `node_modules` matches the new runtime:

   ```bash
   rm -rf web/node_modules
   pnpm --dir web install
   ```

4. Rebuild the production-like image and the visual-test image so they pick up `node:26-alpine`:

   ```bash
   docker compose --profile prod build web
   pnpm --dir web test:visual:up
   ```

5. Confirm the host tools:

   ```bash
   node -v
   pnpm -v
   ```

`pnpm --dir web install --frozen-lockfile` is the check that the lockfile still matches. Keep the two-document `web/pnpm-lock.yaml`; do not delete it and generate a new one.

### CMS provisioning script

`scripts/provision-cms.sh` is a Bash script. It currently expects a Unix-like environment with:

- `bash`
- `unzip`, `rsync`, `sha256sum`, `realpath`
- `mktemp`, `chmod`, `sed`, `head` and `base64`

It also needs `tfvm-dev.zip` and `docker/mysql/dumps/dbexport.sql`. Those files are not in Git.

### Windows and WSL

These notes apply only when the checkout or the editor lives on Windows. They are not requirements for Linux, macOS or a hosting server.

- Prefer a checkout on the WSL filesystem, and run Compose, the provisioning script and `pnpm` from a Linux shell there. Example: `/home/<user>/Development/Projects/TFVM App`.
- Ports published on `127.0.0.1` inside WSL are reachable from Windows as `localhost`.
- **Mapped-drive issue:** do not run Compose or `pnpm` from a Windows drive letter that maps to WSL. Docker Desktop cannot translate `u:\...` style paths and silently mounts empty directories instead of `cms/`, which leaves October serving 404s. Next's compiler also fails on that share.

## First run

Git holds the frontend, the `tfvm.api` plugin, the `tfvm` theme and the October configuration. October itself, the third-party plugins, the media files and the database are not in Git. Two private files supply them. Ask the project owner for both:

| File | Contains | Where it goes |
|---|---|---|
| `tfvm-dev.zip` | The administrator's October install: core, `vendor/`, plugins, media, uploads | Anywhere outside the repo |
| `dbexport.sql` | Database export from September 2026 | `docker/mysql/dumps/dbexport.sql` |

Both contain personal data or credentials. Never commit or share them. Transfer them separately from the Git repository. They are development seed data, not the source for production (see [`docs/go-live.md`](docs/go-live.md)). `.gitignore` blocks `*.zip`, `*.sql` and the dump directory so they cannot be added by accident if they are placed in the working tree.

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

From the project root, start MariaDB and October:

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

`pnpm --dir web startProdLike` runs the same command. Compose finds `docker-compose.yml`
in the parent directory. `pnpm --dir web endProdLike` runs `docker compose down`.

The image installs dependencies and builds Next inside Linux, then serves the standalone server. It does not use the `node_modules` folder on your machine. The build does not need the CMS (see [`docs/architecture.md`](docs/architecture.md#the-frontend-builds-without-a-cms)). Compose sets `CMS_ORIGIN=http://cms` and the `INSTAGRAM_*` values (from the root `.env`) when the container starts.

Without a profile, `docker compose up` starts only the database and October.

## Routing

Next.js is the public origin and passes the CMS's own paths on to October in `web/middleware.ts`. Both the middleware and the server-side API calls use `CMS_ORIGIN`: `http://localhost:8080` during `pnpm dev`, and `http://cms` in the production container.

- Proxied paths and the API: [`docs/cms-endpoints.md`](docs/cms-endpoints.md)
- Redirects and public URLs: [`docs/redirects.md`](docs/redirects.md)
- All pages: [`docs/sitemap.md`](docs/sitemap.md)
