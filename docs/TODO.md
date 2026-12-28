# TODO

Outstanding work only. Decisions about hosting and cutover are in
[`go-live.md`](go-live.md). Completed work is documented in the reference documents and in
[`learnings.md`](learnings.md).

## Remove raw `content` from the post detail JSON

RainLab.Blog keeps two columns on a post. `content` is what the editor saved. `content_html` is written in `beforeValidate` by `Post::formatHtml()`. The frontend renders only `content_html` and has never read `content`. The excerpt does not use the JSON key either.

October still needs the `content` column so the backend can reopen a post and regenerate the HTML. Only the JSON copy should go.

- [ ] Drop `'content' => $post->content` from `detail()` in `cms/plugins/tfvm/api/classes/PostTransformer.php`. Keep `content_html`.
- [ ] Drop `content` from `PostDetail` in `web/types/post.ts`.
- [ ] Remove `content` from the `GET /api/v1/posts/{slug}` example in `docs/cms-endpoints.md`.

## CMS pages render no meta description

Lighthouse reports "Document does not have a meta description" on CMS pages. Checked on the
production build on 11 December 2026: `/orte/spielstaetten` and `/tfvm/geschichte` have no
`<meta name="description">`, while `/`, `/news` and `/news/pizza-cat` do.

The root layout sets a default description. `generateMetadata` in
`web/app/(site)/[...slug]/page.tsx` returns `description: page.meta_description ?? undefined`,
and a key that is present overrides the default even when it is `undefined`.
`web/app/(site)/medien/instagram/page.tsx` uses the same line. `articleMetadata.ts` omits the
key instead, which keeps the default; that is the pattern to copy.

Of the pages the API exposes, only DYP, Förderer and Datenschutz have a `meta_description` in
their theme file (checked in the repository on 28 December 2026).

- [ ] Omit `description` when `meta_description` is empty, in both page files.
- [ ] Write a real `meta_description` for the other exposed pages, starting with
  `orte/spielstaetten`, `media/medien`, `tfvm/geschichte` and `tfvm/mitgliedwerden`. This
  changes theme pages. The default club sentence is a fallback, not a description of the
  page.
- [ ] Re-run Lighthouse on a CMS page, not only on `/` or `/news`, and note the score.

## Open findings

- [ ] **Footer links break.** `web/components/layout/footer/Footer.tsx` uses relative links
  for Impressum, Datenschutz and Förderer, so they resolve under the current path on nested
  pages. The Förderer page is at `/foerderer`, not `tfvm/foerderer`, so that link fails
  everywhere. Found on 2026-11-16, still in the source on 2026-12-28.
- [ ] **Large layout shift on CMS pages.** 0.57 to 0.93 on a hard load, not caused by images.
  Measured on 2026-12-04 and never investigated. The layout has changed since, so measure
  again first.
- [ ] **The Kickerflat link has no accessible name.** On `/tfvm/mitglied-werden` it contains
  only an image without `alt` text. The image is in the theme page.
- [ ] **Default homepage texts exist twice** and already differ: the address in
  `web/lib/siteCopy.ts` lacks "(Neuperlach)", which `SiteSettings::initSettingsData()` has.
- [ ] **`pnpm --dir web startProd` does not start the frontend.** The `web` service needs
  `--profile prod`.

## Needs clarification by the project owner

- **Info block links.** By default, "Mitglied werden" opens the doubles tournament page and
  "Infos zum Jugendtraining" the membership page. The titles and targets look swapped or
  outdated, but the intended targets are not recorded. The defaults are in
  `web/lib/siteCopy.ts` and `cms/plugins/tfvm/api/models/SiteSettings.php`; saved values in
  October override them.

## Candidates for regression tests

Behaviour worth protecting. Not implemented, and no tooling has been chosen.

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
