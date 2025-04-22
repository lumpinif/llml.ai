import '@llml/ui/globals.css';
import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';

import { Providers } from '@/components/providers';
import { cn } from '@llml/ui/lib/utils';
import type { Metadata } from 'next';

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
  return (
    <html lang="en" suppressHydrationWarning>
      {/* TODO:REMOVE THIS */}
      {process.env.NODE_ENV === 'development' && (
        <head>
          <script src="https://unpkg.com/react-scan/dist/auto.global.js" />
        </head>
      )}
      <body
        className={cn(GeistSans.variable, GeistMono.variable, 'antialiased')}
        suppressHydrationWarning
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
