import type { NextConfig } from 'next';
import { execSync } from 'node:child_process';

// Build stamp for the footer: date and short commit hash (empty when not in a git repo).
const buildSha = (() => {
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return '';
  }
})();

const nextConfig: NextConfig = {
  // English, Persian and Turkish each have a root layout, so unmatched URLs need app/global-not-found.tsx.
  experimental: { globalNotFound: true },
  env: {
    NEXT_PUBLIC_BUILD_DATE: new Date().toISOString().slice(0, 10),
    NEXT_PUBLIC_BUILD_SHA: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? buildSha
  },
  // Basic security headers on every response.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000' }
        ]
      }
    ];
  },
  // Old URLs from earlier versions of the site.
  async redirects() {
    // The site moved from Vercel to its own server. A build that runs on Vercel serves nothing
    // but permanent redirects to the same path on the new address, so links and search results
    // for the old address keep working. The Search Console verification file stays reachable:
    // the old property has to remain verified to use its "Change of address" tool.
    if (process.env.VERCEL) {
      return [{ source: '/:path((?!google[0-9a-f]+\.html$).*)', destination: 'https://parsa.ireg.fun/:path', statusCode: 301 }];
    }
    return [
      { source: '/log', destination: '/blog', permanent: true },
      { source: '/log/category/:category', destination: '/blog', permanent: true },
      { source: '/log/rss.xml', destination: '/blog/rss.xml', permanent: true },
      { source: '/log/:slug', destination: '/blog/:slug', permanent: true },
      // Game pages (privacy policies for Google Play) exist in English only; the language
      // switch in the header would otherwise lead to a 404.
      { source: '/:lang(fa|tr)/games/:path*', destination: '/games/:path*', permanent: false }
    ];
  }
};

export default nextConfig;
