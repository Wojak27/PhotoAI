/** @type {import('next').NextConfig} */

const path = require('path')

const securityHeaders = [
  {
    key: 'Referrer-Policy',
    value: 'origin-when-cross-origin',
  },
]

const nextConfig = {
  experimental: {
    scrollRestoration: true,
  },
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
  reactStrictMode: false,
  sassOptions: {
    includePaths: [path.join(__dirname, 'styles')],
  },
  i18n: {
    locales: ['en', 'se'],
    defaultLocale: 'en',
  },
  domains: [
    {
      domain: 'artsifai.com',
      defaultLocale: 'en',
    },
    {
      domain: 'artsifai.se',
      defaultLocale: 'se',
      // an optional http field can also be used to test
      // locale domains locally with http instead of https
      http: true,
    },{
      domain: 'artsifai.de',
      defaultLocale: 'de',
      // an optional http field can also be used to test
      // locale domains locally with http instead of https
      http: true,
    },
  ],
  async rewrites() {
    return [
      {
        // THis is needed for the requests to the API to work
        source: '/compute/:path*',
        destination: process.env.COMPUTE_BACKEND_URL + '/:path*',
      },
      {
        source: '/localstorage/:path*',
        destination: 'http://' + 'localhost' + ':9199/:path*',
      },
      {
        // THis is needed for the requests to the API to work
        source: '/image/:path*',
        destination:
          'https://storage.googleapis.com/'+ process.env.NEXT_PUBLIC_USER_FILES_BUCKET_NAME + '/:path*',
      },
      {
        source: '/backend/:path*',
        destination: process.env.FIREBASE_BACKEND_URL + '/:path*',
      },
    ]
  },
  images: {
    domains: [
      'www.google.com',
      'wallup.net',
      'cdn.pixabay.com',
      'www.pixabay.com',
      'storage.googleapis.com',
      'firestore.googleapis.com',
    ],
  },
}

const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

module.exports = withBundleAnalyzer(nextConfig)
