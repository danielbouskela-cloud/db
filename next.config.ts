import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */

  // Silence Turbopack warning (Next.js 16+ uses Turbopack by default)
  turbopack: {},

  // Optimize images - only bundle images that are actually imported
  images: {
    unoptimized: false,
  },

  // Exclude assets folder from build (design reference screenshots only)
  webpack: (config) => {
    config.module.rules.push({
      test: /\.(png|jpg|jpeg|gif|svg)$/i,
      issuer: /assets\//,
      type: "asset/resource",
      generator: {
        emit: false,
      },
    });
    return config;
  },
};

export default nextConfig;
