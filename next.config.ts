import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  reactStrictMode: true,
  
  // Allow external scripts from CDN for Plotly
  typescript: {
    // We'll ensure types are correct
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
