import type { NextConfig } from 'next'

// GitHub Pages: static export served from /<repo>. Set BASE_PATH=/delwii-site when building there.
const basePath = (process.env.BASE_PATH || '').replace(/\/$/, '')

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(process.env.NEXT_OUTPUT === 'export'
    ? { output: 'export' as const, images: { unoptimized: true }, basePath, trailingSlash: true }
    : {}),
  env: { NEXT_PUBLIC_BASE_PATH: process.env.NEXT_OUTPUT === 'export' ? basePath : '' },
}

export default nextConfig
