import {
  createAttachment,
  uploadFile,
  validateFile,
} from '@/lib/attachment/file-handling';
import { isUsageLimitError } from '@/lib/errors';
import { checkFileUploadLimit } from '@/lib/limiters/usage.limiter';
import { supabaseBrowserClient } from '@llml/supabase/client';
import type { Profiles } from '@llml/supabase/types';
import type { UploadableAttachment } from '@llml/ui/components/chat/chat-input';
import { toast } from '@llml/ui/components/toast';
import { useCallback, useState } from 'react';

const NEXT_PUBLIC_R2_BUCKET_NAME = process.env.NEXT_PUBLIC_R2_BUCKET_NAME;

export function getFileKey(file: File): string {
  return `${file.name}-${file.size}-${file.lastModified}`;
}

interface UseFileUploadProps {
  chatId: string;
  userProfile?: Profiles | null;
}

function useFileUpload({ chatId, userProfile }: UseFileUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [attachments, setAttachments] = useState<UploadableAttachment[]>([]);

  const handleAttachmentsUpload = useCallback(
    async (files: File[]) => {
      if (!files.length) return null;

      // Double guard: deduplicate files by key
      const uniqueFiles = Array.from(
        new Map(files.map((f) => [getFileKey(f), f])).values(),
      );

      if (!userProfile?.id) {
        toast({ title: 'User profile not found', status: 'error' });
        return null;
      }

      try {
        const supabase = supabaseBrowserClient();

        for (const file of uniqueFiles) {
          const validation = await validateFile(file);
          if (!validation.isValid) {
            console.warn(
              `File ${file.name} validation failed:`,
              validation.error,
            );
            toast({
              title: 'File validation failed',
              description: validation.error,
              status: 'error',
            });
            setAttachments?.((attachments) => {
              return attachments.map((atta) => {
                if (atta.file.name === file.name) {
                  return {
                    ...atta,
                    progress: 0,
                    status: 'error',
                    attachmentAISDK: undefined,
                    errorMessage: validation.error,
                  };
                }
                return atta;
              });
            });
            // Skip this file, move to the next one
            continue;
          }

          try {
            await checkFileUploadLimit({
              user_id: userProfile?.id,
              plan: userProfile?.plan ?? 'free',
            });

            setIsUploading(true);
            setAttachments((attachments) => {
              return attachments.map((attachment) => {
                if (attachment.file.name === file.name) {
                  return {
                    ...attachment,
                    status: 'uploading',
                  };
                }
                return attachment;
              });
            });

            const { exists, publicUrl } = await uploadFile({
              file,
              userId: userProfile.id,
              onProgress: (file, progress) => {
                setAttachments((attachments) => {
                  return attachments.map((attachment) => {
                    if (attachment.file.name === file.name) {
                      return {
                        ...attachment,
                        progress,
                        status: progress === 100 ? 'done' : 'uploading',
                      };
                    }
                    return attachment;
                  });
                });
              },
            });

            // save file into db for records tracking purpose
            //? todo: consider migrating to how we handle other usage in profiles table like other usage limiters
            if (!exists) {
              const { error } = await supabase.from('chat_attachments').insert({
                file_url: publicUrl,
                user_id: userProfile.id,
                file_name: file.name,
                file_type: file.type,
                file_size: file.size,
                bucket_name: NEXT_PUBLIC_R2_BUCKET_NAME,
              });

              if (error) {
                console.log('❌ ~ Database insertion failed:', error.message);
                throw new Error(`Database insertion failed`);
              }
            }

            const attachment = createAttachment(file, publicUrl);
            setAttachments?.((attachments) => {
              return attachments.map((atta) => {
                if (atta.file.name === file.name) {
                  return {
                    ...atta,
                    progress: 100,
                    status: 'done',
                    attachmentAISDK: attachment,
                  };
                }
                return atta;
              });
            });
          } catch (error) {
            let errorMSG: string;

            /* usage limit error, break the loop */
            if (error instanceof Error) {
              const isUploadLimitError = isUsageLimitError(error);
              if (isUploadLimitError) {
                errorMSG = error.message;
                setIsUploading(false);
                toast({ title: error.message, status: 'error' });

                setAttachments?.((attachments) => {
                  return attachments.map((atta) => {
                    if (atta.file.name === file.name) {
                      return {
                        ...atta,
                        progress: 0,
                        status: 'error',
                        errorMessage: errorMSG,
                        attachmentAISDK: undefined,
                      };
                    }
                    return atta;
                  });
                });

                return null;
              }
            }

            console.error(
              `❌ Error processing the file - ${file.name}:`,
              error,
            );

            /* other errors */
            errorMSG = 'File upload failed';

            toast({
              title: `${errorMSG} - ${file.name}`,
              status: 'error',
            });

            setAttachments?.((attachments) => {
              return attachments.map((atta) => {
                if (atta.file.name === file.name) {
                  return {
                    ...atta,
                    progress: 0,
                    status: 'error',
                    errorMessage: errorMSG,
                    attachmentAISDK: undefined,
                  };
                }
                return atta;
              });
            });
          }
        }

        // reset uploading state
        setIsUploading(false);
      } catch (err) {
        setIsUploading(false);
        toast({ title: 'Attachments upload failed!', status: 'error' });
        return null;
      }
    },
    [userProfile, setAttachments, setIsUploading],
  );

  const onFileUpload = useCallback(
    async (newFiles: File[]) => {
      if (!userProfile?.id) {
        toast({ title: 'User profile not found', status: 'error' });
        return;
      }

      setIsUploading(true);

      const filesToUpload = newFiles.filter(
        (file) =>
          !attachments.some(
            (existing) => getFileKey(existing.file) === getFileKey(file),
          ),
      );

      if (filesToUpload.length === 0) {
        setIsUploading(false);
        return;
      }

      setAttachments((prev) => {
        // Combine and deduplicate
        const allFiles = [...prev.map((f) => f.file), ...newFiles];
        const fileMap = new Map<string, File>();
        for (const file of allFiles) {
          fileMap.set(getFileKey(file), file);
        }
        const dedupedFiles = Array.from(fileMap.values());

        return dedupedFiles.map((file) => {
          const existing = prev.find(
            (a) => getFileKey(a.file) === getFileKey(file),
          );
          return existing
            ? existing
            : {
                file,
                progress: 0,
                status: 'pending',
              };
        });
      });

      // upload files right away
      await handleAttachmentsUpload(filesToUpload);
    },
    [userProfile, handleAttachmentsUpload, attachments],
  );

  const onFileRemove = useCallback((file: File) => {
    setAttachments((prev) =>
      prev.filter(
        (attachment) => getFileKey(attachment.file) !== getFileKey(file),
      ),
    );
  }, []);

  return {
    isUploading,
    attachments,
    onFileUpload,
    onFileRemove,
    setIsUploading,
    setAttachments,
    handleAttachmentsUpload,
  };
}

export default useFileUpload;
