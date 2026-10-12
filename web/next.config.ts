import type { NextConfig } from 'next'
import { redirects } from './redirects'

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
    return redirects
  },
}

export default nextConfig
