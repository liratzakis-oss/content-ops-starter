/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
    env: {
        stackbitPreview: process.env.STACKBIT_PREVIEW
    },
    i18n: { locales: ['el', 'en'], defaultLocale: 'el', localeDetection: false },
    trailingSlash: true,
    reactStrictMode: true,
    output: 'export',
    images: { unoptimized: true },
    allowedDevOrigins: [
        '192.168.1.84'
    ]
};

module.exports = nextConfig;
