import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // GitHub Pages typically serves from a project subdirectory
  // If deploying to username.github.io/repo-name, uncomment:
  // basePath: "/ai-english",
  // For user/org site (username.github.io), keep empty
  images: { unoptimized: true },
};

export default nextConfig;
