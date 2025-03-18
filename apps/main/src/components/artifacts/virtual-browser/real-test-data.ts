import type { BrowsePostResponse } from '@/types/browse/types';
import type { MapPostResponse } from '@/types/map/types';

/* THESE ARE REAL CASE SCENARIOS RESULT FROM BROWSE AND MAP API. DON'T MAKE ANY CHANGE. */

export const realBrowseResponses: BrowsePostResponse = {
  requestDuration: '4.71s',
  successful: [
    {
      success: true,
      url: 'https://hono.dev',
      completedTimestamp: '2025-03-17T09:16:17.671Z',
      browserSessionId: '6ec57c6c-ca6d-4bb9-8bf4-a6324fb649a3',
      data: {
        markdown:
          '## HonoWeb application framework\n\nFast, lightweight, built on Web Standards. Support for any JavaScript runtime.\n\n![Hono](https://hono.dev/images/code.webp)\n\n🚀\n\n## Ultrafast & Lightweight\n\nThe router RegExpRouter is really fast. The hono/tiny preset is under 14kB. Using only Web Standard APIs.\n\n🌍\n\n## Multi-runtime\n\nWorks on Cloudflare, Fastly, Deno, Bun, AWS, or Node.js. The same code runs on all platforms.\n\n🔋\n\n## Batteries Included\n\nHono has built-in middleware, custom middleware, third-party middleware, and helpers. Batteries included.\n\n😃\n\n## Delightful DX\n\nSuper clean APIs. First-class TypeScript support. Now, we\'ve got "Types".',
        metadata: {
          language: 'en-US',
          title: 'Hono - Web framework built on Web Standards',
          description:
            'Hono is a small, simple, and ultrafast web framework built on Web Standards. It works on Cloudflare Workers, Fastly Compute, Deno, Bun, Vercel, Netlify, AWS Lambda, Lambda@Edge, and Node.js. Fast, but not only fast.',
          ogImage: 'https://hono.dev/images/hono-title.png',
          ogType: 'website',
          twitterImage: 'https://hono.dev/images/hono-title.png',
          twitterCard: 'summary_large_image',
          favicon: 'https://hono.dev/favicon.ico',
          ogDescription:
            'Hono is a small, simple, and ultrafast web framework built on Web Standards. It works on Cloudflare Workers, Fastly Compute, Deno, Bun, Vercel, Netlify, AWS Lambda, Lambda@Edge, and Node.js. Fast, but not only fast.',
        },
      },
    },
    {
      success: true,
      url: 'https://nextjs.org',
      completedTimestamp: '2025-03-17T09:16:18.302Z',
      browserSessionId: 'a32d8df6-300e-47a4-8e26-ad77c4b26297',
      data: {
        markdown:
          '## Get started in seconds\n\nDeploy Next.js to Vercel\n\nVercel is a frontend cloud from the creators of Next.js, making it easy to get started with Next.js quickly.\n\nJumpstart your Next.js development with pre-built solutions from Vercel and our community.\n\n[Deploy a Template on Vercel](https://vercel.com/templates/next.js?utm_source=next-site&utm_medium=deploy-template-on-vercel-cta&utm_campaign=homepage-new)\n\n![A Next.js starter from create-next-app.](https://nextjs.org/_next/image?url=https%3A%2F%2Fassets.vercel.com%2Fimage%2Fupload%2Fv1733160054%2Fnext-template.png&w=3840&q=75)\n\nNext.js Boilerplate\n\nA Next.js starter from create-next-app.\n\n![An image gallery built on Next.js and Cloudinary.](https://nextjs.org/_next/image?url=https%3A%2F%2Fassets.vercel.com%2Fimage%2Fupload%2Fv1677122387%2Fnextjs%2Fshowcase%2Ftemplate-next-gallery.jpg&w=3840&q=75)\n\nImage Gallery Starter\n\nAn image gallery built on Next.js and Cloudinary.\n\n![An all-in-one starter kit for high-performance ecommerce sites.](https://nextjs.org/_next/image?url=https%3A%2F%2Fassets.vercel.com%2Fimage%2Fupload%2Fv1733160175%2Fcommerce.png&w=3840&q=75)\n\nNext.js Commerce\n\nAn all-in-one starter kit for high-performance ecommerce sites.\n\n## The framework of choice when it matters\n\nFor **performance**, **efficiency** and **developer experience**. Next.js is trusted by some of the biggest names on the web.\n\n[View the Next.js Showcase](https://nextjs.org/showcase)',
        metadata: {
          language: 'en',
          title: 'Next.js by Vercel - The React Framework',
          description:
            'Next.js by Vercel is the full-stack React framework for the web.',
          ogTitle: 'Next.js by Vercel - The React Framework',
          ogDescription:
            'Next.js by Vercel is the full-stack React framework for the web.',
          ogImage:
            'https://assets.vercel.com/image/upload/front/nextjs/twitter-card.png',
          twitterCard: 'summary_large_image',
          twitterSite: '@vercel',
          twitterTitle: 'Next.js by Vercel - The React Framework',
          twitterDescription:
            "Production grade React applications that scale. The world's leading companies use Next.js by Vercel to build static and dynamic websites and web applications.",
          twitterImage:
            'https://assets.vercel.com/image/upload/front/nextjs/twitter-card.png',
          favicon: 'https://nextjs.org/favicon.ico',
        },
      },
    },
    {
      success: true,
      url: 'https://example.com',
      completedTimestamp: '2025-03-17T09:16:17.473Z',
      browserSessionId: '622b5d9e-7118-47c6-bdbe-8e5080acd445',
      data: {
        markdown:
          'Example Domain   \n\n# Example Domain\n\nThis domain is for use in illustrative examples in documents. You may use this domain in literature without prior coordination or asking for permission.\n\n[More information...](https://www.iana.org/domains/example)',
        metadata: {
          title: 'Example Domain',
        },
      },
    },
  ],
  failed: [],
};

export const realMapResponses: MapPostResponse = {
  requestDuration: '218.00ms',
  status: 'success',
  data: {
    url: 'https://hono.dev',
    metadata: {
      language: 'en-US',
      title: 'Hono - Web framework built on Web Standards',
      description:
        'Hono is a small, simple, and ultrafast web framework built on Web Standards. It works on Cloudflare Workers, Fastly Compute, Deno, Bun, Vercel, Netlify, AWS Lambda, Lambda@Edge, and Node.js. Fast, but not only fast.',
      ogImage: 'https://hono.dev/images/hono-title.png',
      ogType: 'website',
      twitterImage: 'https://hono.dev/images/hono-title.png',
      twitterCard: 'summary_large_image',
      favicon: 'https://hono.dev/favicon.ico',
      ogDescription:
        'Hono is a small, simple, and ultrafast web framework built on Web Standards. It works on Cloudflare Workers, Fastly Compute, Deno, Bun, Vercel, Netlify, AWS Lambda, Lambda@Edge, and Node.js. Fast, but not only fast.',
    },
    internal: [
      'https://hono.dev/docs',
      'https://hono.dev/examples',
      'https://hono.dev/llms-full.txt',
      'https://hono.dev/llms-small.txt',
      'https://hono.dev/llms.txt',
    ],
    children: [
      {
        url: 'https://hono.dev/docs',
        internal: [
          'https://hono.dev/docs/api/context',
          'https://hono.dev/docs/api/exception',
          'https://hono.dev/docs/api/hono',
          'https://hono.dev/docs/api/presets',
          'https://hono.dev/docs/api/request',
          'https://hono.dev/docs/api/routing',
          'https://hono.dev/docs/concepts/benchmarks',
          'https://hono.dev/docs/concepts/developer-experience',
          'https://hono.dev/docs/concepts/middleware',
          'https://hono.dev/docs/concepts/motivation',
          'https://hono.dev/docs/concepts/routers',
          'https://hono.dev/docs/concepts/stacks',
          'https://hono.dev/docs/concepts/web-standard',
          'https://hono.dev/docs/getting-started/ali-function-compute',
          'https://hono.dev/docs/getting-started/aws-lambda',
          'https://hono.dev/docs/getting-started/azure-functions',
          'https://hono.dev/docs/getting-started/basic',
          'https://hono.dev/docs/getting-started/bun',
          'https://hono.dev/docs/getting-started/cloudflare-pages',
          'https://hono.dev/docs/getting-started/cloudflare-workers',
          'https://hono.dev/docs/getting-started/deno',
          'https://hono.dev/docs/getting-started/fastly',
          'https://hono.dev/docs/getting-started/lambda-edge',
          'https://hono.dev/docs/getting-started/netlify',
          'https://hono.dev/docs/getting-started/nodejs',
          'https://hono.dev/docs/getting-started/service-worker',
          'https://hono.dev/docs/getting-started/supabase-functions',
          'https://hono.dev/docs/getting-started/vercel',
          'https://hono.dev/docs/guides/best-practices',
          'https://hono.dev/docs/guides/faq',
          'https://hono.dev/docs/guides/helpers',
          'https://hono.dev/docs/guides/jsx',
          'https://hono.dev/docs/guides/jsx-dom',
          'https://hono.dev/docs/guides/middleware',
          'https://hono.dev/docs/guides/others',
          'https://hono.dev/docs/guides/rpc',
          'https://hono.dev/docs/guides/testing',
          'https://hono.dev/docs/guides/validation',
          'https://hono.dev/docs/helpers/accepts',
          'https://hono.dev/docs/helpers/adapter',
          'https://hono.dev/docs/helpers/conninfo',
          'https://hono.dev/docs/helpers/cookie',
          'https://hono.dev/docs/helpers/css',
          'https://hono.dev/docs/helpers/dev',
          'https://hono.dev/docs/helpers/factory',
          'https://hono.dev/docs/helpers/html',
          'https://hono.dev/docs/helpers/jwt',
          'https://hono.dev/docs/helpers/proxy',
          'https://hono.dev/docs/helpers/ssg',
          'https://hono.dev/docs/helpers/streaming',
          'https://hono.dev/docs/helpers/testing',
          'https://hono.dev/docs/helpers/websocket',
          'https://hono.dev/docs/middleware/builtin/basic-auth',
          'https://hono.dev/docs/middleware/builtin/bearer-auth',
          'https://hono.dev/docs/middleware/builtin/body-limit',
          'https://hono.dev/docs/middleware/builtin/cache',
          'https://hono.dev/docs/middleware/builtin/combine',
          'https://hono.dev/docs/middleware/builtin/compress',
          'https://hono.dev/docs/middleware/builtin/context-storage',
          'https://hono.dev/docs/middleware/builtin/cors',
          'https://hono.dev/docs/middleware/builtin/csrf',
          'https://hono.dev/docs/middleware/builtin/etag',
          'https://hono.dev/docs/middleware/builtin/ip-restriction',
          'https://hono.dev/docs/middleware/builtin/jsx-renderer',
          'https://hono.dev/docs/middleware/builtin/jwk',
          'https://hono.dev/docs/middleware/builtin/jwt',
          'https://hono.dev/docs/middleware/builtin/language',
          'https://hono.dev/docs/middleware/builtin/logger',
          'https://hono.dev/docs/middleware/builtin/method-override',
          'https://hono.dev/docs/middleware/builtin/pretty-json',
          'https://hono.dev/docs/middleware/builtin/request-id',
          'https://hono.dev/docs/middleware/builtin/secure-headers',
          'https://hono.dev/docs/middleware/builtin/timeout',
          'https://hono.dev/docs/middleware/builtin/timing',
          'https://hono.dev/docs/middleware/builtin/trailing-slash',
          'https://hono.dev/docs/middleware/third-party',
        ],
        metadata: {
          language: 'en-US',
          title: 'Hono - Web framework built on Web Standards',
          description:
            'Web framework built on Web Standards for Cloudflare Workers, Fastly Compute, Deno, Bun, Vercel, Node.js, and others. Fast, but not only fast.',
          ogImage: 'https://hono.dev/images/hono-title.png',
          ogType: 'website',
          twitterImage: 'https://hono.dev/images/hono-title.png',
          twitterCard: 'summary_large_image',
          favicon: 'https://hono.dev/favicon.ico',
        },
      },
      {
        url: 'https://hono.dev/examples',
        internal: [
          'https://hono.dev/examples/cbor',
          'https://hono.dev/examples/cloudflare-durable-objects',
          'https://hono.dev/examples/cloudflare-queue',
          'https://hono.dev/examples/cloudflare-vitest',
          'https://hono.dev/examples/file-upload',
          'https://hono.dev/examples/grouping-routes-rpc',
          'https://hono.dev/examples/hono-openapi',
          'https://hono.dev/examples/htmx',
          'https://hono.dev/examples/prisma',
          'https://hono.dev/examples/proxy',
          'https://hono.dev/examples/pylon',
          'https://hono.dev/examples/stripe-webhook',
          'https://hono.dev/examples/swagger-ui',
          'https://hono.dev/examples/validator-error-handling',
          'https://hono.dev/examples/web-api',
          'https://hono.dev/examples/with-remix',
          'https://hono.dev/examples/zod-openapi',
        ],
        metadata: {
          language: 'en-US',
          title: 'Examples - Hono',
          description:
            'Web framework built on Web Standards for Cloudflare Workers, Fastly Compute, Deno, Bun, Vercel, Node.js, and others. Fast, but not only fast.',
          ogImage: 'https://hono.dev/images/hono-title.png',
          ogType: 'website',
          twitterImage: 'https://hono.dev/images/hono-title.png',
          twitterCard: 'summary_large_image',
          favicon: 'https://hono.dev/favicon.ico',
        },
      },
    ],
    skippedUrls: {
      media: {
        images: [
          {
            url: 'https://hono.dev/images/code.webp',
            reason:
              'Media URL (image) not allowed or skipped because includeMedia option is not enabled from linksOptions',
          },
          {
            url: 'https://hono.dev/images/logo.svg',
            reason:
              'Media URL (image) not allowed or skipped because includeMedia option is not enabled from linksOptions',
          },
          {
            url: 'https://hono.dev/images/sc.gif',
            reason:
              'Media URL (image) not allowed or skipped because includeMedia option is not enabled from linksOptions',
          },
          {
            url: 'https://hono.dev/images/ss.png',
            reason:
              'Media URL (image) not allowed or skipped because includeMedia option is not enabled from linksOptions',
          },
        ],
      },
    },
  },
};
