// Stands in for October in the visual tests. Next fetches CMS data on the server, so the
// browser cannot mock it; the `web-test` container reads this server instead.
//
// All content is invented. The response shapes follow docs/cms-endpoints.md. After a
// change, run `test:visual:up` again: it recreates both containers, which also drops
// Next's cached responses.

import { createServer } from 'node:http'

const port = Number(process.env.PORT ?? 4010)

const site = {
  missionTitle: 'Beispielhafte Mission',
  missionHeadline: 'Dies ist ein Testverein.',
  missionDescription:
    'Dieser Text ist frei erfunden und dient nur den Bildvergleichen. Er ist lang genug, um auf schmalen und breiten Ansichten über mehrere Zeilen zu laufen.\nEine zweite Zeile prüft den Umbruch.',
  instagramTitle: 'Bilder aus dem Testverein',
  newsTitle: 'Neues aus dem Testverein',
  communityTitle: 'Zusammen am Testtisch',
  venueTitle: 'Hier wird getestet',
  venueAddress: 'Testverein Musterstadt e. V.\nMusterstraße 1\n12345 Musterstadt',
  venueLatitude: 48.137154,
  venueLongitude: 11.576124,
  infoQrCodes: [
    { title: 'Testgruppe Eins', url: 'https://example.org/gruppe-eins' },
    { title: 'Testgruppe Zwei', url: 'https://example.org/gruppe-zwei' },
  ],
  infoLinks: [
    { title: 'Interner Beispiellink', url: '/orte/spielstaetten' },
    { title: 'Externer Beispiellink', url: 'https://example.org/info' },
  ],
}

const navigation = [
  {
    label: 'Startseite',
    title: 'Ein Testtitel.\nZwei Zeilen.',
    heading: 'Untertitel der Startseite',
    href: '/',
  },
  { label: 'News', heading: 'Untertitel der News', href: '/news' },
  {
    label: 'Mannschaften',
    heading: 'Untertitel der Mannschaften',
    href: null,
    children: [
      { label: 'Testteam 1', href: '/saison/aktuell/team1' },
      { label: 'Testteam 2', href: '/saison/aktuell/team2' },
    ],
  },
  { label: 'Spielstätten', heading: 'Untertitel der Spielstätten', href: '/orte/spielstaetten' },
  { label: 'Extern', href: 'https://example.org/kalender', external: true },
  { label: 'Login', href: '/adm' },
]

// Midday, so the printed date does not depend on the container's time zone.
const posts = [
  {
    title: 'Erster Testbeitrag',
    excerpt: 'Ein kurzer, erfundener Anreißer.',
    published_at: '2026-04-15T12:00:00+02:00',
    author: { name: 'Erika Mustermann' },
  },
  {
    title: 'Zweiter Testbeitrag mit einer deutlich längeren Überschrift',
    excerpt:
      'Dieser Anreißer ist absichtlich länger, damit die Karten in einer Reihe unterschiedlich viel Text enthalten und trotzdem gleich hoch dargestellt werden müssen.',
    published_at: '2026-03-10T12:00:00+01:00',
    author: { name: 'Max Mustermann' },
  },
  {
    title: 'Dritter Testbeitrag ohne Autor',
    excerpt: 'Hier fehlt der Name, das Datum steht allein.',
    published_at: '2026-02-05T12:00:00+01:00',
    author: null,
  },
  {
    title: 'Vierter Testbeitrag ohne Anreißer',
    excerpt: null,
    published_at: '2026-01-20T12:00:00+01:00',
    author: { name: 'Erika Mustermann' },
  },
  {
    title: 'Fünfter Testbeitrag',
    excerpt: 'Er erscheint nur in der Übersicht, nicht auf der Startseite.',
    published_at: '2025-12-01T12:00:00+01:00',
    author: { name: 'Max Mustermann' },
  },
].map((post, index) => ({
  id: index + 1,
  slug: `testbeitrag-${index + 1}`,
  updated_at: post.published_at,
  categories: [],
  featured_image: null,
  ...post,
}))

const pages = {
  'orte/spielstaetten': {
    url: '/orte/spielstaetten',
    title: 'Spielstätten',
    meta_title: null,
    meta_description: null,
    content_html:
      '<h2>Beispielhalle</h2><p>Eine erfundene Spielstätte mit <a href="https://example.org/halle">Beispiellink</a>.</p>',
  },
}

function positiveInteger(value, fallback) {
  const number = Number.parseInt(value ?? '', 10)
  return Number.isNaN(number) ? fallback : Math.max(1, number)
}

function listPosts(searchParams) {
  const page = positiveInteger(searchParams.get('page'), 1)
  const perPage = Math.min(50, positiveInteger(searchParams.get('per_page'), 10))
  const lastPage = Math.max(1, Math.ceil(posts.length / perPage))
  const start = (page - 1) * perPage
  const data = posts.slice(start, start + perPage)
  const path = '/api/v1/posts'
  const pageUrl = (number) => `${path}?per_page=${perPage}&page=${number}`

  return {
    data,
    links: {
      first: pageUrl(1),
      last: pageUrl(lastPage),
      prev: page > 1 ? pageUrl(page - 1) : null,
      next: page < lastPage ? pageUrl(page + 1) : null,
    },
    meta: {
      path,
      per_page: perPage,
      total: posts.length,
      current_page: page,
      last_page: lastPage,
      from: data.length > 0 ? start + 1 : null,
      to: data.length > 0 ? start + data.length : null,
    },
  }
}

function findPost(slug) {
  const post = posts.find((entry) => entry.slug === slug)
  return (
    post && {
      data: { ...post, content_html: `<p>${post.excerpt ?? post.title}</p>`, featured_images: [] },
    }
  )
}

function findPage(path) {
  return Object.hasOwn(pages, path) ? { data: pages[path] } : undefined
}

function respond({ pathname, searchParams }) {
  switch (pathname) {
    case '/api/v1/site':
      return { data: site }
    case '/api/v1/navigation':
      return { data: navigation }
    case '/api/v1/posts':
      return listPosts(searchParams)
  }

  const [, collection, rest] = pathname.match(/^\/api\/v1\/(posts|pages)\/(.+)$/) ?? []
  if (collection === 'posts') {
    return findPost(rest)
  }
  if (collection === 'pages') {
    return findPage(rest)
  }
  return undefined
}

const server = createServer((request, response) => {
  const body = respond(new URL(request.url, 'http://cms-stub'))

  response.writeHead(body ? 200 : 404, { 'Content-Type': 'application/json; charset=utf-8' })
  response.end(JSON.stringify(body ?? { message: 'Not found' }))
})

server.listen(port, () => console.log(`CMS stub listening on ${port}`))

// As PID 1 in the container, Node ignores SIGTERM unless it is handled.
process.on('SIGTERM', () => process.exit(0))
