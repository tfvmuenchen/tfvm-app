# TODO

Outstanding work only. Decisions about hosting and cutover are in
[`go-live.md`](go-live.md). Completed work is documented in the reference documents and in
[`learnings.md`](learnings.md).

## Open findings

- [ ] **Lighthouse still reports no meta description.** CMS pages and `/` now include
  `<meta name="description">` in the streamed HTML, but Next.js 15.5.25 appends that tag
  to `<body>` for Chrome and Googlebot. Lighthouse looks in `<head>`, so the SEO audit
  on `/orte/spielstaetten` still fails. Checked on the local production build on
  29 December 2026; see [`learnings.md`](learnings.md).
- [ ] **Footer links break.** `web/components/layout/footer/Footer.tsx` uses relative links
  for Impressum, Datenschutz and Förderer, so they resolve under the current path on nested
  pages. The Förderer page is at `/foerderer`, not `tfvm/foerderer`, so that link fails
  everywhere. Found on 2026-11-16, still in the source on 2026-12-28.
- [ ] **Large layout shift on CMS pages.** 0.57 to 0.93 on a hard load, not caused by images.
  Measured on 2026-12-04 and never investigated. The layout has changed since, so measure
  again first.
- [ ] **The Kickerflat link has no accessible name.** On `/tfvm/mitglied-werden` it contains
  only an image without `alt` text. The image is in the theme page.
- [ ] **`pnpm --dir web startProd` does not start the frontend.** The `web` service needs
  `--profile prod`.

## Candidates for regression tests

Behaviour worth protecting. None of these is implemented. Playwright is set up in `web/` (see
[`README.md`](../README.md#browser-tests)) and covers only the homepage, one CMS page, the
news overview and the presence of the main navigation.

- The production image can be built while no CMS is reachable, and one image works with
  different CMS addresses.
- Repeated views of a page do not cause a CMS request each, and pages that were already
  loaded stay available during a CMS outage.
- Visitors never receive a link, image address or redirect with an internal host name.
- Old public URLs, including short links and article links, lead to an existing page.
- Every menu entry leads to an existing page, and each page shows the heading of its section.
- API responses contain the fields the frontend relies on.
- Pages that were not released cannot be read through the pages API.
- Configuration, credentials, logs and member data cannot be downloaded, directly or through
  Next, while public images and PDFs can.
- Copying legacy uploads twice changes nothing and never overwrites a file.
