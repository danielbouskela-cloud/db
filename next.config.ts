import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  
  // Optimize images - only bundle images that are actually imported
  images: {
    unoptimized: false,
  },
};

export default nextConfig;
