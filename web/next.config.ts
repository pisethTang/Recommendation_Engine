import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
const sentryDsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

/**
 * The CSP (Content Security Policy) is a list of what a page may load. Everything but the posters comes from this site.
 * Next.js puts small scripts and styles inside its pages, so 'unsafe-inline' has to allow those: docs/adr.md says why.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  // React needs eval for its error messages in development.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  // Posters come straight from TMDB.
  "img-src 'self' data: https://image.tmdb.org",
  // Errors and page speed go to Sentry, the one other address a page may talk to.
  ...(sentryDsn ? [`connect-src 'self' ${new URL(sentryDsn).origin}`] : []),
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  // No other site can show this one inside a frame, where a visitor could be tricked into clicking.
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Lets Sentry turn an error in the built code back into the line we wrote. The code is public on GitHub anyway.
  productionBrowserSourceMaps: true,
  env: { NEXT_PUBLIC_RELEASE: process.env.VERCEL_GIT_COMMIT_SHA ?? "" },
  headers: async () => [
    {
      source: "/(.*)",
      headers: [
        { key: "Content-Security-Policy", value: contentSecurityPolicy },
        // The browser trusts the type of each file, and doesn't guess it from the content.
        { key: "X-Content-Type-Options", value: "nosniff" },
        // Other sites learn which site a visitor came from, without the page.
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=()" },
      ],
    },
  ],
};

export default nextConfig;
