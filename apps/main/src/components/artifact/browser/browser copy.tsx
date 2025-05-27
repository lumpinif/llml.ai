// 'use client';

// import { useArtifactContent } from '@/hooks/use-artifact-content';
// import {
//   useBrowserSelectedNode,
//   useBrowserView,
// } from '@/hooks/use-browser-sidebar';
// import { useLinksTrees } from '@/hooks/use-links-trees';
// import { useReadUrl } from '@/hooks/use-read-url';
// import { artifactDefinitions } from '@/types/artifact/type';

// import { usePreferencesDialog } from '@/components/preferences/preferences-dialog-provider';
// import { isFileUrl } from '@/utils/urls/url-utils';
// import { validateAndTransformUrl } from '@/utils/urls/url-validator-transformer';
// import { withTimeout } from '@/utils/with-timeout';
// import type { PageMetadata } from '@llml-browser/types';
// import type { LinksTreesDB } from '@llml/supabase/types';
// import { ButtonCopy } from '@llml/ui/components/chat/button-copy';
// import { focusChatInputTextArea } from '@llml/ui/components/chat/chat-input';
// import { toast } from '@llml/ui/components/toast';
// import { Button } from '@llml/ui/components/ui/button';
// import { Input } from '@llml/ui/components/ui/input';
// import { Separator } from '@llml/ui/components/ui/separator';
// import {
//   Tooltip,
//   TooltipContent,
//   TooltipTrigger,
// } from '@llml/ui/components/ui/tooltip';
// import { cn } from '@llml/ui/lib/utils';
// import NumberFlow, { continuous } from '@number-flow/react';
// import {
//   AlertTriangle,
//   AppWindowMac,
//   ArrowLeft,
//   ArrowRight,
//   Braces,
//   ExternalLink,
//   Maximize2,
//   MessageSquareQuote,
//   Minimize2,
//   PanelLeftOpen,
//   RefreshCwIcon,
//   Sparkles,
//   TableOfContents,
//   X,
// } from 'lucide-react';
// import { AnimatePresence, motion } from 'motion/react';
// import { usePathname, useRouter } from 'next/navigation';
// import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
// import { useArtifactVisibility } from '../artifact-state.context';
// import {
//   ArtifactsSidebarTrigger,
//   useArtifactsSidebar,
// } from '../artifacts-sidebar';

// const isDev = process.env.NODE_ENV === 'development';

// interface ArtifactBrowserProps {
//   children?: React.ReactNode;
//   user_id?: string;
//   chatIdUrlsMap?: Map<string, string[]>;
//   initialUserLinksTrees?: LinksTreesDB[];
// }

// export function ArtifactBrowser({
//   children,
//   user_id,
//   chatIdUrlsMap,
//   initialUserLinksTrees,
// }: ArtifactBrowserProps) {
//   const router = useRouter();
//   const currentPath = usePathname();
//   // Extract chat ID from path like /chat/[id]
//   const chatIdMatch = currentPath.match(/\/chat\/([^\/]+)/);
//   const currentChatId = chatIdMatch ? chatIdMatch[1] : undefined;

//   const { isOpen, openAccount } = usePreferencesDialog();
//   const { artifact, metadata, setMetadata, setArtifact } = useArtifactContent();

//   const pageMetadata = metadata?.pageMetadata as PageMetadata | undefined;
//   const pageTitle = pageMetadata?.ogTitle || pageMetadata?.title;
//   const address = artifact.targetUrl || artifact.title;
//   const rawHtml = metadata?.rawHtml || artifact.rawHtml;

//   const filteredInitialLinksTrees = useMemo(() => {
//     if (!initialUserLinksTrees?.length || !chatIdUrlsMap || !currentChatId) {
//       return [];
//     }

//     // Get the URLs for the current chat ID
//     const currentUrls = chatIdUrlsMap.get(currentChatId);

//     if (!currentUrls?.length) {
//       return initialUserLinksTrees; // Return all trees if no URLs are mapped to this chat
//     }

//     // Find all LinksTrees that match any of the URLs for the current chat ID
//     return initialUserLinksTrees.filter((tree) =>
//       currentUrls.includes(tree.url),
//     );
//   }, [initialUserLinksTrees, chatIdUrlsMap, currentChatId]);

//   const { data: linksTrees, updateSidebarWithLinksTree } = useLinksTrees({
//     user_id,
//     chat_id: currentChatId,
//     initialData: filteredInitialLinksTrees,
//   });

//   const currentChatUrlsSet = useMemo(() => {
//     if (!chatIdUrlsMap || !currentChatId) return new Set<string>();
//     return new Set(chatIdUrlsMap.get(currentChatId) || []);
//   }, [chatIdUrlsMap, currentChatId]);

//   const getLinksTreesForCurrentChat = useCallback(() => {
//     if (!linksTrees) return [];
//     return linksTrees.filter((tree) => currentChatUrlsSet.has(tree.url));
//   }, [linksTrees, currentChatUrlsSet]);

//   const {
//     isLoading,
//     data: readResponse,
//     error: readError,
//     mutate,
//     isValidating,
//     navigateToUrl,
//   } = useReadUrl({
//     options: {
//       url: artifact.targetUrl || '',
//       metadata: true,
//       markdown: true,
//       cleanedHtml: true,
//       robots: false,
//     },
//     enabled: !!artifact.targetUrl,
//   });

//   const isBusy = isLoading || isValidating;

//   useEffect(() => {
//     if (!isBusy) {
//       setArtifact((currentArtifact) => ({
//         ...currentArtifact,
//         status: 'idle',
//       }));
//     }
//   }, [isBusy, readResponse, readError, setArtifact]);

//   const { state } = useArtifactsSidebar();
//   const { toggleVisibility, toggleFullWindow, isFullWindow, resetWidth } =
//     useArtifactVisibility();

//   // Use useQueryState to manage view in URL
//   const [browserView, setBrowserView] = useBrowserView();

//   const [selectedNode, setSelectedNode] = useBrowserSelectedNode();

//   const [inputUrl, setInputUrl] = useState<string>('');
//   const [isInputFocused, setIsInputFocused] = useState(false);
//   const [isInputHovered, setIsInputHovered] = useState(false);
//   const [hoverableUrl, setHoverableUrl] = useState<React.ReactNode | string>(
//     '',
//   );

//   const [metricsUpdated, setMetricsUpdated] = useState<boolean>(false);
//   const prevDurationRef = useRef<number | undefined>(undefined);

//   const [debugMode, setDebugMode] = useState(false);

//   const artifactDefinition = artifactDefinitions.find(
//     (definition) => definition.kind === artifact.kind,
//   );

//   if (!artifactDefinition) {
//     throw new Error('Artifact definition not found!');
//   }

//   useEffect(() => {
//     if (artifactDefinition.initialize) {
//       artifactDefinition.initialize({
//         targetUrl: artifact.targetUrl,
//         documentId: artifact.contentId,
//         cleanedHtml: artifact.cleanedHtml,
//         setMetadata,
//         setArtifact,
//         browserView: browserView,
//         readResponse,
//         readError,
//         isBusy,
//         setBrowserView,
//         setSelectedNode,
//       });
//     }
//   }, [
//     setMetadata,
//     setArtifact,
//     artifact.targetUrl,
//     artifact.contentId,
//     artifactDefinition,
//     artifact.cleanedHtml,
//     browserView,
//     readResponse,
//     readError,
//     isBusy,
//     setBrowserView,
//     setSelectedNode,
//   ]);

//   useEffect(() => {
//     const duration = metadata?.metrics?.duration;
//     if (typeof duration === 'number' && duration !== prevDurationRef.current) {
//       setMetricsUpdated(true);
//       const timeout = setTimeout(() => setMetricsUpdated(false), 5000);
//       return () => clearTimeout(timeout);
//     }
//     prevDurationRef.current = duration;
//   }, [metadata?.metrics?.duration]);

//   useEffect(() => {
//     // Update input URL when address changes
//     if (address) {
//       setInputUrl(address);
//     }

//     // Reset input URL when artifact target URL is not set
//     if (!artifact.targetUrl) {
//       setInputUrl('');
//     }
//   }, [address, artifact.targetUrl]);

//   // Add this effect to update hoverableUrl
//   // Update the effect that sets hoverableUrl
//   useEffect(() => {
//     if (!artifact.targetUrl) {
//       setHoverableUrl('');
//       return;
//     }

//     try {
//       const url = new URL(artifact.targetUrl);
//       const domain = url.hostname.replace('www.', '');

//       // Return JSX with styled components instead of a string
//       setHoverableUrl(
//         <>
//           <span className="text-primary">{domain}</span>
//           {pageTitle && (
//             <span className="text-muted-foreground"> / {pageTitle}</span>
//           )}
//         </>,
//       );
//     } catch {
//       setHoverableUrl(artifact.targetUrl);
//     }
//   }, [artifact.targetUrl, pageTitle]);

//   const submitUrl = useCallback(async () => {
//     const result = validateAndTransformUrl(inputUrl, true);

//     if (!result.success) {
//       toast({
//         status: 'error',
//         title: result.error || 'Unknown error',
//       });
//       return;
//     }

//     const newUrl = result.data as string;
//     setSelectedNode(newUrl);

//     if (newUrl !== artifact.targetUrl) {
//       setArtifact((currentArtifact) => ({
//         ...currentArtifact,
//         targetUrl: newUrl,
//       }));

//       try {
//         await withTimeout(
//           (async () => {
//             await navigateToUrl({
//               newUrl,
//               user_id: user_id || '',
//               chat_id: currentChatId || '',
//               getLinksTreesForCurrentChat,
//               updateSidebarWithLinksTree,
//             });
//           })(),
//           15000, // (example: 15 seconds)
//         );
//       } catch (err) {
//         toast({
//           status: 'error',
//           title: 'Navigation timed out or failed',
//         });
//         setArtifact((currentArtifact) => ({
//           ...currentArtifact,
//           status: 'idle',
//         }));
//       }
//     }
//   }, [
//     user_id,
//     inputUrl,
//     setArtifact,
//     currentChatId,
//     setSelectedNode,
//     artifact.targetUrl,
//     navigateToUrl,
//     getLinksTreesForCurrentChat,
//     updateSidebarWithLinksTree,
//   ]);

//   const handleUrlKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
//     if (e.key === 'Enter') {
//       e.preventDefault();
//       await submitUrl();
//     }
//   };

//   const handleRefresh = async () => {
//     if (metadata?.isRateLimitError) {
//       toast({
//         status: 'error',
//         title: metadata.toast,
//       });
//       return;
//     }

//     setArtifact((currentArtifact) => ({
//       ...currentArtifact,
//       status: 'streaming',
//     }));

//     mutate();
//   };

//   const handleBack = () => {
//     router.back();
//   };

//   const handleForward = () => {
//     router.forward();
//   };

//   return (
//     <div className="flex size-full bg-background">
//       {children}
//       <div className="relative flex size-full flex-col overflow-hidden">
//         {/* Browser header */}
//         <div className="flex h-12 items-center justify-between gap-x-1 border-b px-2">
//           {/* Browser sidebar toggle */}
//           <div className="flex items-center gap-x-1">
//             {state === 'collapsed' && (
//               <Tooltip>
//                 <TooltipTrigger asChild>
//                   <ArtifactsSidebarTrigger icon={<PanelLeftOpen />} />
//                 </TooltipTrigger>
//                 <TooltipContent side="left">
//                   <span>
//                     Open Browser Sidebar{' '}
//                     <kbd className="rounded bg-muted-foreground/50 px-1 font-mono text-xs leading-tight tracking-tight">
//                       Ctrl + /
//                     </kbd>
//                   </span>
//                 </TooltipContent>
//               </Tooltip>
//             )}

//             {!isFileUrl(artifact.targetUrl || '') && artifact.targetUrl && (
//               <Button
//                 type="button"
//                 size="sm"
//                 variant="ghost"
//                 className={cn(
//                   'h-7 rounded-sm',
//                   browserView === 'preview' && 'bg-accent text-primary',
//                   (!metadata?.isIframeAllowed || metadata?.toast) &&
//                     'text-muted-foreground',
//                 )}
//                 onClick={() => {
//                   setBrowserView('preview');
//                   if (metadata?.toast) {
//                     toast({
//                       status: 'warning',
//                       title: metadata.toast,
//                     });
//                   }
//                 }}
//                 disabled={isLoading || isValidating}
//               >
//                 <AppWindowMac className="size-4" /> Live View
//               </Button>
//             )}

//             {/* Always show Markdown button only if the URL is not a file URL */}
//             {!isFileUrl(artifact.targetUrl || '') && artifact.targetUrl && (
//               <Button
//                 type="button"
//                 size="sm"
//                 variant="ghost"
//                 className={cn(
//                   'h-7 rounded-sm',
//                   browserView === 'markdown' && 'bg-accent text-primary',
//                 )}
//                 onClick={() => setBrowserView('markdown')}
//                 disabled={isLoading || isValidating}
//               >
//                 <TableOfContents className="size-4" /> Markdown
//               </Button>
//             )}

//             {/* {metadata?.pageMetadata && (
//               <Button
//                 type="button"
//                 size="sm"
//                 variant="ghost"
//                 className={cn(
//                   'h-7 rounded-sm',
//                   view === 'metadata' && 'bg-accent text-primary',
//                 )}
//                 onClick={() => setView('metadata')}
//               >
//                 <Braces className="size-4" /> Metadata
//               </Button>
//             )} */}

//             {isFileUrl(artifact.targetUrl || '') &&
//               rawHtml &&
//               artifact.targetUrl && (
//                 <Button
//                   type="button"
//                   size="sm"
//                   variant="ghost"
//                   className={cn(
//                     'h-7 rounded-sm',
//                     browserView === 'raw' && 'bg-accent text-primary',
//                   )}
//                   onClick={() => setBrowserView('raw')}
//                   disabled={isLoading || isValidating}
//                 >
//                   <MessageSquareQuote className="size-4" /> Raw Response
//                 </Button>
//               )}

//             {isDev && artifact.targetUrl && (
//               <Button
//                 type="button"
//                 size="sm"
//                 variant="ghost"
//                 className={cn(
//                   'h-7 rounded-sm',
//                   debugMode && 'bg-accent text-primary',
//                 )}
//                 onClick={() => setDebugMode((prev) => !prev)}
//               >
//                 <Braces className="size-4" /> Debug
//               </Button>
//             )}
//           </div>

//           {!artifact.targetUrl ? (
//             <div className="mx-auto w-fit text-center text-muted-foreground">
//               llml.ai Browser
//             </div>
//           ) : (
//             <div
//               className={
//                 '-translate-x-20 mx-auto hidden w-fit text-nowrap text-center text-muted-foreground md:flex'
//               }
//             >
//               {pageTitle && pageTitle?.length > 60
//                 ? `${pageTitle.substring(0, 60)}...`
//                 : pageTitle}
//             </div>
//           )}

//           {/* Expand to full window button */}
//           <div className="flex items-center gap-1">
//             <Tooltip>
//               <TooltipTrigger asChild>
//                 <Button
//                   variant="ghost"
//                   size="icon"
//                   onClick={toggleFullWindow}
//                   className="group size-8 text-muted-foreground hover:text-yellow-500"
//                 >
//                   {isFullWindow ? (
//                     <Minimize2 className="size-4" />
//                   ) : (
//                     <Maximize2 className="size-4" />
//                   )}
//                 </Button>
//               </TooltipTrigger>
//               <TooltipContent align="end">
//                 <span>{isFullWindow ? 'Restore' : 'Full Window'}</span>
//               </TooltipContent>
//             </Tooltip>
//             {/* Close button */}
//             <Tooltip>
//               <TooltipTrigger asChild>
//                 <Button
//                   variant="ghost"
//                   size="icon"
//                   onClick={toggleVisibility}
//                   className="group size-8 text-muted-foreground hover:text-destructive hover:dark:text-red-500"
//                 >
//                   <X className="size-4" />
//                 </Button>
//               </TooltipTrigger>
//               <TooltipContent align="end">
//                 <span>
//                   Close Browser{' '}
//                   <kbd className="rounded bg-muted-foreground/50 px-1 font-mono text-xs leading-tight tracking-tight">
//                     Ctrl + B
//                   </kbd>
//                 </span>
//               </TooltipContent>
//             </Tooltip>
//           </div>
//         </div>

//         {/* Address bar */}
//         <div className="flex h-12 items-center justify-between gap-x-2 border-b bg-background px-2">
//           {/* Warning button */}
//           {artifact.targetUrl && (
//             <Tooltip>
//               <TooltipTrigger asChild>
//                 <Button
//                   variant="ghost"
//                   size="icon"
//                   className="group size-8 shrink-0 rounded-full hover:text-amber-500"
//                 >
//                   <AlertTriangle className="size-4" />
//                 </Button>
//               </TooltipTrigger>
//               <TooltipContent side="bottom" align="start" className="max-w-80">
//                 <p className="text-sm">
//                   For security reasons, we cannot track navigation within the
//                   iframe. Please use our browser navigation sidebar to access
//                   and view markdown content.
//                 </p>
//                 <p className="mt-2 text-sm">
//                   Note: Some websites may block iframe embedding due to security
//                   headers. In these cases, we'll display a cleaned version of
//                   the content instead.
//                 </p>
//               </TooltipContent>
//             </Tooltip>
//           )}

//           {artifact.targetUrl && (
//             <Separator orientation="vertical" className="h-1/2" />
//           )}

//           {/* Back button */}
//           <Button
//             variant="ghost"
//             size="icon"
//             className="group size-8 shrink-0 rounded-full text-muted-foreground transition-all duration-200 ease-out hover:text-primary"
//             onClick={handleBack}
//             disabled={!selectedNode}
//           >
//             <ArrowLeft className="size-4" />
//           </Button>

//           {/* Forward button */}
//           <Button
//             variant="ghost"
//             size="icon"
//             className="group size-8 shrink-0 rounded-full text-muted-foreground transition-all duration-200 ease-out hover:text-primary"
//             onClick={handleForward}
//             disabled={!selectedNode}
//           >
//             <ArrowRight className="size-4" />
//           </Button>

//           {/* Refetch button */}
//           {artifact.targetUrl && (
//             <Button
//               variant="ghost"
//               size="icon"
//               className="group size-8 shrink-0 rounded-full text-muted-foreground transition-all duration-200 ease-out hover:text-primary"
//               onClick={handleRefresh}
//             >
//               <RefreshCwIcon className="size-4 transition-all ease-out group-active:rotate-45" />
//             </Button>
//           )}

//           {/* URL input */}
//           <div className="group relative w-full">
//             <div className="relative h-8">
//               {/* Base input that's always present */}
//               <Input
//                 value={inputUrl}
//                 placeholder="Type URL here or ask chat to read links"
//                 onKeyDown={handleUrlKeyDown}
//                 onChange={(e) => setInputUrl(e.target.value)}
//                 onFocus={() => setIsInputFocused(true)}
//                 onBlur={() => setIsInputFocused(false)}
//                 onMouseEnter={() => setIsInputHovered(true)}
//                 onMouseLeave={() => setIsInputHovered(false)}
//                 className={cn(
//                   'flex h-8 w-full items-center truncate rounded-full bg-muted px-3 pr-16 text-sm focus-visible:ring-0 lg:pr-24',
//                   'transition-colors duration-300 ease-out',
//                   !isInputFocused && !isInputHovered && 'text-transparent', // Make text transparent when showing overlay
//                 )}
//                 title={inputUrl}
//               />
//               {/* Text overlay for the shortened URL */}
//               <AnimatePresence initial={false}>
//                 {!isInputFocused && !isInputHovered && (
//                   // <motion.div
//                   //   initial={{ opacity: 0, filter: 'blur(4px)' }}
//                   //   animate={{ opacity: 1, filter: 'blur(0px)' }}
//                   //   exit={{ opacity: 0, filter: 'blur(4px)' }}
//                   //   transition={{ duration: 0.3, ease: 'easeOut' }}
//                   //   className="pointer-events-none absolute inset-0 flex items-center px-3 text-sm"
//                   // >
//                   //   <span className="truncate">{hoverableUrl || inputUrl}</span>
//                   // </motion.div>
//                   <motion.div
//                     initial={{ opacity: 0, filter: 'blur(4px)' }}
//                     animate={{ opacity: 1, filter: 'blur(0px)' }}
//                     exit={{ opacity: 0, filter: 'blur(4px)' }}
//                     transition={{ duration: 0.3, ease: 'easeOut' }}
//                     className="pointer-events-none absolute inset-0 flex items-center px-3 text-sm"
//                   >
//                     {typeof hoverableUrl === 'string' ? (
//                       <span className="truncate">
//                         {hoverableUrl || inputUrl}
//                       </span>
//                     ) : (
//                       <div className="truncate">{hoverableUrl}</div>
//                     )}
//                   </motion.div>
//                 )}
//               </AnimatePresence>
//             </div>

//             {/* Keep the existing metrics indicator */}
//             <div
//               className={cn(
//                 '-translate-y-1/2 absolute top-1/2 right-2 flex justify-end gap-2 opacity-0 transition-opacity duration-200 ease-out',
//                 metadata?.metrics && 'opacity-100',
//               )}
//             >
//               <span className="flex min-w-20 items-center gap-x-2 overflow-hidden text-muted-foreground text-xs">
//                 <span className="cursor-default select-none text-nowrap opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100">
//                   Request time:
//                 </span>
//                 <NumberFlow
//                   willChange
//                   suffix=" ms"
//                   plugins={[continuous]}
//                   value={metadata?.metrics?.duration || 0}
//                   className={cn(
//                     'transition-colors duration-500 ease-out group-hover:text-primary',
//                     metricsUpdated && 'text-green-500',
//                   )}
//                 />
//               </span>
//             </div>

//             {/* Metrics Indicator */}
//             <div
//               className={cn(
//                 '-translate-y-1/2 absolute top-1/2 right-2 flex justify-end gap-2 opacity-0 transition-opacity duration-200 ease-out',
//                 metadata?.metrics && 'opacity-100',
//               )}
//             >
//               <span className="flex min-w-20 items-center gap-x-2 overflow-hidden text-muted-foreground text-xs">
//                 <span className="cursor-default select-none text-nowrap opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100">
//                   Request time:
//                 </span>
//                 <NumberFlow
//                   willChange
//                   suffix=" ms"
//                   plugins={[continuous]}
//                   value={metadata?.metrics?.duration || 0}
//                   className={cn(
//                     'transition-colors duration-500 ease-out group-hover:text-primary',
//                     metricsUpdated && 'text-green-500',
//                   )}
//                 />
//               </span>
//             </div>
//           </div>

//           {(artifact.targetUrl || inputUrl) &&
//             inputUrl !== artifact.targetUrl && (
//               <Button
//                 variant="ghost"
//                 size="icon"
//                 className="size-8 shrink-0 rounded-full"
//                 onClick={submitUrl}
//                 title="Go to URL"
//               >
//                 <ArrowRight className="size-4" />
//               </Button>
//             )}

//           {/* Ask Chat button */}
//           <Tooltip>
//             <TooltipTrigger asChild>
//               <Button
//                 onClick={() => {
//                   resetWidth(focusChatInputTextArea);
//                 }}
//                 variant="secondary"
//                 className="h-8 shrink-0 rounded-full text-xs dark:border-[1.5px]"
//               >
//                 <Sparkles className="size-4" /> Ask Chat
//               </Button>
//             </TooltipTrigger>
//             <TooltipContent side="top" align="center">
//               Ask Chat{' '}
//               <kbd className="rounded bg-muted-foreground/50 px-1 font-mono text-xs leading-tight tracking-tight">
//                 Ctrl + L
//               </kbd>
//             </TooltipContent>
//           </Tooltip>

//           {/* Copy button and Browser collapse toggle */}
//           {artifact?.targetUrl && (
//             <>
//               <Separator orientation="vertical" className="h-1/2" />
//               <ButtonCopy
//                 withCheck
//                 className="!text-primary h-8 shrink-0 rounded-full border transition-all duration-200 ease-out hover:shadow-sm dark:border-[1.5px] dark:shadow-none dark:hover:text-primary"
//                 text={(() => {
//                   switch (browserView) {
//                     case 'preview':
//                       return artifact.targetUrl || '';
//                     case 'markdown':
//                       return artifact.markdown || '';
//                     case 'metadata':
//                       return JSON.stringify(metadata, null, 2) || '';
//                     case 'raw':
//                       return artifact.rawHtml || '';
//                     default:
//                       return '';
//                   }
//                 })()}
//                 buttonText={(() => {
//                   switch (browserView) {
//                     case 'preview':
//                       return 'Copy Url';
//                     case 'markdown':
//                       return 'Copy Markdown';
//                     case 'metadata':
//                       return 'Copy JSON';
//                     case 'raw':
//                       return `Copy ${artifact.targetUrl}`;
//                     default:
//                       return 'Copy';
//                   }
//                 })()}
//               />
//             </>
//           )}

//           {artifact.targetUrl && (
//             <>
//               <Separator orientation="vertical" className="h-1/2" />
//               <Button
//                 variant="ghost"
//                 size="icon"
//                 className="size-8 shrink-0 rounded-full"
//                 asChild
//               >
//                 <a
//                   href={address}
//                   target="_blank"
//                   rel="noopener noreferrer"
//                   title="Open in new tab"
//                 >
//                   <ExternalLink className="size-4" />
//                 </a>
//               </Button>
//             </>
//           )}
//         </div>

//         {/* Browser content */}
//         <div className="flex-1 overflow-y-auto">
//           {!debugMode && (
//             <artifactDefinition.content
//               userId={user_id}
//               isBusy={isBusy}
//               targetUrl={address}
//               metadata={metadata}
//               setMetadata={setMetadata}
//               browserView={browserView}
//               markdown={artifact.markdown}
//               isPreferenceOpen={isOpen}
//               openPreference={openAccount}
//               setBrowserView={setBrowserView}
//               {...artifact}
//             />
//           )}

//           {debugMode && isDev && (
//             <div className="container mx-auto flex flex-col flex-wrap text-wrap">
//               <div className="m-6 border-b font-medium text-lg">
//                 Loading State
//               </div>
//               <pre className="">{isLoading ? 'swr Loading' : 'swr idle'}</pre>
//               <pre className="">
//                 {isValidating ? 'swr validating' : 'swr not validating'}
//               </pre>
//               <div className="m-6 border-b font-medium text-lg">
//                 Artifact Data
//               </div>
//               <pre className="">{JSON.stringify(artifact, null, 2)}</pre>
//               <div className="m-6 border-b font-medium text-lg">
//                 Artifact Metadata
//               </div>
//               <pre className="">{JSON.stringify(metadata, null, 2)}</pre>
//               <div className="m-6 border-b font-medium text-lg">
//                 Initial Links Trees
//               </div>
//               <pre className="">linksTrees length: {linksTrees?.length}</pre>
//               <pre className="">
//                 filteredInitialLinksTrees length:{' '}
//                 {filteredInitialLinksTrees.length}
//               </pre>

//               <div className="m-6 border-b font-medium text-lg">
//                 Chat ID URL Map
//               </div>
//               <pre className="text-wrap text-sm">
//                 {chatIdUrlsMap ? (
//                   <div>
//                     {Array.from(chatIdUrlsMap).map(([chatId, urls]) => (
//                       <div key={chatId} className="mb-2">
//                         <strong>Chat ID:</strong> {chatId}
//                         <br />
//                         <strong>URLs:</strong>{' '}
//                         {urls.map((url) => (
//                           <span key={url} className="ml-4 block">
//                             {url}
//                             {currentChatId === chatId &&
//                               linksTrees?.some((tree) => tree.url === url) &&
//                               ' ✓'}
//                           </span>
//                         ))}
//                       </div>
//                     ))}
//                   </div>
//                 ) : (
//                   'No chat ID URL map available'
//                 )}
//               </pre>

//               <div className="m-6 border-b font-medium text-lg">
//                 Artifact Sidebar Data
//               </div>
//               <pre className="">{JSON.stringify(linksTrees, null, 2)}</pre>
//             </div>
//           )}
//         </div>

//         {/* Status bar */}
//         {/* <div className="flex items-center justify-between border-t px-4 py-1 text-muted-foreground text-xs">
//           <div>
//             {browsePostResponse
//               ? `Crawled in ${browsePostResponse.requestDuration || 'unknown time'}`
//               : 'Ready'}
//           </div>
//           <div>
//             {browsePostResponse?.successful.length || 0} successful,{' '}
//             {browsePostResponse?.failed.length || 0} failed
//           </div>
//         </div> */}
//       </div>
//     </div>
//   );
// }
