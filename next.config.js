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
  sassOptions: {
    includePaths: [path.join(__dirname, "styles")],
  },
};

module.exports = nextConfig
