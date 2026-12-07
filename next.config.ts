import { withSentryConfig } from "@sentry/nextjs";
import type { NextConfig } from "next";

// A conservative set — real protection (clickjacking, MIME sniffing, forced
// HTTPS, locking down unused browser features) without a strict script-src
// CSP, which risks breaking Next.js hydration, Sentry, and Stripe.js without
// careful nonce-based testing. Revisit script-src as a dedicated follow-up.
const SECURITY_HEADERS = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self';" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
      // The site's own CSS, JS and font files (one set per deploy). Google fetches them to render
      // pages, which is fine, but listed them as 192 "Crawled - currently not indexed" pages in
      // Search Console. noindex keeps them out of that report without blocking the fetch, which
      // a robots.txt rule would, and Google needs these files to render the page properly.
      { source: "/_next/static/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
  async redirects() {
    // /waitlist was removed once signup went fully self-serve — this keeps
    // old ad clicks, bookmarks, and backlinks from 404ing. Absolute
    // destination (not a relative "/pricing") so a request that arrives via
    // the apex domain (ripplewatch.ai, which itself 308s to www at the
    // Vercel domain level) resolves straight to the final www URL in this
    // one hop, instead of landing on /pricing under whichever host the
    // request happened to be on at that point in the chain.
    return [
      { source: "/waitlist", destination: "https://www.ripplewatch.ai/pricing", permanent: true },
      // Next serves the homepage at /index as a duplicate URL (canonical already points home, which is why Search Console
      // lists it as an "alternate page"). A permanent redirect folds it into the homepage for good.
      { source: "/index", destination: "https://www.ripplewatch.ai/", permanent: true },
    ];
  },
};

export default withSentryConfig(nextConfig, {
  // For all available options, see:
  // https://www.npmjs.com/package/@sentry/webpack-plugin#options

  org: "ripplewatch",

  project: "javascript-nextjs",

  // Only print logs for uploading source maps in CI
  silent: !process.env.CI,

  // For all available options, see:
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

  // Upload a larger set of source maps for prettier stack traces (increases build time)
  widenClientFileUpload: true,

  // Route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
  // This can increase your server load as well as your hosting bill.
  // Note: Check that the configured route will not match with your Next.js middleware, otherwise reporting of client-
  // side errors will fail.
  tunnelRoute: "/monitoring",

  webpack: {
    // Enables automatic instrumentation of Vercel Cron Monitors. (Does not yet work with App Router route handlers.)
    // See the following for more information:
    // https://docs.sentry.io/product/crons/
    // https://vercel.com/docs/cron-jobs
    automaticVercelMonitors: true,

    // Tree-shaking options for reducing bundle size
    treeshake: {
      // Automatically tree-shake Sentry logger statements to reduce bundle size
      removeDebugLogging: true,
    },
  }
});
