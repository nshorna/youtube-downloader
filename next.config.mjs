/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    // Enable image optimization for better SEO and performance
    // Allow YouTube and TikTok thumbnail domains (keep in sync with isAllowedThumbnailUrl in lib/utils.ts)
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.ytimg.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "img.youtube.com",
        pathname: "/**",
      },
      { protocol: "https", hostname: "**.tiktokcdn.com", pathname: "/**" },
      { protocol: "https", hostname: "**.tiktokcdn-us.com", pathname: "/**" },
      { protocol: "https", hostname: "**.tiktokcdn-eu.com", pathname: "/**" },
    ],
    // Keep unoptimized for static exports if needed, but enable optimization for better SEO
    // unoptimized: true, // Commented out to enable optimization
  },
}

export default nextConfig
