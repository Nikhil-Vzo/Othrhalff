/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  poweredByHeader: false, // Prevents X-Powered-By: Next.js tech fingerprinting
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  // SEO-03: /vs/omegle is the single canonical Omegle comparison page.
  // The old /vs-omegle URL permanently redirects to it.
  async redirects() {
    return [
      {
        source: '/developers',
        destination: '/team',
        permanent: true,
      },
      {
        source: '/vs/yik-yak',
        destination: '/vs/yikyak',
        permanent: true,
      },
      {
        source: '/vs-omegle',
        destination: '/vs/omegle',
        permanent: true,
      },
    ];
  },
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || process.env.VITE_API_URL,
  },
  async headers() {
    return [
      // Let crawlers read the exclusion even on client-rendered auth shells.
      {
        source: '/:route(home|login)',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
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
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(self), microphone=(self), geolocation=()',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
