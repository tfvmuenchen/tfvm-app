# TFVM App integration

## TODO List

- Clearify production setup and how to handle relative urls for pagination. See "(1) URL Path solution review" from agents
- Find a solution for hard coded pages, identify those pages first
- Write endpoints to integrate Pages coming from cms.
  `/api/v1/posts and /api/v1/posts/{slug}`
  only return RainLab.Blog posts, so they won't return the DYP page.
  Or move the content into a blog post (for example in an "Info" category). The existing
  `GET /api/v1/posts/{slug}`
  endpoint would then return it without any backend changes.
  See "CMS vs hard coded page"
  Clearify, how adding a new cms-page to a specific page on the site
