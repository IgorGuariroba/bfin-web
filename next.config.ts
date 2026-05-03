import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["@auth0/nextjs-auth0"],
  webpack: (config) => {
    config.ignoreWarnings = [
      { module: /@auth0\/nextjs-auth0\/dist\/utils\/dpopUtils\.js/ },
    ];
    return config;
  },
};

export default nextConfig;
