import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Mongoose uses Node.js native modules — keep it server-side only
  serverExternalPackages: ["mongoose"],
};

export default nextConfig;
