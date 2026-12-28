# Redirects and public URLs

Next.js answers redirects for the public site. The rules are in the code; this document
explains where they come from and where to change them.

| Source | Contains |
|---|---|
| [`web/redirects.ts`](../web/redirects.ts) | All redirects, loaded by `web/next.config.ts` |
| [`web/lib/paths.ts`](../web/lib/paths.ts) | CMS pages whose public URL differs from the CMS URL |

## Adding or changing a redirect

- **A CMS page gets a different public URL:** add the pair to `cmsPublicPaths` in
  `web/lib/paths.ts`. That creates the 301 redirect and also rewrites menu links, links in
  CMS content and the canonical URL.
- **Anything else:** add the rule to `web/redirects.ts`.

Redirects are fixed when Next is built, so a change needs a new image.

## Current rules

| Group | Status | Origin |
|---|---|---|
| `/story/:slug`, `/results/:slug` to `/news/:slug` | 301 | Article URLs of the Twig site |
| `/medien` to `/medien/youtube` | 301 | The page moved when Instagram was added |
| `/tut/kjt`, `/tut/dyp`, `/tfvm/mitgliedwerden` to their public URLs | 301 | `web/lib/paths.ts`. October keeps the short URLs |
| `/kalender` to Kickerstudio | 302 | PHP in [`kalender.htm`](../cms/themes/tfvm/pages/calendar/kalender.htm) |
| `/s/*` short links for social media and QR codes | 303 | VDLP Redirect in October |

## VDLP Redirect in October

October has its own redirect plugin, edited at `/adm/vdlp/redirect/redirects`. Its rules
apply only to requests that October answers for the host `tfvm.de`, which means the Twig site
or a rollback. Changing a rule there does not change the public Next site, and the other way
round. The Twig footer uses `https://tfvm.de/s/...`.

**Unresolved: two short links have conflicting records.**

| Short link | Inventory of the live backend, 2026-10-12 | Database export, September 2026 | Next |
|---|---|---|---|
| `/s/jugendtraining` | CMS page `turniere-trainings/kjt` | `/` | Youth training page |
| `/s/dypturnier` | CMS page `turniere-trainings/dyp` | `/` | Doubles tournament page |

Either the live rules changed after the export, or one record is wrong. This matters for the
production data; see [`go-live.md`](go-live.md#questions-for-the-project-owner).
