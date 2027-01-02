import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import { mdxOptions } from "./mdx-options.mjs";

const nextConfig: NextConfig = {
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  reactStrictMode: true,
  // Renamed projects keep their old links working (see formerSlugs in data/ventures.ts).
  async redirects() {
    return [
      { source: "/projects/sentiniq", destination: "/projects/signet", permanent: true },
      { source: "/projects/sentiniq/:path*", destination: "/projects/signet/:path*", permanent: true }
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }
        ]
      }
    ];
  }
};

const withMDX = createMDX({
  extension: /\.mdx?$/,
  options: mdxOptions
});

export default withMDX(nextConfig);
