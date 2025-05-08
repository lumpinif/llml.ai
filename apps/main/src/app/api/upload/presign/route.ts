import { objectExistsInR2 } from '@/lib/attachment/r2-helper';
import { uploadRequestSchema } from '@/schemas/uploads';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { getUserCached } from '@llml/supabase/queries';
import { type NextRequest, NextResponse } from 'next/server';

const endpoint = process.env.NEXT_PUBLIC_R2_ENDPOINT as string;
const bucket = process.env.NEXT_PUBLIC_R2_BUCKET_NAME as string;
const accessKeyId = process.env.NEXT_PUBLIC_R2_ACCESS_KEY_ID as string;
const secretAccessKey = process.env.NEXT_PUBLIC_R2_SECRET_ACCESS_KEY as string;

export async function POST(req: NextRequest) {
  // 1. Authenticate user
  const {
    data: { user: authUser },
  } = await getUserCached();

  if (!authUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // 2. Parse and validate body
  try {
    const body = await req.json();
    const result = uploadRequestSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: result.error.format() },
        { status: 400 },
      );
    }

    const { filePath, contentType, fileSize } = result.data;

    // Compose your object key (should match upload logic)
    const key = filePath;

    // Call the helper to check for existence
    const r2Meta = await objectExistsInR2({
      bucket,
      key,
      region: 'auto',
      endpoint,
      accessKeyId,
      secretAccessKey,
    });

    if (
      r2Meta.exists &&
      r2Meta.size === fileSize &&
      r2Meta.type === contentType
    ) {
      const publicUrl = `https://${process.env.NEXT_PUBLIC_R2_CUSTOM_DOMAIN}/${key}`;
      return NextResponse.json(
        {
          exists: true,
          publicUrl,
          size: r2Meta.size,
          type: r2Meta.type,
        },
        { status: 200 },
      );
    }

    // 3. Create S3 client for R2
    const s3 = new S3Client({
      region: 'auto',
      endpoint,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });

    // 4. Create presigned PUT URL
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: filePath,
      ContentType: contentType,
    });

    try {
      const presignedUrl = await getSignedUrl(s3, command, { expiresIn: 300 }); // 5 minutes
      return NextResponse.json(
        { exists: false, presignedUrl },
        { status: 200 },
      );
    } catch (error) {
      console.error('❌ Error generating presigned URL:', error);
      return NextResponse.json(
        { error: 'Failed to generate presigned URL' },
        { status: 500 },
      );
    }
  } catch (error) {
    console.error('❌ Error processing upload request:', error);
    return NextResponse.json(
      {
        error: '[presign route] Internal server error',
        // details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}
