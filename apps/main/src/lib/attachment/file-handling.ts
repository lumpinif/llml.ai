import { ALLOWED_FILE_TYPES } from '@/config';
import { fileSchema } from '@/schemas/uploads';
import type { Attachment } from 'ai';
import axios from 'axios';
import * as fileType from 'file-type';

const NEXT_PUBLIC_R2_BUCKET_NAME = process.env.NEXT_PUBLIC_R2_BUCKET_NAME;
const NEXT_PUBLIC_R2_CUSTOM_DOMAIN = process.env.NEXT_PUBLIC_R2_CUSTOM_DOMAIN;

export async function validateFile(
  file: File,
): Promise<{ isValid: boolean; error?: string }> {
  try {
    // Basic validation with Zod
    const basicValidation = fileSchema.safeParse({
      size: file.size,
      type: file.type,
    });

    if (!basicValidation.success) {
      return {
        isValid: false,
        error: basicValidation.error.errors[0]?.message || 'Invalid file',
      };
    }

    // Deep validation for file type (can't be faked)
    const buffer = await file.arrayBuffer();
    const detectedType = await fileType.fileTypeFromBuffer(
      Buffer.from(buffer.slice(0, 4100)),
    );

    if (!detectedType || !ALLOWED_FILE_TYPES.includes(detectedType.mime)) {
      return {
        isValid: false,
        error: "File type doesn't match its content",
      };
    }

    return { isValid: true };
  } catch (error) {
    return {
      isValid: false,
      error:
        error instanceof Error ? error.message : 'Unknown validation error',
    };
  }
}

async function getPresignedUrl(
  filePath: string,
  contentType: string,
  fileSize: number,
): Promise<{ exists: boolean; presignedUrl: string }> {
  try {
    const res = await fetch('/api/upload/presign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filePath, contentType, fileSize }),
    });

    const data = await res.json();

    if (!res.ok || data.error) {
      throw new Error(
        `Failed to get presigned URL: ${data.error || res.statusText}`,
      );
    }

    if (data.exists && data.publicUrl) {
      return { exists: true, presignedUrl: data.publicUrl };
    }
    if (!data.exists && data.presignedUrl) {
      return { exists: false, presignedUrl: data.presignedUrl };
    }

    throw new Error('Unexpected response from presign API');
  } catch (error) {
    console.error('Error getting presigned URL:', error);
    throw error;
  }
}

export function createAttachment(file: File, url: string): Attachment {
  return {
    name: file.name,
    contentType: file.type,
    url: url,
  };
}

export async function uploadFile({
  file,
  userId,
  onProgress,
}: {
  file: File;
  userId: string;
  onProgress?: (file: File, progress: number) => void;
}): Promise<{ exists: boolean; publicUrl: string }> {
  if (!NEXT_PUBLIC_R2_CUSTOM_DOMAIN || !NEXT_PUBLIC_R2_BUCKET_NAME) {
    throw new Error(
      'NEXT_PUBLIC_R2_CUSTOM_DOMAIN or NEXT_PUBLIC_R2_BUCKET_NAME is not set in environment variables',
    );
  }

  const filePath = `${userId}/${file.name}`;

  // 1. Get presigned URL
  const { exists, presignedUrl } = await getPresignedUrl(
    filePath,
    file.type,
    file.size,
  );

  if (exists) {
    if (onProgress) onProgress(file, 100);

    // File already exists in R2, skip upload and return the public URL
    return { exists: true, publicUrl: presignedUrl };
  }

  // 2. Upload file to R2 with progress tracking
  try {
    await axios.put(presignedUrl, file, {
      headers: { 'Content-Type': file.type },
      onUploadProgress: (progressEvent) => {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / (progressEvent.total || 1),
        );
        if (onProgress) onProgress(file, percentCompleted);
      },
    });

    const publicUrl = `https://${NEXT_PUBLIC_R2_CUSTOM_DOMAIN}/${filePath}`;

    // 3. Return the public URL using the custom domain
    return { exists: false, publicUrl };
  } catch (error) {
    console.error('Error uploading file:', error);
    throw new Error(
      `Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
    );
  }
}
