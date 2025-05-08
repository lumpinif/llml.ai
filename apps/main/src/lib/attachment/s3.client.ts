'server-only';

import { S3Client } from '@aws-sdk/client-s3';

const accessKeyId = process.env.R2_ACCESS_KEY_ID as string;
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY as string;

export function s3Client({
  region = 'auto',
  endpoint,
  forcePathStyle = undefined,
}: { region?: string; endpoint: string; forcePathStyle?: boolean }) {
  const s3 = new S3Client({
    region,
    endpoint,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
    forcePathStyle,
  });

  return s3;
}
