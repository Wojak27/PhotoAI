/** @type {import('next').NextConfig} */

const path = require('path')

const securityHeaders = [
  {
    key: 'Referrer-Policy',
    value: 'origin-when-cross-origin'
  }

]

const nextConfig = {
  images: {
    domains: ['storage.googleapis.com', 'firebasestorage.googleapis.com']
  },
  reactStrictMode: false,
  sassOptions: {
    includePaths: [path.join(__dirname, "styles")],
  },
  async rewrites() {
    return [
      {
        // THis is needed for the requests to the API to work
        source: '/api/:path*',
        destination: 'http://localhost:5000/:path*',
      },
      {
        // THis is needed for the requests to the API to work
        source: '/image/:path*',
        destination: 'https://storage.googleapis.com/autoart-791ec.appspot.com/:path*',
      },
    ]
  },
};

module.exports = nextConfig
