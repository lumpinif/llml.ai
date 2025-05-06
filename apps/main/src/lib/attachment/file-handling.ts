import { ALLOWED_FILE_TYPES } from '@/config';
import { fileSchema } from '@/schemas/uploads';
import { supabaseBrowserClient } from '@llml/supabase/client';
import { toast } from '@llml/ui/components/toast';
import type { Attachment } from 'ai';
import axios from 'axios';
import * as fileType from 'file-type';

const NEXT_PUBLIC_R2_CUSTOM_DOMAIN = process.env.NEXT_PUBLIC_R2_CUSTOM_DOMAIN;
const NEXT_PUBLIC_R2_BUCKET_NAME = process.env.NEXT_PUBLIC_R2_BUCKET_NAME;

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
): Promise<string> {
  try {
    const res = await fetch('/api/upload/presign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filePath, contentType }),
    });

    if (!res.ok) {
      const errorData = await res
        .json()
        .catch(() => ({ error: 'Unknown error' }));
      throw new Error(
        `Failed to get presigned URL: ${errorData.error || res.statusText}`,
      );
    }

    const data = await res.json();
    return data.url as string;
  } catch (error) {
    console.error('Error getting presigned URL:', error);
    throw error;
  }
}

export async function uploadFile({
  file,
  userId,
  onProgress,
}: {
  file: File;
  userId: string;
  onProgress?: (progress: number) => void;
}): Promise<string> {
  if (!NEXT_PUBLIC_R2_CUSTOM_DOMAIN || !NEXT_PUBLIC_R2_BUCKET_NAME) {
    throw new Error(
      'NEXT_PUBLIC_R2_CUSTOM_DOMAIN or NEXT_PUBLIC_R2_BUCKET_NAME is not set in environment variables',
    );
  }

  const fileExt = file.name.split('.').pop();
  const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
  const filePath = `${NEXT_PUBLIC_R2_BUCKET_NAME}/${userId}/${fileName}`;

  // 1. Get presigned URL
  const presignedUrl = await getPresignedUrl(filePath, file.type);

  // 2. Upload file to R2 with progress tracking
  try {
    await axios.put(presignedUrl, file, {
      headers: { 'Content-Type': file.type },
      onUploadProgress: (progressEvent) => {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / (progressEvent.total || 1),
        );
        if (onProgress) onProgress(percentCompleted);
      },
    });

    const publicUrl = `https://${NEXT_PUBLIC_R2_CUSTOM_DOMAIN}/${filePath}`;

    // 3. Return the public URL using the custom domain
    return publicUrl;
  } catch (error) {
    console.error('Error uploading file:', error);
    throw new Error(
      `Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
    );
  }
}

export function createAttachment(file: File, url: string): Attachment {
  return {
    name: file.name,
    contentType: file.type,
    url: url,
  };
}

export async function processFiles({
  files,
  chatId,
  userId,
  onProgress,
}: {
  files: File[];
  chatId: string;
  userId: string;
  onProgress?: (file: File, progress: number) => void;
}): Promise<Attachment[]> {
  const supabase = supabaseBrowserClient();
  const attachments: Attachment[] = [];

  for (const file of files) {
    const validation = await validateFile(file);
    if (!validation.isValid) {
      console.warn(`File ${file.name} validation failed:`, validation.error);
      toast({
        title: 'File validation failed',
        description: validation.error,
        status: 'error',
      });
      continue;
    }

    try {
      const url = await uploadFile({
        file,
        userId,
        onProgress: (progress) => onProgress?.(file, progress),
      });

      const { error } = await supabase.from('chat_attachments').insert({
        file_url: url,
        chat_id: chatId,
        user_id: userId,
        file_name: file.name,
        file_type: file.type,
        file_size: file.size,
        bucket_name: NEXT_PUBLIC_R2_BUCKET_NAME,
      });

      if (error) {
        console.log('❌ ~ Database insertion failed:', error.message);
        throw new Error(`❌ Database insertion failed: ${error.message}`);
      }

      const attachment = createAttachment(file, url);
      attachments.push(attachment);
    } catch (error) {
      console.error(`Error processing file ${file.name}:`, error);
    }
  }

  return attachments;
}
