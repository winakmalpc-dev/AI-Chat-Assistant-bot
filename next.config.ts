import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Production optimizations
  compress: true,
  poweredByHeader: false,
  
  // Environment-specific settings
  typescript: {
    ignoreBuildErrors: false, // Enable TypeScript checking in production
  },
  
  // Strict mode for better error handling
  reactStrictMode: true,
  
  // Security headers
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
      {
        source: '/api/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, must-revalidate',
          },
        ],
      },
    ];
  },
  
  // CORS configuration
  async redirects() {
    return [
      {
        source: '/api/:path*',
        has: [
          {
            type: 'header',
            key: 'origin',
            value: '(?!.*localhost:3000)(?!.*127.0.0.1:3000)(.*)',
          },
        ],
        permanent: false,
        missing: [
          {
            type: 'header',
            key: 'authorization',
          },
        ],
      },
    ];
  },
  
  // Build optimizations
  webpack: (config, { dev, isServer }) => {
    // Development-specific optimizations
    if (dev) {
      config.watchOptions = {
        ignored: ['**/*'],
      };
    }
    
    // Production optimizations
    if (!dev && !isServer) {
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
      };
    }
    
    return config;
  },
  
  // ESLint configuration
  eslint: {
    ignoreDuringBuilds: false, // Enable ESLint in production
  },
  
  // Experimental features for better performance
  experimental: {
    optimizeCss: true,
    optimizePackageImports: ['lucide-react', '@radix-ui/react-icons'],
  },
  
  // Output configuration
  output: 'standalone',
  
  // Image optimization
  images: {
    formats: ['image/webp', 'image/avif'],
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
};

export default nextConfig;
