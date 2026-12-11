import type { NextConfig } from "next";

// Alamat backend (folder ../backend). Dipakai server saat mengambil data dan
// oleh rewrite di bawah, yang meneruskan "/api/v1/*" dari browser ke backend
// sehingga cookie sesi tetap satu domain (tanpa CORS).
const apiUrl = (process.env.API_URL ?? "http://localhost:4000").replace(/\/$/, "");

const nextConfig: NextConfig = {
  output: process.env.VERCEL ? undefined : "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    return [{ source: "/api/v1/:path*", destination: `${apiUrl}/api/v1/:path*` }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
