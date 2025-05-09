import '@llml/ui/globals.css';
import { Providers } from '@/components/providers';
import { cn } from '@llml/ui/lib/utils';
import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';
import type { Metadata } from 'next';
import Script from 'next/script';

export const metadata: Metadata = {
  title: 'llml',
  description: 'Production ready modern app starter',
};

export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)' },
    { media: '(prefers-color-scheme: dark)' },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDev = process.env.NODE_ENV === 'development';

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {!isDev ? (
          <Script
            defer
            src="https://cloud.umami.is/script.js"
            data-website-id="bb23573c-392a-40da-84e7-cbdb30bb1625"
          />
        ) : (
          isDev && (
            <Script src="https://unpkg.com/react-scan/dist/auto.global.js" />
          )
        )}
      </head>
      <body
        className={cn(GeistSans.variable, GeistMono.variable, 'antialiased')}
        suppressHydrationWarning
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
