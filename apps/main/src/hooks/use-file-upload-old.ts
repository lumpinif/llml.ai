// import { uploadAttachments } from '@/lib/attachment/file-handling';
// import { isUsageLimitError } from '@/lib/errors';
// import { checkFileUploadLimit } from '@/lib/limiters/usage.limiter';
// import type { Profiles } from '@llml/supabase/types';
// import { toast } from '@llml/ui/components/toast';
// import { useCallback, useState } from 'react';

// interface UseFileUploadProps {
//   chatId: string;
//   userProfile?: Profiles | null;
// }

// interface UploadableFile {
//   file: File;
//   progress: number; // 0 to 100
//   status: 'pending' | 'uploading' | 'done' | 'error';
//   // any other fields: error message, server URL, etc.
// }

// function useFileUpload({ chatId, userProfile }: UseFileUploadProps) {
//   const [files, setFiles] = useState<File[]>([]);

//   const handleFileUploads = useCallback(
//     async (files: File[]) => {
//       if (!files.length) return null;

//       // Double guard: deduplicate files by key
//       const uniqueFiles = Array.from(
//         new Map(files.map((f) => [getFileKey(f), f])).values(),
//       );

//       if (!userProfile?.id) {
//         toast({ title: 'User profile not found', status: 'error' });
//         return null;
//       }

//       try {
//         //todo: reconsider how to handle file upload limit checking
//         await checkFileUploadLimit({
//           user_id: userProfile?.id,
//           plan: userProfile?.plan ?? 'free',
//         });
//       } catch (error) {
//         if (error instanceof Error) {
//           const isUploadLimitError = isUsageLimitError(error);
//           if (isUploadLimitError) {
//             toast({ title: error.message, status: 'error' });
//             return null;
//           }
//         }
//         console.error('❌ ~ handleFileUploads error:', error);
//       }

//       try {
//         const uploadedAttachment = await uploadAttachments({
//           files: uniqueFiles,
//           userId: userProfile.id,
//           onProgress: (file, progress) => {
//             //todo: reconsider how to hanlde progress updates
//             console.log('🚀 ~ progress:', progress);
//           },
//         });
//       } catch (err) {
//         toast({ title: 'Failed to process files', status: 'error' });
//         return null;
//       }
//     },
//     [files, chatId, userProfile],
//   );

//   const onFileUpload = useCallback(
//     async (newFiles: File[]) => {
//       if (!userProfile?.id) {
//         toast({ title: 'User profile not found', status: 'error' });
//         return;
//       }

//       let filesToUpload: File[] = [];

//       setFiles((prevFiles) => {
//         // Combine and deduplicate
//         const allFiles = [...prevFiles, ...newFiles];
//         const fileMap = new Map<string, File>();
//         for (const file of allFiles) {
//           fileMap.set(getFileKey(file), file);
//         }
//         const deduped = Array.from(fileMap.values());

//         // Compute which files are truly new (not in prevFiles)
//         filesToUpload = newFiles.filter(
//           (file) =>
//             !prevFiles.some(
//               (existing) => getFileKey(existing) === getFileKey(file),
//             ),
//         );

//         return deduped;
//       });

//       // Wait for the state update to complete before uploading
//       if (filesToUpload.length === 0) return;

//       try {
//         // upload files right away
//         const uploadedAttachments = await handleFileUploads(filesToUpload);
//         if (uploadedAttachments === null) {
//           return;
//         }
//       } catch (error) {
//         console.error('❌ ~ onFileUpload error:', error);
//         // Optionally, roll back files added in this batch
//         setFiles((prev) =>
//           prev.filter(
//             (f) =>
//               !filesToUpload.some((nf) => getFileKey(nf) === getFileKey(f)),
//           ),
//         );
//       }
//     },
//     [userProfile, handleFileUploads],
//   );

//   const onFileRemove = useCallback((file: File) => {
//     setFiles((prev) => prev.filter((f) => getFileKey(f) !== getFileKey(file)));
//   }, []);

//   return {
//     files,
//     setFiles,
//     onFileUpload,
//     onFileRemove,
//     handleFileUploads,
//   };
// }

// export function getFileKey(file: File): string {
//   return `${file.name}-${file.size}-${file.lastModified}`;
// }

// export default useFileUpload;
