/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
    env: {
        stackbitPreview: process.env.STACKBIT_PREVIEW
    },
    // No i18n routing: it is incompatible with output: 'export'. English is generated under /en/.
    trailingSlash: true,
    reactStrictMode: true,
    output: 'export',
    images: { unoptimized: true },
    allowedDevOrigins: [
        '192.168.1.84'
    ]
};

module.exports = nextConfig;
