import { HeadObjectCommand, S3Client } from '@aws-sdk/client-s3';

export async function objectExistsInR2({
  bucket,
  key,
  region,
  endpoint,
  accessKeyId,
  secretAccessKey,
}: {
  bucket: string;
  key: string;
  region: string;
  endpoint: string;
  accessKeyId: string;
  secretAccessKey: string;
}): Promise<{
  exists: boolean;
  size?: number;
  type?: string;
}> {
  const client = new S3Client({
    region,
    endpoint,
    credentials: { accessKeyId, secretAccessKey },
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
