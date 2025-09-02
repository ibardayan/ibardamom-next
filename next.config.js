/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.shopify.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'customer-assets.emergentagent.com',
        port: '',
        pathname: '/**',
      }
    ]
  },
  experimental: {
    // Improve build reliability in containerized environments
    esmExternals: 'loose',
    // Enable server components optimization
    serverComponentsExternalPackages: ['mongodb'],
    // Optimize for production builds
    optimizePackageImports: ['lucide-react'],
  },
  // Enhanced webpack configuration for containerized builds
  webpack(config, { buildId, dev, isServer, defaultLoaders, webpack }) {
    // Ensure proper module resolution
    config.resolve = {
      ...config.resolve,
      alias: {
        ...config.resolve.alias,
        '@': '.',
        '@/components': './components',
        '@/lib': './lib',
        '@/app': './app',
      },
      extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
      fallback: {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        crypto: false,
      },
    }
    
    // Handle problematic modules
    if (isServer) {
      config.externals = config.externals || []
      config.externals.push({
        'supports-color': 'supports-color',
        'debug': 'debug'
      })
    }
    
    // Production optimizations
    if (!dev) {
      config.optimization = {
        ...config.optimization,
        splitChunks: {
          chunks: 'all',
          cacheGroups: {
            vendor: {
              test: /[\\/]node_modules[\\/]/,
              name: 'vendors',
              chunks: 'all',
            },
          },
        },
      }
    }
    
    return config
  },
  // Reduced memory usage for containerized environments
  onDemandEntries: {
    maxInactiveAge: 10000,
    pagesBufferLength: 2,
  },
  // Production-ready headers
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "ALLOWALL" },
          { key: "Content-Security-Policy", value: "frame-ancestors *;" },
          { key: "Access-Control-Allow-Origin", value: process.env.CORS_ORIGINS || "*" },
          { key: "Access-Control-Allow-Methods", value: "GET, POST, PUT, DELETE, OPTIONS" },
          { key: "Access-Control-Allow-Headers", value: "*" },
          // Security headers for production
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "origin-when-cross-origin" },
        ],
      },
      // Cache static assets
      {
        source: '/api/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
        ],
      }
    ]
  },
  // Enable static optimization for better performance
  trailingSlash: false,
  generateEtags: true,
  // Disable x-powered-by header for security
  poweredByHeader: false,
  // Compiler optimizations
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn'],
    } : false,
  },
  // Ensure consistent behavior across environments
  swcMinify: true,
}

module.exports = nextConfig