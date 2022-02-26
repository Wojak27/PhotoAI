/** @type {import('next').NextConfig} */

const path = require('path')

const securityHeaders = [
  {
    key: 'Referrer-Policy',
    value: 'origin'
  }

]

const nextConfig = {
  reactStrictMode: false,
  async headers() {
    return [
      {
        // Apply these headers to all routes in your application.
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/(.*)",
        destination: "https://localhost:5002/:path*",
      },
    ];
  },
  sassOptions: {
    includePaths: [path.join(__dirname, "styles")],
  },
};

module.exports = nextConfig
