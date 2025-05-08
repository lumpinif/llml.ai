'use client';

import { useDeveloperMode } from '@/components/preferences/developer-context';
import type { Usages } from '@llml/supabase/queries';
import { Button } from '@llml/ui/components/ui/button';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@llml/ui/components/ui/tabs';
import { useInsetResize } from '@llml/ui/hooks/use-inset-resize';
import { cn } from '@llml/ui/lib/utils';
import type { JSONValue, UIMessage } from 'ai';
import { GripVertical, Maximize, Minimize, Trash2, X } from 'lucide-react';
import * as React from 'react';

// Constants for the debugger
const DEBUGGER_WIDTH_COOKIE_NAME = 'chat:debugger:width';
const DEBUGGER_HEIGHT_COOKIE_NAME = 'chat:debugger:height';
const DEBUGGER_POSITION_COOKIE_NAME = 'chat:debugger:position';
const DEBUGGER_MINIMIZED_COOKIE_NAME = 'chat:debugger:minimized';
const DEBUGGER_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 1 week
const MIN_DEBUGGER_WIDTH = '14rem';
const MAX_DEBUGGER_WIDTH = '50rem';
const MIN_DEBUGGER_HEIGHT = '10rem';
const MAX_DEBUGGER_HEIGHT = '80rem';
const DEFAULT_DEBUGGER_WIDTH = '30rem';
const DEFAULT_DEBUGGER_HEIGHT = '20rem';

import type { UploadableAttachment } from '@llml/ui/components/chat/chat-input';

interface ChatDebuggerProps {
  chatId?: string;
  error?: Error | string;
  className?: string;
  messages?: Array<UIMessage>;
  data?: JSONValue[];
  status?: string;
  usage?: Usages;
  attachments?: UploadableAttachment[];
  isUploading?: boolean;
  onClose?: () => void;
  onClear?: () => void;
}

interface DebuggerState {
  width: string;
  height: string;
  position: { x: number; y: number };
  isMinimized: boolean;
  isDragging: boolean;
  dragStartPosition: { x: number; y: number };
}

export function ChatDebugger({
  chatId,
  className,
  messages,
  error,
  data,
  status,
  usage,
  attachments,
  isUploading,
  onClose,
  onClear,
}: ChatDebuggerProps) {
  // Access developer mode context
  const { toggleDeveloperMode } = useDeveloperMode();

  // Client-side only rendering to prevent hydration errors
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  // Initialize state from cookies or defaults
  const [state, setState] = React.useState<DebuggerState>(() => {
    // Default state
    const defaultState: DebuggerState = {
      width: DEFAULT_DEBUGGER_WIDTH,
      height: DEFAULT_DEBUGGER_HEIGHT,
      position: { x: 20, y: 20 },
      isMinimized: false,
      isDragging: false,
      dragStartPosition: { x: 0, y: 0 },
    };

    // Only try to access cookies on the client side
    if (typeof window !== 'undefined') {
      try {
        const cookiesMap = window.document.cookie
          .split(';')
          .reduce<Record<string, string>>((acc, cookie) => {
            const parts = cookie.trim().split('=');
            if (parts[0]) acc[parts[0]] = parts[1] || '';
            return acc;
          }, {});

        // Get width from cookie
        if (
          DEBUGGER_WIDTH_COOKIE_NAME in cookiesMap &&
          cookiesMap[DEBUGGER_WIDTH_COOKIE_NAME]
        ) {
          defaultState.width = cookiesMap[DEBUGGER_WIDTH_COOKIE_NAME];
        }

        // Get height from cookie
        if (
          DEBUGGER_HEIGHT_COOKIE_NAME in cookiesMap &&
          cookiesMap[DEBUGGER_HEIGHT_COOKIE_NAME]
        ) {
          defaultState.height = cookiesMap[DEBUGGER_HEIGHT_COOKIE_NAME];
        }

        // Get position from cookie
        if (
          DEBUGGER_POSITION_COOKIE_NAME in cookiesMap &&
          cookiesMap[DEBUGGER_POSITION_COOKIE_NAME]
        ) {
          try {
            defaultState.position = JSON.parse(
              decodeURIComponent(cookiesMap[DEBUGGER_POSITION_COOKIE_NAME]),
            );
          } catch (e) {
            console.error('Failed to parse debugger position from cookie', e);
          }
        }

        // Get minimized state from cookie
        if (
          DEBUGGER_MINIMIZED_COOKIE_NAME in cookiesMap &&
          cookiesMap[DEBUGGER_MINIMIZED_COOKIE_NAME]
        ) {
          defaultState.isMinimized =
            cookiesMap[DEBUGGER_MINIMIZED_COOKIE_NAME] === 'true';
        }
      } catch (e) {
        console.error('Failed to get debugger state from cookies', e);
      }
    }

    return defaultState;
  });

  // State for cleared content
  const [clearedState, setClearedState] = React.useState({
    messages: false,
    data: false,
    error: false,
  });

  // Reset cleared state when new props come in - using a single effect
  React.useEffect(() => {
    // Create a new state object only if needed
    const updates: Partial<typeof clearedState> = {};
    let hasUpdates = false;

    // Check each prop and update only if necessary
    if (messages && clearedState.messages) {
      updates.messages = false;
      hasUpdates = true;
    }

    if (data && clearedState.data) {
      updates.data = false;
      hasUpdates = true;
    }

    if (error && clearedState.error) {
      updates.error = false;
      hasUpdates = true;
    }

    // Only update state if there are changes
    if (hasUpdates) {
      setClearedState((prev) => ({ ...prev, ...updates }));
    }
  }, [messages, data, error, clearedState]);

  // Save state to cookies
  const saveStateToCookies = React.useCallback(
    (newState: Partial<DebuggerState>) => {
      const updatedState = { ...state, ...newState };

      window.document.cookie = `${DEBUGGER_WIDTH_COOKIE_NAME}=${updatedState.width}; path=/; max-age=${DEBUGGER_COOKIE_MAX_AGE}`;
      window.document.cookie = `${DEBUGGER_HEIGHT_COOKIE_NAME}=${updatedState.height}; path=/; max-age=${DEBUGGER_COOKIE_MAX_AGE}`;
      window.document.cookie = `${DEBUGGER_POSITION_COOKIE_NAME}=${encodeURIComponent(
        JSON.stringify(updatedState.position),
      )}; path=/; max-age=${DEBUGGER_COOKIE_MAX_AGE}`;
      window.document.cookie = `${DEBUGGER_MINIMIZED_COOKIE_NAME}=${updatedState.isMinimized}; path=/; max-age=${DEBUGGER_COOKIE_MAX_AGE}`;

      setState(updatedState);
    },
    [state],
  );

  // Clear debugger content
  const clearDebugger = React.useCallback(() => {
    setClearedState({
      messages: true,
      data: true,
      error: true,
    });

    // If an external clear handler is provided, call it
    if (onClear) {
      onClear();
    }
  }, [onClear]);

  // Toggle debugger visibility
  const toggleDebugger = React.useCallback(() => {
    if (onClose) onClose();
    // If no onClose is provided, toggle developer mode directly
    else toggleDeveloperMode();
  }, [onClose, toggleDeveloperMode]);

  // Toggle minimized state
  const toggleMinimized = React.useCallback(() => {
    saveStateToCookies({ isMinimized: !state.isMinimized });
  }, [saveStateToCookies, state.isMinimized]);

  // Handle width resize
  const handleWidthResize = React.useCallback(
    (width: string) => {
      saveStateToCookies({ width });
    },
    [saveStateToCookies],
  );

  // Handle height resize
  const handleHeightResize = React.useCallback(
    (height: string) => {
      saveStateToCookies({ height });
    },
    [saveStateToCookies],
  );

  // Get the current values considering cleared state
  const currentMessages = clearedState.messages ? undefined : messages;
  const currentData = clearedState.data ? undefined : data;
  const currentError = clearedState.error ? undefined : error;

  // Horizontal resize handler using useInsetResize
  const {
    dragRef: horizontalDragRef,
    handleMouseDown: handleHorizontalMouseDown,
  } = useInsetResize({
    direction: 'right',
    currentWidth: state.width,
    onResize: handleWidthResize,
    minResizeWidth: MIN_DEBUGGER_WIDTH,
    maxResizeWidth: MAX_DEBUGGER_WIDTH,
    isNested: true,
  });

  // Handle drag start for moving the debugger
  const handleDragStart = React.useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      setState((prev) => ({
        ...prev,
        isDragging: true,
        dragStartPosition: {
          x: e.clientX - prev.position.x,
          y: e.clientY - prev.position.y,
        },
      }));
    },
    [],
  );

  // Handle dragging
  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!state.isDragging) return;

      const newX = e.clientX - state.dragStartPosition.x;
      const newY = e.clientY - state.dragStartPosition.y;

      // Ensure debugger stays within viewport bounds
      const maxX = window.innerWidth - Number.parseInt(state.width);
      const maxY = window.innerHeight - Number.parseInt(state.height);

      const boundedX = Math.max(0, Math.min(newX, maxX));
      const boundedY = Math.max(0, Math.min(newY, maxY));

      setState((prev) => ({
        ...prev,
        position: { x: boundedX, y: boundedY },
      }));
    };

    const handleMouseUp = () => {
      if (state.isDragging) {
        saveStateToCookies({
          isDragging: false,
          position: state.position,
        });
      }
    };

    if (state.isDragging) {
      window.document.addEventListener('mousemove', handleMouseMove);
      window.document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.document.removeEventListener('mousemove', handleMouseMove);
      window.document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [
    state.isDragging,
    state.dragStartPosition,
    state.position,
    state.width,
    state.height,
    saveStateToCookies,
  ]);

  // Custom resize handler for vertical resizing
  const [isResizingHeight, setIsResizingHeight] = React.useState(false);
  const startHeightRef = React.useRef(0);
  const startYRef = React.useRef(0);

  const handleVerticalMouseDown = React.useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      setIsResizingHeight(true);
      // Parse the height value correctly by extracting the numeric part
      const heightValue = state.height.replace(/[^\d.]/g, '');
      startHeightRef.current = Number.parseFloat(heightValue) * 16; // Convert rem to px
      startYRef.current = e.clientY;
    },
    [state.height],
  );

  React.useEffect(() => {
    const handleVerticalMouseMove = (e: MouseEvent) => {
      if (!isResizingHeight) return;

      const deltaY = e.clientY - startYRef.current;
      const newHeight = startHeightRef.current + deltaY;

      // Convert to rem for consistency with horizontal resize
      // Extract numeric values from min/max height strings
      const minHeight = Number.parseFloat(
        MIN_DEBUGGER_HEIGHT.replace(/[^\d.]/g, ''),
      );
      const maxHeight = Number.parseFloat(
        MAX_DEBUGGER_HEIGHT.replace(/[^\d.]/g, ''),
      );

      const newHeightRem = `${Math.max(
        minHeight,
        Math.min(maxHeight, newHeight / 16),
      )}rem`;

      handleHeightResize(newHeightRem);
    };

    const handleVerticalMouseUp = () => {
      setIsResizingHeight(false);
    };

    if (isResizingHeight) {
      window.document.addEventListener('mousemove', handleVerticalMouseMove);
      window.document.addEventListener('mouseup', handleVerticalMouseUp);
    }

    return () => {
      window.document.removeEventListener('mousemove', handleVerticalMouseMove);
      window.document.removeEventListener('mouseup', handleVerticalMouseUp);
    };
  }, [isResizingHeight, handleHeightResize]);

  // If not client-side yet, return null to prevent hydration errors
  if (!isClient) {
    return null;
  }

  return (
    <div
      className={cn(
        'fixed z-50 flex flex-col overflow-hidden rounded-2xl border bg-background/30 shadow-inner-outline backdrop-blur-md dark:border-none dark:bg-background-subtle/30 dark:shadow-outline',
        state.isMinimized ? 'h-10' : '',
        className,
      )}
      style={{
        width: state.width,
        height: state.isMinimized ? 'auto' : state.height,
        left: `${state.position.x}px`,
        top: `${state.position.y}px`,
      }}
    >
      {/* Header/Drag Handle */}
      <div
        className="flex h-10 cursor-move items-center justify-between border-b px-3"
        onMouseDown={handleDragStart}
        role="button"
        tabIndex={0}
        aria-label="Drag to move debugger"
      >
        <div className="flex select-none items-center gap-2 text-xs">
          <GripVertical className="size-4" />
          <span className="flex items-center gap-2 text-nowrap">
            Chat Debugger{' '}
            <p
              className={cn(
                'text-green-500 text-xs capitalize transition-all ease-in-out',
                status !== 'ready' && 'animate-pulse text-blue-500',
                status === 'error' && 'text-red-500',
              )}
            >
              • Chat {status}
            </p>
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="size-6"
            onClick={clearDebugger}
            title="Clear debugger content"
          >
            <Trash2 className="size-3" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-6"
            onClick={toggleMinimized}
          >
            {state.isMinimized ? (
              <Maximize className="size-3" />
            ) : (
              <Minimize className="size-3" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-6"
            onClick={toggleDebugger}
          >
            <X className="size-3" />
          </Button>
        </div>
      </div>

      {/* Content */}
      {!state.isMinimized && (
        <>
          <div className="flex-1 overflow-auto p-2">
            <Tabs defaultValue="all" className="my-4">
              <div className="sticky top-6 mx-auto flex w-fit items-center justify-center rounded-full backdrop-blur-lg dark:bg-muted/90">
                <TabsList className="w-full rounded-full dark:bg-transparent">
                  <TabsTrigger value="messages" className="rounded-full">
                    Messages
                  </TabsTrigger>
                  <TabsTrigger value="data" className="rounded-full">
                    Data
                  </TabsTrigger>
                  <TabsTrigger value="error" className="rounded-full">
                    Error
                  </TabsTrigger>
                  <TabsTrigger value="usage" className="rounded-full">
                    Usage
                  </TabsTrigger>
                  <TabsTrigger value="attachments" className="rounded-full">
                    Attachments
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="all" className="mt-2">
                <pre className="whitespace-pre-wrap text-pretty p-4 text-xs">
                  {JSON.stringify(
                    {
                      error:
                        process.env.NODE_ENV === 'development'
                          ? typeof currentError === 'string'
                            ? currentError
                            : currentError?.message
                          : undefined,
                      chatId,
                      status,
                      data: currentData,
                      messages: currentMessages,
                    },
                    null,
                    2,
                  )}
                </pre>
              </TabsContent>

              <TabsContent value="messages" className="mt-2">
                <pre className="whitespace-pre-wrap text-pretty p-2 text-xs">
                  {JSON.stringify(currentMessages, null, 2)}
                </pre>
              </TabsContent>

              <TabsContent value="data" className="mt-2">
                <pre className="whitespace-pre-wrap text-pretty p-2 text-center text-xs">
                  {currentData ? JSON.stringify(currentData, null, 2) : 'N/A'}
                </pre>
              </TabsContent>

              <TabsContent value="status" className="mt-2">
                <div className="p-2 text-center text-xs">
                  <p>
                    <strong>Status:</strong> {status || 'N/A'}
                  </p>
                  <p>
                    <strong>Chat ID:</strong> {chatId || 'N/A'}
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="error" className="mt-2">
                <pre className="whitespace-pre-wrap text-pretty p-2 font-bold text-destructive text-xs">
                  {currentError
                    ? typeof currentError === 'string'
                      ? currentError
                      : JSON.stringify(
                          {
                            ...currentError,
                            name: currentError.name,
                            message:
                              process.env.NODE_ENV === 'development'
                                ? currentError.message
                                : undefined,
                            stack:
                              process.env.NODE_ENV === 'development'
                                ? currentError.stack
                                : undefined,
                          },
                          null,
                          2,
                        )
                    : 'No errors'}
                </pre>
              </TabsContent>

              <TabsContent value="usage" className="mt-2">
                {/* Usage tab content here */}
                <pre className="whitespace-pre-wrap text-pretty p-2 text-xs">
                  {JSON.stringify(usage, null, 2)}
                </pre>
              </TabsContent>

              <TabsContent
                value="attachments"
                className="overflow-auto p-4 text-xs"
              >
                {isUploading ? (
                  <p className="w-full animate-pulse p-4 text-center text-xs">
                    Uploading attachments...
                  </p>
                ) : (
                  <div className="w-full p-4 text-center text-muted-foreground">
                    Ready to upload more attachments
                  </div>
                )}
                {attachments && attachments.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                      <thead>
                        <tr className="bg-muted">
                          <th className="px-2 py-1 text-left">File Name</th>
                          <th className="px-2 py-1 text-left">Type</th>
                          <th className="px-2 py-1 text-left">Size</th>
                          <th className="px-2 py-1 text-left">Status</th>
                          <th className="px-2 py-1 text-left">Progress</th>
                          <th className="px-2 py-1 text-left">Link</th>
                        </tr>
                      </thead>
                      <tbody>
                        {attachments.map((att, i) => (
                          <tr
                            key={`${att.file.name}-${att.file.size}-${att.file.lastModified}-${i}`}
                            className={cn(
                              'border-b',
                              att.status === 'error'
                                ? 'text-red-500'
                                : att.status === 'uploading'
                                  ? 'animate-pulse text-yellow-500'
                                  : att.status === 'pending'
                                    ? 'animate-pulse text-blue-600'
                                    : 'text-primary',
                            )}
                          >
                            <td className="px-2 py-1">{att.file.name}</td>
                            <td className="px-2 py-1">{att.file.type}</td>
                            <td className="px-2 py-1">
                              {(att.file.size / 1024).toFixed(1)} KB
                            </td>
                            <td className="px-2 py-1">{att.status}</td>
                            <td className="px-2 py-1">{att.progress ?? 0}%</td>
                            <td className="px-2 py-1">
                              {att.attachmentAISDK?.url ? (
                                <a
                                  className="text-blue-600 underline"
                                  href={att.attachmentAISDK.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  View
                                </a>
                              ) : (
                                <span className="text-muted-foreground">-</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="w-full p-4 text-center text-muted-foreground">
                    No attachments.
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Horizontal resize handle */}
          <button
            ref={horizontalDragRef}
            onMouseDown={handleHorizontalMouseDown}
            className="absolute inset-y-0 right-0 z-10 w-1 cursor-ew-resize hover:bg-primary/20"
            aria-label="Resize width"
            type="button"
          />

          {/* Vertical resize handle */}
          <div
            onMouseDown={handleVerticalMouseDown}
            className="h-1 w-full cursor-ns-resize hover:bg-primary/20"
            aria-label="Resize height"
            role="button"
            tabIndex={0}
          />

          {/* Corner resize handle */}
          <div
            onMouseDown={(e) => {
              handleHorizontalMouseDown(e);
              handleVerticalMouseDown(e);
            }}
            className="absolute right-0 bottom-0 size-4 cursor-nwse-resize"
            aria-label="Resize corner"
            role="button"
            tabIndex={0}
          />
        </>
      )}
    </div>
  );
}
