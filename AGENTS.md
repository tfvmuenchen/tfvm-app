# Agent notes

This file is the only source of project-specific agent instructions. Do not create copies
for individual tools.

## Before you start

Read [`docs/architecture.md`](docs/architecture.md) before changing how the parts work
together. Otherwise read only what the task needs:

| Task | Read |
|---|---|
| Run, build or check the project | [`README.md`](README.md) |
| Browser tests, screenshots, looking at a page | [`README.md`](README.md#browser-tests) |
| JSON API, CMS images, proxied paths | [`docs/cms-endpoints.md`](docs/cms-endpoints.md) |
| Header menu, page headings, adding a CMS page | [`docs/navigation.md`](docs/navigation.md) |
| Which pages exist and where | [`docs/sitemap.md`](docs/sitemap.md) |
| Redirects and public URLs | [`docs/redirects.md`](docs/redirects.md) |
| Hosting, deployment, production data | [`docs/go-live.md`](docs/go-live.md) |
| Outstanding work and open findings | [`docs/TODO.md`](docs/TODO.md) |
| Infrastructure, uploads, caching, the live host, unexplained behaviour | the matching topic in [`docs/learnings.md`](docs/learnings.md) |

Do not read `learnings.md` from start to end. Its introduction explains how to find entries.

## Scope of changes

- **Frontend tasks** cover `web/`, and `cms/plugins/tfvm/api` when the frontend needs a
  different response. Leave `cms/themes/` untouched unless the request includes it.
- The React and Twig menus may differ. Report a difference; do not synchronise it on your
  own.
- This does not limit CMS, theme or infrastructure work that was explicitly requested.

## Working rules

- Run Compose and `pnpm` from the WSL filesystem, never from a `u:\...` drive letter. The
  README explains why.
- Code style is enforced by ESLint, Prettier and TypeScript. Run the checks listed in the
  README instead of applying style rules from memory.
- For exploratory browser checks use `pnpm --dir web browser`, not custom CDP or automation
  scripts. Save screenshots of real content only in `web/.playwright-artifacts/manual/`.
- Report conflicts between documents, code and instructions, and missing requirements. Do
  not guess or resolve them silently.
- Say whether something was verified locally, verified on a production host, or assumed.

## Maintaining the documentation

- Architectural decisions belong in `architecture.md`, current behaviour in the matching
  reference document, verified findings in `learnings.md`, outstanding work in `TODO.md`.
- Update the affected documentation in the same change as the implementation. Refer to
  source files instead of copying their contents.
- Entries in `learnings.md` are evidence from their date, not current requirements. Check
  them against the code before relying on them.
- When a check produces a fact that future work would otherwise have to rediscover, add it
  to `learnings.md` in the format described there. Keep unverified reasoning out, or label
  it as such.

## Credentials and personal data

Do not commit credentials, private keys, or SSH host details. `.gitignore` already blocks
`*.pem`, `*.key`, `*credentials*`, `.env` files, `auth.json`, SSH private key filenames,
database dumps and `*.zip` archives such as `tfvm-dev.zip`. Do not write personal data,
such as member names or numbers, into the documentation.
