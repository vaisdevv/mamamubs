import type { NextConfig } from 'next';
const challenge = 'https://challenges.cloudflare.com';
const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  productionBrowserSourceMaps: false,
  serverExternalPackages: [
    '@electric-sql/pglite',
    'pg',
    '@sentry/node',
    '@supabase/supabase-js',
    '@upstash/redis',
  ],
  experimental: { cpus: 2 },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: Object.entries({
          'Content-Security-Policy': `default-src 'none'; manifest-src 'self'; media-src 'self' blob:; worker-src 'self'; script-src 'self' ${challenge}; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' ${challenge}; frame-src ${challenge}; frame-ancestors 'none'; object-src 'none'; form-action 'self'; base-uri 'none'`,
          'Referrer-Policy': 'no-referrer',
          'X-Content-Type-Options': 'nosniff',
          'X-Frame-Options': 'DENY',
          'Strict-Transport-Security': 'max-age=31536000',
          'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
          ...(process.env.APP_MODE === 'preview' || process.env.VERCEL_ENV === 'preview'
            ? { 'X-Robots-Tag': 'noindex, nofollow, noarchive' }
            : {}),
        }).map(([key, value]) => ({ key, value })),
      },
      {
        source: '/staff',
        headers: [
          {
            key: 'Permissions-Policy',
            value: 'camera=(self), microphone=(self), geolocation=(), payment=()',
          },
        ],
      },
    ];
  },
};
export default config;
