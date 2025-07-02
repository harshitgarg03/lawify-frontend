/** @type {import('next').NextConfig} */
const nextConfig = {
  // Optimize for Azure App Service
  output: 'standalone',

  // Ensure proper static file handling
  experimental: {
    outputFileTracingRoot: process.cwd()
  },

  // Disable SWC minification if causing issues in Azure
  swcMinify: true,

  // Ensure proper image optimization
  images: {
    unoptimized: false
  },

  // Webpack configuration for Azure compatibility
  webpack: (config, { isServer: _isServer }) => {
    // Ensure proper module resolution
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      net: false,
      tls: false
    }

    return config
  }
}

module.exports = nextConfig
