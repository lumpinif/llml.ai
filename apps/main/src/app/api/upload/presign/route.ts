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

    const { filePath, contentType } = result.data;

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
      const url = await getSignedUrl(s3, command, { expiresIn: 300 }); // 5 minutes
      return NextResponse.json({ url }, { status: 200 });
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
      { error: 'Invalid request body' },
      { status: 400 },
    );
  }
}
