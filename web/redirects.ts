import { cmsPathRedirects, publicPathForCms } from './lib/paths'

export const redirects = [
  {
    source: '/story/:slug',
    destination: '/news/:slug',
    statusCode: 301,
  },
  {
    source: '/results/:slug',
    destination: '/news/:slug',
    statusCode: 301,
  },
  {
    source: '/medien',
    destination: '/medien/youtube',
    statusCode: 301,
  },
  ...cmsPathRedirects,
  {
    source: '/kalender',
    destination: 'http://www.kickerstudio.de/base/de/kalender/?select_venue=city_22',
    statusCode: 302,
  },
  {
    source: '/s/jugendtraining',
    destination: publicPathForCms('/tut/kjt'),
    statusCode: 303,
  },
  {
    source: '/s/dypturnier',
    destination: publicPathForCms('/tut/dyp'),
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
];
