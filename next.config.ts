import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Vercel's adapter handles packaging; Docker still needs standalone output.
  output: process.env.VERCEL === "1" ? undefined : "standalone",
};

export default nextConfig;
