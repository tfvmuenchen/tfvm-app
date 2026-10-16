# Agent notes

Read `docs/learnings.md` before investigating infrastructure, upload paths, URL
generation, or the live host. It records what has been verified in the container and on
the live server, with the method used, so those checks are not repeated or contradicted.

Other context worth reading before changing related code:

- `README.md` — how to run the stack, and why Compose must be started from the WSL
  filesystem rather than a `u:\...` drive letter
- `docs/cms-endpoints.md` — the JSON API the frontends consume
- `docs/navigation.md` — the two header-menu copies, and the future single-source outlook
- `docs/go-live.md` — draft cutover plan, with its open questions listed

When a check produces a fact that future work would otherwise have to rediscover, append
it to `docs/learnings.md` with the date and how it was verified. Keep unverified
reasoning out of that file, or label it as such.

Do not commit credentials, private keys, or SSH host details. `.gitignore` already blocks
`*.pem`, `*.key`, `*credentials*` and `.env` files.
