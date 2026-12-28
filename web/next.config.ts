import type { NextConfig } from 'next'
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '/open-tool-index'
const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  poweredByHeader: false,
  experimental: { cpus: 2 }
}
export default config
