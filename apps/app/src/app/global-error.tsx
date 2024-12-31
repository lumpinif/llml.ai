'use client';

import NextError from 'next/error';

export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
}) {
  return (
    // TODO: CHECK IF WE CAN ADD VIEW TRANSITIONS
    <html lang="en">
      <body>
        <NextError statusCode={0} />
      </body>
    </html>
  );
}
