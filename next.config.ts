import type { NextConfig } from "next";

const buildId = process.env.GIT_SHA ?? process.env.NEXT_PUBLIC_BUILD_ID ?? "shop-v1";
const scriptPolicy = process.env.NODE_ENV === "development" ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'" : "script-src 'self' 'unsafe-inline'";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  compress: true,
  generateBuildId: async () => buildId,
  env: { NEXT_PUBLIC_BUILD_ID: buildId },
  experimental: {
    agentFeedback: true,
    inlineCss: false,
  },
  cacheComponents: true,
  turbopack: {
    rules: {
      '*.css': { loaders: ['@tailwindcss/turbopack'] },
    },
  },
  partialPrefetching: true,
  cacheLife: {
    catalog: { stale: 30, revalidate: 300, expire: 86400 },
    pages: { stale: 30, revalidate: 600, expire: 86400 },
    content: { stale: 300, revalidate: 3600, expire: 604800 },
  },
  async redirects() {
    // Installations are the gallery's default view, so they live at /gallery itself.
    return [{ source: "/gallery/installations", destination: "/gallery", permanent: true }];
  },
  async headers() {
    return [
      { source: "/:path*", headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
        { key: "Content-Security-Policy", value: `default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; ${scriptPolicy}; connect-src 'self'; frame-src https://www.youtube-nocookie.com; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` },
      ] },
      { source: "/cart", headers: [{ key: "Cache-Control", value: "private, no-store" }] },
      { source: "/checkout", headers: [{ key: "Cache-Control", value: "private, no-store" }] },
      { source: "/search", headers: [{ key: "Cache-Control", value: "private, no-store" }] },
      { source: "/c/:category/:refine*", headers: [{ key: "Cache-Control", value: "public, s-maxage=600, stale-while-revalidate=600" }] },
      { source: "/c/:category", headers: [{ key: "Cache-Control", value: "public, s-maxage=600, stale-while-revalidate=600" }] },
      { source: "/account/:path*", headers: [{ key: "Cache-Control", value: "private, no-store" }] },
      { source: "/order/:path*", headers: [{ key: "Cache-Control", value: "private, no-store" }] },
      { source: "/documents/:path*", headers: [{ key: "Cache-Control", value: "private, no-store" }] },
      { source: "/admin", headers: [{ key: "Cache-Control", value: "private, no-store" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/admin/:path*", headers: [{ key: "Cache-Control", value: "private, no-store" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/internal/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }, { key: "Service-Worker-Allowed", value: "/" }] },
    ]
  },
};

export default nextConfig;
