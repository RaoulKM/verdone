import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Photos stockées sur Vercel Blob
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
  experimental: {
    serverActions: {
      // jusqu'à 8 photos de 5 Mo par envoi
      bodySizeLimit: "42mb",
    },
  },
};

export default nextConfig;
