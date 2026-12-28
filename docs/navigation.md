# Navigation

The header menu exists twice. The Twig site and the React app stay in sync only when both copies are edited.

The item tree (labels, order, groups) is written down in [`docs/sitemap.md`](sitemap.md). The JSON shape is in [`docs/cms-endpoints.md`](cms-endpoints.md).

## Current setup

| Surface | Source | What visitors get |
|---|---|---|
| Twig header | [`cms/themes/tfvm/partials/nav-items.htm`](../cms/themes/tfvm/partials/nav-items.htm) | The live theme menu, included from `partials/header.htm` |
| React header | [`cms/plugins/tfvm/api/classes/NavigationMenu.php`](../cms/plugins/tfvm/api/classes/NavigationMenu.php) | `GET /api/v1/navigation`, loaded with `fetchNavigation()` in `web/lib/cms.ts` |

`nav-items.htm` is hand-written HTML. A theme page link uses October's `| page` filter (`{{ 'team/team1' | page }}`). `NavigationMenu.php` stores the same page as the file name `team/team1` and resolves it with `Cms::pageUrl()`, then makes the path root-relative. The partial is not parsed to build the JSON.

### When the menu changes

Edit both files in the same change:

1. `cms/themes/tfvm/partials/nav-items.htm`
2. `cms/plugins/tfvm/api/classes/NavigationMenu.php`

That covers a new item, a removed item, a renamed label, a new dropdown child, and a reorder. Editing only the partial updates the Twig site. Editing only `NavigationMenu.php` updates the JSON. The React app has no third list once it renders `fetchNavigation()`.

One difference is intentional: Mitglieder Verifikation (`/members-verify`) is only in the partial. The React app has no such page.

There is no menu screen in `/adm`. Adding a CMS page does not add a menu item.

### What updates from the page file alone

When an item is already listed in `NavigationMenu.php`, changing that theme page's `url` updates the JSON `href` on the next request. The Twig link updates on its own because `| page` reads the same page file. The label and the place in the menu do not.

### Login

Both copies link to `/adm`, the October backend. In the React header, Kickerstudio and Login open in a new browsing context (`target="_blank"`).

The partial's PHP section checks `BackendAuth`. A signed-in backend user sees their login as the label, with `class="button special"`. Everyone else sees Login, with the same class. The JSON item is always `{ "label": "Login", "href": "/adm" }`.

### Groups and the external link

Mannschaften, Turniere und Trainings, and Verein are groups. In the partial the parent is `href="#"`. In the JSON the parent is `"href": null` plus a `children` array. Leaf items omit `children`.

Kickerstudio is the absolute `http://www.kickerstudio.de/…` URL. In the JSON it is the only item with `"external": true`. That flag, and Login’s `/adm` href, are what the React header uses to open those two links in a new browsing context. The Twig anchors have no `target`.

### A missing page file

In the partial, `| page` on an unknown file yields an empty `href` and the rest of the page still renders. In `NavigationMenu.php`, an unknown file makes `GET /api/v1/navigation` return `500` with `{ "message": "Navigation could not be resolved" }`. The Twig pages keep rendering.

## Future outlook

Not implemented. The partial would render its list from `NavigationMenu` instead of repeating the items, so one edit updates the Twig header and the JSON.

The login item stays in the partial either way. The shared list does not carry `class="button special"` or the signed-in username.

### Downfalls

**The theme would depend on the API plugin.** `nav-items.htm` is on every theme page. A partial that calls `Tfvm\Api\Classes\NavigationMenu` fails the page when that plugin is absent. On 2 October 2026 the live install had no `plugins/tfvm` directory (`docs/learnings.md`), so copying the partial there before the plugin is installed takes the current site down.

**A bad entry would fail every Twig page.** `NavigationMenu::items()` throws when a page file cannot be resolved. Called while the header renders, that typo is a 500 for every theme page. Today the same typo in the partial is one empty link.

**The News link would drop the current page number.** The `| page` filter reuses the current route parameters, so on `/news/2` the News item can point at `/news/2`. `items()` always resolves `news/news` to `/news`. Any other shared parameter name changes the same way.
