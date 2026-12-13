import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Disable caching to prevent CSS issues */
  onDemandEntries: {
    maxInactiveAge: 25 * 1000,
    pagesBufferLength: 2,
  },
  // Force fresh CSS on every load in development
  experimental: {
    optimizeCss: false,
  },
  
  // Disable image optimization
  images: {
    unoptimized: true,
  },
  
  // Note: For Cloud deployment, security headers are configured in public/_headers
  // This project can be deployed to:
  // - Vercel (Recommended): Zero configuration, automatic Next.js support
  // - Cloudflare Pages: Use @cloudflare/next-on-pages adapter
  // - Build command: npm run build
  // - Build output directory: .next
};

export default nextConfig;
