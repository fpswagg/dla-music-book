import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

/** On Vercel, the API runs next to the database; only sign-in stays with the pages. Unset on the server itself. */
const apiOrigin = process.env.API_ORIGIN?.replace(/\/$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    if (!apiOrigin) return [];
    return { beforeFiles: [{ source: "/api/:path((?!auth/|account/).*)", destination: `${apiOrigin}/api/:path` }], afterFiles: [], fallback: [] };
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "sastorage.fpswagg.site", pathname: "/files/**" }],
  },
  async headers() {
    return [
      {
        // The service worker must never be cached by the CDN, or updates never land.
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);
