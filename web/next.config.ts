import type { NextConfig } from 'next'

const cmsOrigin = process.env.CMS_ORIGIN ?? 'http://localhost:8080'

const nextConfig: NextConfig = {
  output: 'standalone',
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${cmsOrigin}/api/:path*` },
      { source: '/adm', destination: `${cmsOrigin}/adm` },
      { source: '/adm/:path*', destination: `${cmsOrigin}/adm/:path*` },
      { source: '/dynamic/:path*', destination: `${cmsOrigin}/dynamic/:path*` },
      { source: '/public/:path*', destination: `${cmsOrigin}/public/:path*` },
      { source: '/storage/:path*', destination: `${cmsOrigin}/storage/:path*` },
    ]
  },
  async redirects() {
    return [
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
    ]
  },
}

export default nextConfig
