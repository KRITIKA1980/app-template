/** @type {import('next').NextConfig} */
const { PHASE_DEVELOPMENT_SERVER } = require('next/constants')

const isProd = process.env.NODE_ENV === 'production';
const dockerDeploymentEnabled = false;

let exportHtmlEnabled = process.env.EXPORT_ENABLED == 'false' ? false : true;
if (dockerDeploymentEnabled) exportHtmlEnabled = false;

const nextConfig = {
  reactStrictMode: true,

  // swcMinify hata diya (deprecated hai)
  // swcMinify: true,

  productionBrowserSourceMaps: true,

  output: dockerDeploymentEnabled
    ? 'standalone'
    : !exportHtmlEnabled
    ? undefined
    : 'export',

  images: {
    unoptimized: true,
  },

  pageExtensions: ['html.jsx', 'jsx', 'js', 'tsx', 'ts'],

  trailingSlash: false,

  webpack: (config) => {
    config.module.rules.push({
      test: /\.svg$/,
      use: ['@svgr/webpack'],
    });

    return config;
  },

  env: {
    exportHtml: `${exportHtmlEnabled}`,
  },
};

module.exports = nextConfig;
