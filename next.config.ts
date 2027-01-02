import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import { mdxOptions } from "./mdx-options.mjs";

const nextConfig: NextConfig = {
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  reactStrictMode: true,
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
