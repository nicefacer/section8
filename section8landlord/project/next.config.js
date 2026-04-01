const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.NEXT_DIST_DIR || '.next',
  output: process.env.NEXT_OUTPUT_MODE,
  outputFileTracingRoot: path.join(__dirname, '../'),
  typescript: {
    ignoreBuildErrors: false,
  },
  images: { unoptimized: true },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: '/',
          destination: '/funnel/landing',
        },
      ],
    };
  },
};

module.exports = nextConfig;
