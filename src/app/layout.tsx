'use client';

import '@styles/core.scss';
import { Work_Sans } from 'next/font/google';
import React from 'react';
import BaseLayout from '@layouts/BaseLayout';

const poppins = Work_Sans({
    weight: ['400', '500', '700'],
    subsets: ['latin'],
    style: ['normal', 'italic'],
    display: 'swap',
    preload: true,
    variable: '--font-family',
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <head>
                <title>Incentiwise</title>
                <meta
                    name="description"
                    content="Incentiwise is a comprehensive rewards and recognition platform designed to boost employee engagement, motivation, and productivity. Empower your organization with a seamless system for recognizing achievements, rewarding excellence, and fostering a positive workplace culture."
                />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <meta
                    name="author"
                    content="Bharat Maliya <maliyabharat10@gmail.com>, Pradeep patel <>"
                />
                <link rel="stylesheet" href="https://unpkg.com/aos@next/dist/aos.css" />
                <link rel="icon" href="/favicon.png" />
                <link rel="stylesheet" href="https://unpkg.com/cropperjs/dist/cropper.min.css" />
            </head>
            <body>
                <main className={poppins.className}>
                    <BaseLayout>{children}</BaseLayout>
                </main>
                <div id={'portal'} />
            </body>
        </html>
    );
}
