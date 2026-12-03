import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@polaris-frame/ui"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
