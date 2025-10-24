import type { NextConfig } from 'next';
import path from 'path';

const nextConfig: NextConfig = {
    output: 'standalone',
    images: {
        remotePatterns: [
            {
                protocol: 'http',
                hostname: 'localhost',
                port: '8000',
                pathname: '/media/**',
            },
            {
                protocol: 'http',
                hostname: '127.0.0.1',
                port: '8000',
                pathname: '/media/**',
            },
            {
                protocol: 'http',
                hostname: '65.2.166.183',
                port: '8000',
                pathname: '/media/**',
            },
            {
                protocol: 'https',
                hostname: 'incentiwise-d-work-demo-media.s3.amazonaws.com',
                port: '',
                pathname: '/**',
            },
        ],
    },

    experimental: {
        turbo: {
            rules: {
                '*.svg': {
                    loaders: ['@svgr/webpack'],
                    as: '*.ts',
                },
            },
        },
    },
    webpack: (config) => {
        config.module.rules.push({
            test: /\.svg$/i,
            use: [{ loader: '@svgr/webpack', options: { icon: true } }],
        });

        // Add your existing alias configurations
        config.resolve.alias['@api/*'] = path.join(__dirname, './src/app/api/*');
        config.resolve.alias['@layouts/*'] = path.join(__dirname, './src/layouts/*');
        config.resolve.alias['@components/*'] = path.join(__dirname, './src/components/*');
        config.resolve.alias['@ui/*'] = path.join(__dirname, './src/components/Ui/*');
        config.resolve.alias['@common/*'] = path.join(__dirname, './src/common/*');
        config.resolve.alias['@stores/*'] = path.join(__dirname, './src/stores/*');
        config.resolve.alias['@hooks/*'] = path.join(__dirname, './src/hooks/*');
        config.resolve.alias['@redux/*'] = path.join(__dirname, './src/redux/*');
        config.resolve.alias['@styles/*'] = path.join(__dirname, './src/styles/*');
        config.resolve.alias['@helper/*'] = path.join(__dirname, './src/helper/*');
        config.resolve.alias['@services/*'] = path.join(__dirname, './src/Services/*');
        config.resolve.alias['@widgets/*'] = path.join(__dirname, './src/widgets/*');
        config.resolve.alias['@assets/*'] = path.join(__dirname, './public/assets/*');
        config.resolve.alias['@images/*'] = path.join(__dirname, './public/images/*');

        return config;
    },
};

export default nextConfig;
