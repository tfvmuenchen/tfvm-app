import type { NextConfig } from 'next'
import { redirects } from './redirects'

const nextConfig: NextConfig = {
  output: 'standalone',
  async redirects() {
    return redirects
  },
}

export default nextConfig
