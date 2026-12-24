import type { NextConfig } from "next";

// GitHub Pages serves a project site from /<repo-name>, so the deploy workflow
// sets this. It stays empty for local development.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
};

export default nextConfig;
