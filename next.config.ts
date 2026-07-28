import type { NextConfig } from "next";

function r2RemotePattern():
  | { protocol: "https"; hostname: string }
  | undefined {
  const publicUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL;
  if (!publicUrl) {
    return undefined;
  }
  try {
    const { hostname } = new URL(publicUrl);
    return { protocol: "https", hostname };
  } catch {
    return undefined;
  }
}

const r2Pattern = r2RemotePattern();

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      // Any Cloudflare R2 public bucket (*.r2.dev)
      {
        protocol: "https",
        hostname: "**.r2.dev",
      },
      ...(r2Pattern ? [r2Pattern] : []),
    ],
  },
};

export default nextConfig;
