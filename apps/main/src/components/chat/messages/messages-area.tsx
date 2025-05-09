import type { UseChatHelpers } from '@ai-sdk/react';
import {
  ChatMessage,
  ChatMessageContent,
  chatMessageContentVariants,
  chatMessageVariants,
} from '@llml/ui/components/chat/chat-message';
import { ChatMessageArea } from '@llml/ui/components/chat/chat-message-area';
import { cn } from '@llml/ui/lib/utils';
import type { UIMessage } from 'ai';
import equal from 'fast-deep-equal';
import { memo, useEffect, useMemo, useState } from 'react';

import { Loader } from '@llml/ui/components/chat/loader';
import { Markdown } from '@llml/ui/components/chat/markdown';
import { Reasoning } from '@llml/ui/components/prompt-kit/reasoning';
import { usePathname } from 'next/navigation';
import type { ComponentPropsWithoutRef } from 'react';
import { AnonymousWarning } from '../chat-alert-banner';
import { MessageActions } from './message-actions';

interface MessagesAreaProps extends ComponentPropsWithoutRef<'div'> {
  user_id?: string;
  isStreaming?: boolean;
  isSubmitted?: boolean;
  messages: Array<UIMessage>;
  reload: UseChatHelpers['reload'];
  status: UseChatHelpers['status'];
  setMessages: UseChatHelpers['setMessages'];
}

export const PureMessagesArea = ({
  status,
  user_id,
  children,
  // messages,
  className,
  isStreaming,
  isSubmitted,
  reload,
  setMessages,
  ...props
}: MessagesAreaProps) => {
  const [mode, setMode] = useState<'view' | 'edit'>('view');
  const [hasSentMessage, setHasSentMessage] = useState(false);

  const messages: Array<UIMessage> = [
    {
      id: '69c92bc5-cda5-4272-9071-cf5701309977',
      role: 'user',
      parts: [
        {
          text: 'hi',
          type: 'text',
        },
      ],
      content: '',
      createdAt: new Date('2025-05-09T14:46:59.531Z'),
      experimental_attachments: [],
    },
    {
      id: 'c73b864f-071d-44bf-92a6-dd57485b1107',
      role: 'assistant',
      parts: [
        {
          type: 'step-start',
        },
        {
          type: 'reasoning',
          reasoning:
            'I greeted the user to start the conversation and offer help.',
          details: [
            {
              type: 'text',
              text: 'Greeting is a standard way to initiate user engagement.',
              signature: 'assistant-system',
            },
          ],
        },
        {
          text: 'Hi there! How can I help you today?\n',
          type: 'text',
        },
      ],
      content: '',
      createdAt: new Date('2025-05-09T14:47:01.712Z'),
      experimental_attachments: [],
    },
    {
      id: 'f1207aaf-6245-4c50-91a5-570eb171d164',
      createdAt: new Date('2025-05-09T15:02:22.083Z'),
      role: 'user',
      content: 'Can help me read hono.dev',
      parts: [
        {
          type: 'text',
          text: 'Can help me read hono.dev',
        },
      ],
    },
    {
      id: '5fcfdb29-853d-4d81-bb7b-4e60ebd03c14',
      createdAt: new Date('2025-05-09T15:02:27.318Z'),
      role: 'assistant',
      content: '',
      parts: [
        {
          type: 'step-start',
        },
        {
          type: 'tool-invocation',
          toolInvocation: {
            state: 'result',
            step: 0,
            toolCallId: 'dJjAqbBz0PLByypB',
            toolName: 'LLMLReadTool',
            args: {
              url: 'https://hono.dev',
              metadata: true,
              markdown: true,
              cleanedHtml: true,
              robots: false,
              rawHtml: true,
              kind: 'browser',
            },
            result: {
              id: '44979385-4f7d-4c2d-8f22-b0a16b0e7757',
              url: 'https://hono.dev',
              kind: 'browser',
              type: 'llml-read tool response',
              content: 'Read response for https://hono.dev has been fetched.',
              data: {
                success: true,
                targetUrl: 'https://hono.dev',
                title: 'Hono - Web framework built on Web Standards',
                description:
                  'Web framework built on Web Standards for Cloudflare Workers, Fastly Compute, Deno, Bun, Vercel, Node.js, and others. Fast, but not only fast.',
                metadata: {
                  language: 'en-US',
                  title: 'Hono - Web framework built on Web Standards',
                  description:
                    'Hono is a small, simple, and ultrafast web framework built on Web Standards. It works on Cloudflare Workers, Fastly Compute, Deno, Bun, Vercel, Netlify, AWS Lambda, Lambda@Edge, and Node.js. Fast, but not only fast.',
                  ogImage: 'https://hono.dev/images/hono-title.png',
                  ogType: 'website',
                  twitterImage: 'https://hono.dev/images/hono-title.png',
                  twitterCard: 'summary_large_image',
                  favicon: 'https://hono.dev/favicon.ico',
                  ogDescription:
                    'Hono is a small, simple, and ultrafast web framework built on Web Standards. It works on Cloudflare Workers, Fastly Compute, Deno, Bun, Vercel, Netlify, AWS Lambda, Lambda@Edge, and Node.js. Fast, but not only fast.',
                  isIframeAllowed: true,
                },
                metrics: {
                  readableDuration: '124.00ms',
                  duration: 124,
                  startTime: 1746802994726,
                  endTime: 1746802994850,
                },
                markdown:
                  '# HonoWeb application framework\nFast, lightweight, built on Web Standards. Support for any JavaScript runtime.\n[Get Started](https://hono.dev/docs/)\n[View on GitHub](https://github.com/honojs/hono)\n![Hono](https://hono.dev/images/code.webp)\n🚀\n## Ultrafast & Lightweight\nThe router RegExpRouter is really fast. The hono/tiny preset is under 14kB. Using only Web Standard APIs.\n🌍\n## Multi-runtime\nWorks on Cloudflare, Fastly, Deno, Bun, AWS, or Node.js. The same code runs on all platforms.\n🔋\n## Batteries Included\nHono has built-in middleware, custom middleware, third-party middleware, and helpers. Batteries included.\n😃\n## Delightful DX\nSuper clean APIs. First-class TypeScript support. Now, we\'ve got "Types".',
              },
            },
          },
        },
        {
          type: 'step-start',
        },
        {
          type: 'text',
          text: "Hono is a web application framework that is fast, lightweight, and built on Web Standards. It supports any JavaScript runtime.\n\nHere's a summary of the key features:\n\n*   **Ultrafast & Lightweight:** The router RegExpRouter is really fast, and the hono/tiny preset is under 14kB. It uses only Web Standard APIs.\n*   **Multi-runtime:** It works on Cloudflare, Fastly, Deno, Bun, AWS, or Node.js. The same code runs on all platforms.\n*   **Batteries Included:** Hono has built-in middleware, custom middleware, third-party middleware, and helpers.\n*   **Delightful DX:** It has super clean APIs and first-class TypeScript support.\n\nThe site also provides links to get started and view the project on GitHub.\n",
        },
      ],
    },
  ];

  const pathname = usePathname();

  const isDemoPages = useMemo(
    () =>
      pathname === '/chat/why-llml' ||
      pathname === '/chat/full-markdown-showcase',
    [pathname],
  );

  const showLoadingIndicator = useMemo(() => {
    return (
      isSubmitted &&
      ((messages.length === 1 && messages[0]?.role === 'user') ||
        messages.filter((m) => m.role !== 'user').at(-1))
    );
  }, [isSubmitted, messages]);

  const loaderClassNames = useMemo(() => {
    return {
      message: chatMessageVariants(),
      content: chatMessageContentVariants(),
    };
  }, []);

  useEffect(() => {
    setHasSentMessage(false);
  }, []);

  useEffect(() => {
    if (status === 'submitted') {
      setHasSentMessage(true);
    }
  }, [status]);

  const containerClassName = useMemo(
    () =>
      'relative z-50 flex h-full flex-1 flex-col overflow-y-auto overflow-x-hidden',
    [],
  );

  const markdownClassNames = useMemo(
    () =>
      'prose dark:prose-invert relative min-w-full whitespace-normal break-words rounded-lg bg-transparent p-0 text-foreground',
    [],
  );

  if (!messages || messages.length === 0) {
    return (
      !isStreaming && (
        <div className={cn(containerClassName)} {...props}>
          <ChatMessageArea scrollButtonAlignment="right">
            <div className="w-full text-center text-muted-foreground">
              There is no message to display
            </div>
          </ChatMessageArea>
          {children}
        </div>
      )
    );
  }

  return (
    <>
      <div className={containerClassName} {...props}>
        <ChatMessageArea scrollButtonAlignment="right">
          {/* Anonymous Warning banner */}
          {!user_id && (
            <AnonymousWarning
              isAuthenticated={!!user_id}
              isDemoPage={isDemoPages}
            />
          )}

          {/* Messages */}
          {messages.map((message, index) => {
            const isLastUserMessage =
              index === messages.length - 2 &&
              messages[messages.length - 1]?.role !== 'user';

            const hasScrollAnchor =
              hasSentMessage &&
              index === messages.length - 1 &&
              message.role === 'assistant';

            return (
              <ChatMessage
                status={status}
                id={message.id}
                key={message.id}
                message={message}
                className={cn(
                  'flex-col gap-y-2',
                  message.role === 'user' && 'mr-0 items-end',
                  hasScrollAnchor && 'min-h-scroll-anchor',
                )}
                variant={message.role === 'assistant' ? 'default' : 'bubble'}
                type={message.role === 'assistant' ? 'incoming' : 'outgoing'}
              >
                <ChatMessageContent
                  className={cn(
                    isLastUserMessage &&
                      status === 'error' &&
                      'dark:!bg-destructive !text-destructive dark:!text-primary dark:shadow-outline',
                  )}
                  containerClassName={
                    message.role === 'assistant' ? 'w-full' : 'items-end'
                  }
                  experimental_attachments={message.experimental_attachments}
                >
                  {message.parts?.map((part, index) => {
                    const { type } = part;
                    const key = `message-${message.id}-part-${index}`;

                    if (type === 'reasoning') {
                      return <Reasoning key={key} reasoning={part.reasoning} />;
                    }

                    if (type === 'text') {
                      if (mode === 'view') {
                        return (
                          <div
                            key={key}
                            className="flex flex-row items-start gap-2"
                          >
                            {/* {message.role === 'user' && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    data-testid="message-edit-button"
                                    className="h-fit rounded-full px-2 text-muted-foreground opacity-0 group-hover/message:opacity-100"
                                    onClick={() => {
                                      setMode('edit');
                                    }}
                                  >
                                    <SquarePen />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Edit message</TooltipContent>
                              </Tooltip>
                            )} */}

                            {part.text && message.role !== 'user' ? (
                              <Markdown className={markdownClassNames}>
                                {part.text}
                              </Markdown>
                            ) : (
                              <div className="text-balance 4xl:text-lg text-base">
                                {part.text}
                              </div>
                            )}
                          </div>
                        );
                      }

                      // if (mode === 'edit') {
                      //   return (
                      //     <div
                      //       key={key}
                      //       className="flex flex-row gap-2 items-start"
                      //     >
                      //       <div className="size-8" />

                      //       <MessageEditor
                      //         key={message.id}
                      //         message={message}
                      //         setMode={setMode}
                      //         setMessages={setMessages}
                      //         reload={reload}
                      //       />
                      //     </div>
                      //   );
                      // }
                    }

                    // if (type === 'tool-invocation') {
                    //   const { toolInvocation } = part;
                    //   const { toolName, toolCallId, state } = toolInvocation;

                    //   if (state === 'call') {
                    //     const { args } = toolInvocation;

                    //     return (
                    //       <div
                    //         key={toolCallId}
                    //         className={cx({
                    //           skeleton: ['getWeather'].includes(toolName),
                    //         })}
                    //       >
                    //         {toolName === 'getWeather' ? (
                    //           <Weather />
                    //         ) : toolName === 'createDocument' ? (
                    //           <DocumentPreview
                    //             isReadonly={isReadonly}
                    //             args={args}
                    //           />
                    //         ) : toolName === 'updateDocument' ? (
                    //           <DocumentToolCall
                    //             type="update"
                    //             args={args}
                    //             isReadonly={isReadonly}
                    //           />
                    //         ) : toolName === 'requestSuggestions' ? (
                    //           <DocumentToolCall
                    //             type="request-suggestions"
                    //             args={args}
                    //             isReadonly={isReadonly}
                    //           />
                    //         ) : null}
                    //       </div>
                    //     );
                    //   }

                    //   if (state === 'result') {
                    //     const { result } = toolInvocation;

                    //     return (
                    //       <div key={toolCallId}>
                    //         {toolName === 'getWeather' ? (
                    //           <Weather weatherAtLocation={result} />
                    //         ) : toolName === 'createDocument' ? (
                    //           <DocumentPreview
                    //             isReadonly={isReadonly}
                    //             result={result}
                    //           />
                    //         ) : toolName === 'updateDocument' ? (
                    //           <DocumentToolResult
                    //             type="update"
                    //             result={result}
                    //             isReadonly={isReadonly}
                    //           />
                    //         ) : toolName === 'requestSuggestions' ? (
                    //           <DocumentToolResult
                    //             type="request-suggestions"
                    //             result={result}
                    //             isReadonly={isReadonly}
                    //           />
                    //         ) : (
                    //           <pre>{JSON.stringify(result, null, 2)}</pre>
                    //         )}
                    //       </div>
                    //     );
                    //   }
                    // }
                  })}
                </ChatMessageContent>
                <MessageActions
                  reload={reload}
                  message={message}
                  setMessages={setMessages}
                />
              </ChatMessage>
            );
          })}

          {/* Loading Indicator */}
          {showLoadingIndicator && (
            <div
              className={cn(
                loaderClassNames.message,
                hasSentMessage && 'min-h-scroll-anchor pt-3',
              )}
            >
              <div className={cn(loaderClassNames.content)} {...props}>
                <Loader size="lg" variant="typing" />
              </div>
            </div>
          )}
        </ChatMessageArea>
        {children}
      </div>
    </>
  );
};

export const MessagesArea = memo(PureMessagesArea, (prevProps, nextProps) => {
  if (prevProps.children !== nextProps.children) return false;

  if (prevProps.status !== nextProps.status) return false;

  if (prevProps.user_id !== nextProps.user_id) return false;

  if (prevProps.isStreaming !== nextProps.isStreaming) return false;
  if (prevProps.isSubmitted !== nextProps.isSubmitted) return false;

  if (prevProps.messages.length !== nextProps.messages.length) return false;

  if (!equal(prevProps.messages, nextProps.messages)) return false;

  return true;
});
