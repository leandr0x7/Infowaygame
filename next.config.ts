import path from "path";
import { loadEnvConfig } from "@next/env";
import type { NextConfig } from "next";
import withPWAInit from "@ducanh2912/next-pwa";

const projectDir = __dirname;
loadEnvConfig(projectDir);

const withPWA = withPWAInit({
  dest: "public",
  disable:
    process.env.NODE_ENV === "development" ||
    process.env.VERCEL_ENV === "preview",
  register: true,
  workboxOptions: {
    skipWaiting: true,
  },
});

const nextConfig: NextConfig = {
  turbopack: {
    root: projectDir,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api.dicebear.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "static.wikia.nocookie.net",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "upload.wikimedia.org",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "img.poki.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "img.poki-cdn.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "www.datocms-assets.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "golddigger.frvr.com",
        pathname: "/**",
      },
    ],
  },
};

export default withPWA(nextConfig);
