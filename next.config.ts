import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Make deployment identity visible in the UI so preview and production builds are easy to distinguish.
  env: {
    NEXT_PUBLIC_APP_ENV: process.env.VERCEL_ENV ?? "local",
    NEXT_PUBLIC_APP_BRANCH: process.env.VERCEL_GIT_COMMIT_REF ?? "local",
    NEXT_PUBLIC_APP_COMMIT: process.env.VERCEL_GIT_COMMIT_SHA ?? "development"
  }
};

export default nextConfig;
