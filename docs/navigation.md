# Navigation

The header menu exists twice, once for the Twig site and once for the React app. The two
copies are independent and may differ.

The item tree is in [`sitemap.md`](sitemap.md), the JSON shape in
[`cms-endpoints.md`](cms-endpoints.md#get-apiv1navigation).

## Current setup

| Surface | Source | What visitors get |
|---|---|---|
| Twig header | [`nav-items.htm`](../cms/themes/tfvm/partials/nav-items.htm) | The theme menu, included from `partials/header.htm` |
| React header | [`NavigationMenu.php`](../cms/plugins/tfvm/api/classes/NavigationMenu.php) | `GET /api/v1/navigation`, loaded with `fetchNavigation()` in `web/lib/cms.ts` |
| React footer | [`Footer.tsx`](../web/components/layout/footer/Footer.tsx) | Hardcoded public URLs for Impressum, Datenschutz and Förderer |

`nav-items.htm` is hand-written HTML. A theme page link uses October's `| page` filter (`{{ 'team/team1' | page }}`). `NavigationMenu.php` stores the same page as the file name `team/team1` and resolves it with `Cms::pageUrl()`, then makes the path root-relative. The partial is not parsed to build the JSON, and the React app has no third list.

There is no menu screen in `/adm`.

### When the menu changes

A menu change for the React app edits `NavigationMenu.php` only. Change `nav-items.htm` only
when the request includes the Twig site. If the copies differ afterwards, say so and add the
difference to the list below. Do not align them on your own.

### Intentional differences

- **Mitglieder Verifikation** (`/members-verify`) is only in the Twig menu. The page was
  removed from the React app on 2026-12-27.
- **Login** shows the user name of a signed-in backend user in Twig. The JSON always says
  `Login`.
- **Kickerstudio and Login** open in a new browsing context in React, not in Twig.

### What updates from the page file alone

When an item is already listed in `NavigationMenu.php`, changing that theme page's `url` updates the JSON `href` on the next request. The Twig link updates on its own because `| page` reads the same page file. The label and the place in the menu do not.

### Groups and the external link

Mannschaften, Turniere und Trainings, Medien, and Verein are groups. In the partial the parent is `href="#"`. In the JSON the parent is `"href": null` plus a `children` array. Leaf items omit `children`.

Kickerstudio is the only item with `"external": true`. That flag and Login's `/adm` are what the React header uses to open those two links in a new browsing context.

### A missing page file

In the partial, `| page` on an unknown file yields an empty `href` and the rest of the page still renders. In `NavigationMenu.php`, an unknown file makes `GET /api/v1/navigation` return `500`. The Twig pages keep rendering.

## Page heading

The big title and the slogan in the React page header come from the menu entry, not from the
page. `resolveSection()` in `web/components/navigation/resolveSection.ts` picks the entry for
the current URL. A page below a menu entry, such as an article under `/news`, uses that
entry. Unknown URLs show no heading.

The heading is stored in the menu because the header renders before the page and has to know
which section a URL belongs to. Only the menu holds that grouping. Two alternatives were
rejected:

- **A field on the theme page.** Every team page would repeat the same slogan, and home, the
  news index and articles are not theme pages the API exposes.
- **A settings form.** It would store the same groups a second time and could drift from the
  menu.

A missing heading makes the endpoint fail, so a new entry cannot be published without one.
The Twig header does not print the slogan.

## Adding a CMS page to the React app

A new theme page appears neither in the React app nor in a menu by itself.

1. The page exists in October with a `url` and a `title`, and is not hidden.
2. Add its file name to `PagesController::EXPOSED`. Next then shows it at the page's `url`.
3. Give the theme page a page-specific `meta_description`. Without it, Next falls back
   to the club sentence from the root layout.
4. If the public URL should differ, add the pair to `web/lib/paths.ts`; see
   [`redirects.md`](redirects.md).
5. If it belongs in the menu, add it to `NavigationMenu.php`.

A blog post needs none of these steps.

## Future outlook

Not implemented. The partial would render its list from `NavigationMenu` instead of repeating the items, so one edit updates the Twig header and the JSON.

The login item stays in the partial either way. The shared list does not carry `class="button special"` or the signed-in username.

### Downfalls

**The theme would depend on the API plugin.** `nav-items.htm` is on every theme page. A partial that calls `Tfvm\Api\Classes\NavigationMenu` fails the page when that plugin is absent. On 2 October 2026 the live install had no `plugins/tfvm` directory (`learnings.md`, "Live layout details"), so copying the partial there before the plugin is installed takes the current site down.

**A bad entry would fail every Twig page.** `NavigationMenu::items()` throws when a page file cannot be resolved. Called while the header renders, that typo is a 500 for every theme page. Today the same typo in the partial is one empty link.

**The News link would drop the current page number.** The `| page` filter reuses the current route parameters, so on `/news/2` the News item can point at `/news/2`. `items()` always resolves `news/news` to `/news`. Any other shared parameter name changes the same way.
