# HTTP redirects (public site)

After cutover, **Next.js** is the public origin. Redirect rules that must work for visitors
live in [`web/next.config.ts`](../web/next.config.ts). They are copied from the live
October **Vdlp.Redirect** inventory (2026-10-12) plus theme-only rules documented here.

**Vdlp.Redirect** on the CMS host (`/adm/vdlp/redirect/redirects`) remains useful for
Twig-only traffic or rollback when the proxy sends requests to October. It does **not**
apply to paths served by Next unless you add middleware or proxy rules.

## Source of truth

| When | Where to add or change a public redirect |
|------|----------------------------------------|
| Next is public | Edit `redirects()` in `web/next.config.ts`, redeploy Next |
| Twig only / rollback | October backend → Redirects (VDLP) |

New public redirects are expected to be **rare**. Prefer updating Next config over
CMS-only VDLP rules after cutover.

## Rules in Next (`redirects()`)

### Blog URL legacy (301)

| From | To |
|------|-----|
| `/story/:slug` | `/news/:slug` |
| `/results/:slug` | `/news/:slug` |

### Short links from VDLP (303)

Inventory verified against live backend, October 2026.

| From | To |
|------|-----|
| `/s/jugendtraining` | `/turniere-und-trainings/jugendtraining` |
| `/s/dypturnier` | `/turniere-und-trainings/doppelturnierserie` |
| `/s/whatsapp` | `https://chat.whatsapp.com/EoHqZgGIBehIcIhnvuVzYp` |
| `/s/facebook` | `https://www.facebook.com/Tischfussballvereinigung/` |
| `/s/youtube` | `https://www.youtube.com/@tfv_muenchen` |
| `/s/instagram` | `https://www.instagram.com/tfv_muenchen/` |

VDLP maps `/s/jugendtraining` and `/s/dypturnier` to CMS pages
(`turniere-trainings/kjt`, `turniere-trainings/dyp`), which October still publishes at
`/tut/kjt` and `/tut/dyp`. Next serves those pages at
`/turniere-und-trainings/jugendtraining` and
`/turniere-und-trainings/doppelturnierserie`. The short links go straight there.

### CMS short paths (301)

October keeps the short URLs. Next redirects them to the public slugs.

| From | To |
|------|-----|
| `/tut/kjt` | `/turniere-und-trainings/jugendtraining` |
| `/tut/dyp` | `/turniere-und-trainings/doppelturnierserie` |
| `/tfvm/mitgliedwerden` | `/tfvm/mitglied-werden` |

### Theme PHP (not in VDLP)

| From | To | Origin |
|------|-----|--------|
| `/kalender` | `http://www.kickerstudio.de/base/de/kalender/?select_venue=city_22` | [`cms/themes/tfvm/pages/calendar/kalender.htm`](../cms/themes/tfvm/pages/calendar/kalender.htm) |

## `next.config.ts` entries to add

Append inside `redirects()` in [`web/next.config.ts`](../web/next.config.ts) (after the
existing `/story` and `/results` rules):

```ts
      {
        source: '/tut/kjt',
        destination: '/turniere-und-trainings/jugendtraining',
        statusCode: 301,
      },
      {
        source: '/tut/dyp',
        destination: '/turniere-und-trainings/doppelturnierserie',
        statusCode: 301,
      },
      {
        source: '/tfvm/mitgliedwerden',
        destination: '/tfvm/mitglied-werden',
        statusCode: 301,
      },
      {
        source: '/kalender',
        destination:
          'http://www.kickerstudio.de/base/de/kalender/?select_venue=city_22',
        statusCode: 302,
      },
      {
        source: '/s/jugendtraining',
        destination: '/turniere-und-trainings/jugendtraining',
        statusCode: 303,
      },
      {
        source: '/s/dypturnier',
        destination: '/turniere-und-trainings/doppelturnierserie',
        statusCode: 303,
      },
      {
        source: '/s/whatsapp',
        destination: 'https://chat.whatsapp.com/EoHqZgGIBehIcIhnvuVzYp',
        statusCode: 303,
      },
      {
        source: '/s/facebook',
        destination: 'https://www.facebook.com/Tischfussballvereinigung/',
        statusCode: 303,
      },
      {
        source: '/s/youtube',
        destination: 'https://www.youtube.com/@tfv_muenchen',
        statusCode: 303,
      },
      {
        source: '/s/instagram',
        destination: 'https://www.instagram.com/tfv_muenchen/',
        statusCode: 303,
      },
```

## References

- Twig footer still uses `https://tfvm.de/s/…` for social icons
  ([`footer.htm`](../cms/themes/tfvm/partials/footer.htm)).
- Sitemap notes: [`docs/sitemap.md`](sitemap.md).
