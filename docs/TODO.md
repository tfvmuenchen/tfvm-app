# TODO

Outstanding work only. Decisions about hosting and cutover are in
[`go-live.md`](go-live.md). Completed work is documented in the reference documents and in
[`learnings.md`](learnings.md).

## Open findings

- [ ] **Streamed metadata placement is timing-dependent; decide after SEO and performance checks.**
  On the local Docker production container, every checked public URL emits one
  `<meta name="description">`. For Chrome, Googlebot and the default Lighthouse CLI
  User-Agent, Next.js 15.5.25 places `title`, `description` and, where present,
  `canonical` in `<head>` or `<body>` according to the route and to whether that URL has
  already been requested. After `docker compose --profile prod restart web`, the first
  request often has those tags in `<head>`; later requests usually stream them into
  `<body>`. `/news` stayed in `<head>`. A User-Agent containing `Chrome-Lighthouse`
  receives the tags in `<head>`. Lighthouse 13.9.1 with its default User-Agent looks in
  `<head>`: the first pass after a restart passed `meta-description` on 25 of 26 routes;
  the warm pass failed 24 routes, including `/` and `/orte/spielstaetten`. The same warm
  spielstaetten audit with `Chrome-Lighthouse` passed. Google documents that a
  `rel="canonical"` link is accepted only in `<head>`
  ([Search Central](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)).
  Warm CMS responses in this investigation put the canonical in `<body>` for Googlebot.
  That is a possible Search issue beyond Lighthouse and has not been checked in Search
  Console. Today's "cold" runs restarted the `web` container. A restart keeps the same
  container filesystem, so it is not a verified empty Next.js Data Cache. Later
  measurements must record process restart, container recreate and Data Cache state
  separately. Findings:
  [`learnings.md`](learnings.md) (2026-12-30, Docker production metadata placement).

  Future investigation. Keep October as the only content source, runtime rendering, the
  existing Data Cache strategy, and streaming of page content:

  1. Compare two local Docker production builds: the current config and
     `htmlLimitedBots: /.*/`.
  2. Measure TTFB, FCP and LCP under equivalent cold and warm cache conditions.
  3. Verify metadata completeness, uniqueness and placement on all indexable routes.
  4. Test slow CMS responses and CMS outages.
  5. Repeat Lighthouse audits with the default User-Agent.
  6. After deployment, verify metadata processing in Google Search Console.
  7. Decide whether to disable metadata streaming from SEO reliability and measured
     performance. Use Lighthouse scores as one input.
- [ ] **Footer links are a temporary frontend copy.** Impressum, Datenschutz and Förderer
  in `web/components/layout/footer/Footer.tsx` now use the public URLs
  `/rechtliches/impressum`, `/rechtliches/datenschutz` and `/foerderer`. Later the footer
  should be fed from the backend navigation object (`fetchNavigation`).
- [ ] **Large layout shift on CMS pages.** 0.57 to 0.93 on a hard load, not caused by images.
  Measured on 2026-12-04 and never investigated. The layout has changed since, so measure
  again first.
- [ ] **The Kickerflat link has no accessible name.** On `/tfvm/mitglied-werden` it contains
  only an image without `alt` text. The image is in the theme page.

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
