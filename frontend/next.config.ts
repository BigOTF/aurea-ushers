import type { NextConfig } from "next";
const origin = process.env.API_ORIGIN || "http://127.0.0.1:4018";
const config: NextConfig = {
  async rewrites() {
    return [
      { source: "/api/v1/:path*", destination: origin + "/api/v1/:path*" },
    ];
  },
};
export default config;
