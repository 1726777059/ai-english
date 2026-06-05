import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/ai-english",
  // For user/org site (username.github.io), comment out the above line
  images: { unoptimized: true },
};

export default nextConfig;
