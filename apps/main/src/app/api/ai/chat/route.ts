import {
  deleteTrailingMessages,
  generateTitleFromUserMessage,
} from '@/actions/ai';
import { generateUUID } from '@/lib/ai/id-generator';
import {
  MODELS_OPTIONS,
  isProModel,
  isToolCallSupported,
} from '@/lib/ai/models';
import { systemPrompt } from '@/lib/ai/prompts';
import { LLMLLinksTool } from '@/lib/ai/tools/llml-links';
import { LLMLReadTool } from '@/lib/ai/tools/llml-read';
import { weather } from '@/lib/ai/tools/weather';
import { getMostRecentUserMessage, getTrailingMessageId } from '@/utils/ai';
import {
  saveMessage,
  saveMessages,
  saveNewChat,
} from '@llml/supabase/mutations';
import { getChatById, getUserCached } from '@llml/supabase/queries';
import { createOpenRouter } from '@openrouter/ai-sdk-provider';

import type { SupportedModel } from '@/lib/ai/openproviders/types';
import { isRateLimitError, isUsageLimitError } from '@/lib/errors';
import { planBasedRateLimit } from '@/lib/limiters/rate.limiter';
import {
  checkUsageByModel,
  incrementModelUsage,
} from '@/lib/limiters/usage.limiter';
import type { VisibilityType } from '@llml/supabase/types';
import type { JSONValue, LanguageModel, LanguageModelV1, UIMessage } from 'ai';
import {
  APICallError,
  ToolExecutionError,
  appendResponseMessages,
  createDataStreamResponse,
  smoothStream,
  streamText,
} from 'ai';
import { cookies } from 'next/headers';
import type { NextRequest } from 'next/server';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(request: NextRequest) {
  try {
    const {
      messages,
      modelId,
      chatId,
      visibilityType,
    }: {
      messages: Array<UIMessage>;
      chatId: string;
      modelId: SupportedModel;
      visibilityType: VisibilityType;
    } = await request.json();

    if (!messages || !chatId || !modelId) {
      throw new Error('[AI Chat API Route] Error, missing information');
    }

    // rate limit ai-chat based on plan
    await planBasedRateLimit(request, '', 'ai-chat', false);

    // get user's last message
    const userLastMessage = getMostRecentUserMessage(messages);
    if (!userLastMessage) {
      return new Response('No user message found!', {
        status: 500,
      });
    }

    // get user
    const {
      data: { user: authUser },
    } = await getUserCached();

    // We will allow anonymous users to use llml.ai
    // if (!user || !user.id) {
    //   return new Response('You need to login to use llml.ai', { status: 401 });
    // }

    // Check if we have a user ID or need to use guest ID
    let userId: string;
    let isGuest = false;

    if (authUser?.id) {
      // Authenticated user
      userId = authUser.id;
    } else {
      // Guest user - get guest ID from cookies
      isGuest = true;
      const cookieStore = await cookies();
      const guestId = cookieStore.get('guest_id')?.value;

      if (!guestId) {
        return new Response('Guest ID not found!', { status: 401 });
      }

      userId = guestId;
    }

    if (isGuest) {
      await checkUsageByModel({
        modelId,
        isGuest: true,
        guest_id: userId,
      });
    } else {
      await checkUsageByModel({
        modelId,
        isGuest: false,
        user_id: userId,
      });
    }

    // get selected model
    const model = MODELS_OPTIONS.find((model) => model.id === modelId);
    const _isProModel = isProModel(modelId);
    if (!model) {
      return new Response(`Model ${modelId} not found!`, {
        status: 501,
      });
    }
    let modelInstance: LanguageModel | LanguageModelV1;
    if (model.provider === 'openrouter') {
      const openRouter = createOpenRouter({
        apiKey: process.env.OPENROUTER_API_KEY,
      });
      modelInstance = openRouter.chat(model.api_sdk as string); // this is a special case for openrouter.
    } else {
      modelInstance = model.api_sdk;
    }

    // get chat or create a new one
    const exsitingChat = await getChatById({ id: chatId });
    if (!exsitingChat && authUser) {
      const title = await generateTitleFromUserMessage({
        modelInstance,
        message: userLastMessage,
      });
      await saveNewChat({
        title,
        chat_id: chatId,
        user_id: authUser.id,
        visibility: visibilityType,
      });
    }

    // if user is authenticated, save user last message
    if (authUser) {
      await saveMessage({
        chat_id: chatId,
        user_id: authUser.id,
        id: userLastMessage.id,
        role: userLastMessage.role,
        content: userLastMessage.content,
        parts: userLastMessage.parts
          ? (userLastMessage.parts as JSONValue)
          : null,
        usage: null,
        finish_reason: null,
      });
    }

    const supportsToolCalling = isToolCallSupported(model);

    // immediately start streaming
    return createDataStreamResponse({
      execute: (dataStream) => {
        const result = streamText({
          model: modelInstance as LanguageModelV1,
          system: systemPrompt({ selectedChatModel: model.id }),
          messages,
          maxSteps: supportsToolCalling ? 5 : 1,
          toolCallStreaming: true,
          experimental_activeTools: supportsToolCalling
            ? [
                // 'LLMLBrowseTool',
                'LLMLReadTool',
                'LLMLLinksTool',
                'weather',
              ]
            : [],
          tools: {
            weather,
            // LLMLBrowseTool: LLMLBrowseTool({ dataStream }),
            LLMLLinksTool: LLMLLinksTool({
              dataStream,
              chatId,
              isGuest,
              userId,
            }),
            LLMLReadTool: LLMLReadTool({ dataStream, chatId, isGuest, userId }),
          },
          experimental_generateMessageId: generateUUID,
          experimental_transform: smoothStream({ chunking: 'word' }),
          onFinish: async ({ finishReason, usage, response }) => {
            try {
              const assistantId = getTrailingMessageId({
                messages: response.messages.filter(
                  (message) => message.role === 'assistant',
                ),
              });

              if (!assistantId) {
                throw new Error(
                  '[AI Chat API Route] Error, no assistant message found!',
                );
              }

              const [, assistantMessage] = appendResponseMessages({
                messages: [userLastMessage],
                responseMessages: response.messages,
              });

              /* DEPRECATED APPROACH LEFT FOR REFERENCE */
              /* const sanitizedResponseMessages = sanitizeResponseMessages({
              messages: response.messages,
              reasoning,
            });
            const responseMessages = prepareResponseMessagesForDB({
              usage,
              finishReason,
              chatId: chatId,
              user_id: user ? user.id : null,
              messages: sanitizedResponseMessages,
            });
            if (user) {
              await saveMessages({ DBmessages: responseMessages });
            } */

              if (authUser && assistantMessage) {
                await saveMessages({
                  DBmessages: [
                    {
                      usage,
                      chat_id: chatId,
                      id: assistantId,
                      user_id: authUser.id,
                      role: 'assistant',
                      content: assistantMessage?.content,
                      parts: assistantMessage?.parts as JSONValue,
                      finish_reason: finishReason,
                    },
                  ],
                });
              }

              // increment usage for user or guest
              if (isGuest) {
                await incrementModelUsage({
                  isGuest: true,
                  guest_id: userId,
                  isProModel: _isProModel,
                  logPrefix: 'guest incrementModelUsage',
                });
              } else {
                await incrementModelUsage({
                  isGuest: false,
                  user_id: userId,
                  isProModel: _isProModel,
                  logPrefix: 'auth incrementModelUsage',
                });
              }
            } catch (error) {
              console.error(
                '[ERROR AI Chat Route] ~ route.ts:131 ~ error:',
                error instanceof Error ? error.message : JSON.stringify(error),
              );
              if (error instanceof Error && isUsageLimitError(error)) {
                throw new Error(error.message);
              }
            }
          },
          onError: async (error) => {
            console.error(
              '[❌ ERROR AI Chat API streamText] ~ route.ts:278 ~ error:',
              error instanceof Error ? error.message : JSON.stringify(error),
            );
            // remove the last user message from db if there is an error
            await deleteTrailingMessages({ message_id: userLastMessage.id });
          },
        });

        // consume the stream to ensure it runs to completion & triggers onFinish
        // even when the client response is aborted:
        result.consumeStream();

        result.mergeIntoDataStream(dataStream, {
          sendReasoning: true,
        });
      },
      onError: (error) => {
        console.error(
          '[❌ ERROR AI Chat API Route] ~ route.ts:182 ~ error:',
          error instanceof Error ? error.message : JSON.stringify(error),
        );

        if (error instanceof APICallError || APICallError.isInstance(error)) {
          if (error.isRetryable) {
            return `[APICallError] The model request has failed. Please try again.`;
          }
          //TODO: ADD SOME ALERT TO INFORM MAINTAINER IMMEDIATELY
          return `[APICallError] Sorry, this model is currently unavailable. Please switch to a different model and try again later.`;
        }

        if (
          error instanceof ToolExecutionError ||
          ToolExecutionError.isInstance(error)
        ) {
          if (isUsageLimitError(error.cause as Error)) {
            return `[ToolExecutionError] ${(error.cause as Error).message}`;
          }
        }

        // Return a user-friendly error message
        return 'Something went wrong. Please try again.';
      },
    });
  } catch (error) {
    if (error instanceof Error && isUsageLimitError(error)) {
      return new Response(error.message, {
        status: 429,
      });
    }

    if (error instanceof Error && isRateLimitError(error)) {
      return new Response(error.message, {
        status: 429,
      });
    }

    return new Response('An error occurred while processing your request!', {
      status: 500,
    });
  }
}
