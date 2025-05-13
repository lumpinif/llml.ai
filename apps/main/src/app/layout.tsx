import '@llml/ui/globals.css';
import { Providers } from '@/components/providers';
import { cn } from '@llml/ui/lib/utils';
import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';
import type { Metadata, Viewport } from 'next';
import Script from 'next/script';

export const metadata: Metadata = {
  metadataBase: new URL('https://llml.ai'),
  title: {
    template: 'llml.ai | %s',
    default: 'llml.ai - Next-Gen AI-powered Web Browser',
  },
  description:
    'Online AI-powered Web Browser can turn any website into a knowledge base with LLM Agents and blazing fast URL reading and links scraping',
  keywords: [
    'Online Web Browser',
    'Agentic Web Browser',
    'Website Links Extractor',
    'Turn any website into knowledge base',
    'Read any website with AI',
    'Firecrawl Alternative',
    'AI Chatbot',
    'URL reading',
    'URL scraping',
    'URL crawling',
    'html to markdown converter',
  ],
  authors: [{ name: '@felixlyu_1018' }],
  creator: '@felixlyu_1018',
  publisher: '@felixlyu_1018',
  formatDetection: {
    email: false,
    telephone: false,
    address: false,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://llml.ai',
    title: 'llml - Next-Gen AI powered Web Browser',
    description:
      'Online AI-powered Web Browser can turn any website into a knowledge base with LLM Agents and blazing fast URL reading and links scraping',
    siteName: 'llml',
    images: [
      {
        url: 'https://llml.ai/og.png',
        width: 1200,
        height: 630,
        alt: 'llml - Next-Gen AI-powered Web Browser',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'llml - Next-Gen AI powered Web Browser',
    creator: '@felixlyu_1018',
    description:
      'Online AI-powered Web Browser can turn any website into a knowledge base with LLM Agents and blazing fast URL reading and links scraping',
    images: ['https://llml.ai/og.png'],
  },
  alternates: {
    canonical: 'https://llml.ai',
    languages: {
      'en-US': 'https://llml.ai',
    },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'hsl(0 0% 99%)' },
    { media: '(prefers-color-scheme: dark)', color: 'hsl(0 0% 7%)' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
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
