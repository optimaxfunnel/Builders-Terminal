import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Misspelt slug on the reference site; keep old links working.
      { source: "/advice-building-noice", destination: "/advice-building-noise", permanent: true },
      { source: "/forgot-password", destination: "/password/reset", permanent: true },
      { source: "/register-user", destination: "/register", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
