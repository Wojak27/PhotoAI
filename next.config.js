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
    proxyTimeout: 2147483647,
  },
  images: {
    minimumCacheTTL: 3600,
  },
  httpAgentOptions: {
    keepAlive: false,
  },
  serverRuntimeConfig: {
    NODE_OPTIONS: "--http-server-default-timeout=0"
  },
  staticPageGenerationTimeout: 0,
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
    locales: ['en', 'sv','de', 'pl'],
    defaultLocale: 'en',
    trailingSlash: true,
  },
  domains: [
    {
      domain: 'artsifai.com',
      locales:['en','de','sv', 'pl'],
      defaultLocale: 'en',
    },
    {
      domain: 'artsifai.se',
      defaultLocale: 'se',
      // an optional http field can also be used to test
      // locale domains locally with http instead of https
      http: true,
    }, {
      domain: 'artsifai.de',
      defaultLocale: 'de',
      // an optional http field can also be used to test
      // locale domains locally with http instead of https
      http: true,
    },
  ],
  async rewrites() {
    console.log("Using backend url: ", process.env.FIREBASE_BACKEND_URL + '/:path*')
    return [
      {
        // THis is needed for the requests to the API to work
        source: '/compute/:path*',
        destination: process.env.COMPUTE_BACKEND_URL + '/:path*',
      },
      {
        source: "/orders",
        destination: "https://api.playground.klarna.com/checkout/v3/orders"
      },
      {
        source: '/localstorage/:path*',
        destination: 'http://' + 'localhost' + ':9199/:path*',
      },
      {
        // THis is needed for the requests to the API to work
        source: '/image/:path*',
        destination:
          'https://storage.googleapis.com/' + process.env.NEXT_PUBLIC_USER_FILES_BUCKET_NAME + '/:path*',
      },
      {
        source: '/backend/:path*',
        destination: process.env.FIREBASE_BACKEND_URL + '/:path*',
      },
      {
        source: '/unsplash_images/:text',

        destination: 'https://api.unsplash.com/search/photos?query=:text&page=1&per_page=30&client_id=' + process.env.NEXT_PUBLIC_UNSPLASH_API_KEY,
        // destination: 'https://api.pexels.com/v1/search?query=:text&page=1&per_page=10',
      }
    ]
  },
  // async headers() {
  //   return [
  //     {
  //       source: '/unsplash_images/:text',
  //       headers: [
  //         {
  //           key: 'Authorization: YOUR_API_KEY',
  //           value: process.env.NEXT_PUBLIC_PEXEL_API_KEY,
  //         },
  //         {
  //           key: 'x-another-custom-header',
  //           value: 'my other custom header value',
  //         },
  //       ],
  //     }
  //   ]
  // },
  images: {
    domains: [
      'www.google.com',
      'wallup.net',
      'cdn.pixabay.com',
      'www.pixabay.com',
      'storage.googleapis.com',
      'firestore.googleapis.com',
      'api.unsplash.com',
      'images.unsplash.com',
      'picsum.photos'
    ],
  },
}

const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

module.exports = withBundleAnalyzer(nextConfig)
