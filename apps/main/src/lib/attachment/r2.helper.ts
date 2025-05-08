'server-only';

import { HeadObjectCommand } from '@aws-sdk/client-s3';
import { s3Client } from './s3.client';

export async function objectExistsInR2({
  bucket,
  key,
  endpoint,
}: {
  bucket: string;
  key: string;
  endpoint: string;
}): Promise<{
  exists: boolean;
  size?: number;
  type?: string;
}> {
  const client = s3Client({
    region: 'auto',
    endpoint,
    forcePathStyle: true,
  });
  try {
    const result = await client.send(
      new HeadObjectCommand({ Bucket: bucket, Key: key }),
    );
    return {
      exists: true,
      type: result.ContentType,
      size: result.ContentLength,
    };
  } catch (err) {
    if (
      typeof err === 'object' &&
      err !== null &&
      ('$metadata' in err || 'name' in err)
    ) {
      const metadata = err as {
        $metadata?: { httpStatusCode?: number };
        name?: string;
      };
      if (
        metadata.$metadata?.httpStatusCode === 404 ||
        metadata.name === 'NotFound'
      ) {
        return { exists: false };
      }
    }
    throw err;
  }
}
