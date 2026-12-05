import fs from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

const localPolarisUiDir = path.resolve(__dirname, "../packages/polaris-frame-ui");
const useLocalPolarisUi =
  process.env.NODE_ENV === "development" && fs.existsSync(localPolarisUiDir);

const nextConfig: NextConfig = {
  transpilePackages: ["@polaris-frame/ui"],
  images: {
    unoptimized: true,
  },
  ...(useLocalPolarisUi
    ? {
        turbopack: {
          resolveAlias: {
            "@polaris-frame/ui": "../packages/polaris-frame-ui/src/index.ts",
            "@polaris-frame/ui/commerce":
              "../packages/polaris-frame-ui/src/commerce/index.ts",
            "@polaris-frame/ui/styles.css":
              "../packages/polaris-frame-ui/src/styles/admin.css",
          },
        },
        webpack: (config) => {
          config.resolve.alias = {
            ...config.resolve.alias,
            "@polaris-frame/ui$": path.join(localPolarisUiDir, "src/index.ts"),
            "@polaris-frame/ui/commerce$": path.join(
              localPolarisUiDir,
              "src/commerce/index.ts"
            ),
            "@polaris-frame/ui/styles.css$": path.join(
              localPolarisUiDir,
              "src/styles/admin.css"
            ),
          };
          return config;
        },
      }
    : {}),
};

export default nextConfig;
