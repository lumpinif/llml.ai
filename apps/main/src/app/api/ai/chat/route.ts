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
import { getTrailingMessageId } from '@/utils/ai';
import {
  saveMessage,
  saveMessages,
  saveNewChat,
} from '@llml/supabase/mutations';
import {
  getChatWithMessagesByChatId,
  getUserCached,
} from '@llml/supabase/queries';
import { createOpenRouter } from '@openrouter/ai-sdk-provider';

import type { SupportedModel } from '@/lib/ai/openproviders/types';
import { isRateLimitError, isUsageLimitError } from '@/lib/errors';
import { planBasedRateLimit } from '@/lib/limiters/rate.limiter';
import {
  checkUsageByModel,
  incrementModelUsage,
} from '@/lib/limiters/usage.limiter';
import {
  type ChatPostRequestBody,
  chatPostRequestBodySchema,
} from '@/schemas/chat';
import type { JSONValue, LanguageModel, LanguageModelV1, UIMessage } from 'ai';
import {
  APICallError,
  ToolExecutionError,
  appendClientMessage,
  appendResponseMessages,
  createDataStreamResponse,
  smoothStream,
  streamText,
} from 'ai';
import { cookies } from 'next/headers';
import type { NextRequest } from 'next/server';
import { z } from 'zod';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(request: NextRequest) {
  let requestBody: ChatPostRequestBody;

  try {
    const json = await request.json();
    requestBody = chatPostRequestBodySchema.parse(json);
  } catch (error) {
    console.error(
      error instanceof Error ? error.message : JSON.stringify(error),
    );

    if (error instanceof z.ZodError) {
      const simpleMessage = error.errors.map((e) => e.message).join('; ');
      return new Response(simpleMessage, { status: 400 });
    }

    return new Response('Invalid request body', { status: 400 });
  }

  try {
    const {
      chatId,
      visibilityType,
      selectedModelId,
      message: lastUserMessage,
    } = requestBody;

    // rate limit ai-chat based on plan
    await planBasedRateLimit(request, '', 'ai-chat', false);

    // get user
    const {
      data: { user: authUser },
    } = await getUserCached();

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
        modelId: selectedModelId as SupportedModel,
        isGuest: true,
        guest_id: userId,
      });
    } else {
      await checkUsageByModel({
        modelId: selectedModelId as SupportedModel,
        isGuest: false,
        user_id: userId,
      });
    }

    // get selected model
    const model = MODELS_OPTIONS.find((model) => model.id === selectedModelId);
    const _isProModel = isProModel(selectedModelId as SupportedModel);
    if (!model) {
      return new Response(`Model ${selectedModelId} not found!`, {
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
    const existingChatWithMessages = await getChatWithMessagesByChatId({
      id: chatId,
    });

    if (!existingChatWithMessages && authUser) {
      const title = await generateTitleFromUserMessage({
        message: lastUserMessage,
        modelInstance,
      });
      await saveNewChat({
        title,
        chat_id: chatId,
        user_id: authUser.id,
        visibility: visibilityType,
      });
    } else {
      if (existingChatWithMessages?.user_id !== authUser?.id) {
        return new Response('You do not have access to this chat', {
          status: 403,
        });
      }
    }

    const messages = appendClientMessage({
      //todo: add type conversion from DBMessage[] to UIMessage[]
      messages: existingChatWithMessages?.messages
        ? (existingChatWithMessages.messages as unknown as UIMessage[])
        : [],
      message: lastUserMessage,
    });

    // const { longitude, latitude, city, country } = geolocation(request);

    // const requestHints: RequestHints = {
    //   longitude,
    //   latitude,
    //   city,
    //   country,
    // };

    // if user is authenticated, save user last message
    if (authUser) {
      await saveMessage({
        role: 'user',
        id: lastUserMessage.id,
        chat_id: chatId,
        user_id: authUser.id,
        //!! content will be deprecated soon, don't use it
        content: lastUserMessage.content,
        parts: lastUserMessage.parts
          ? (lastUserMessage.parts as JSONValue)
          : null,
        attachments: lastUserMessage.experimental_attachments ?? [],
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
                messages: [lastUserMessage],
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
                const attachments = assistantMessage?.experimental_attachments
                  ? (assistantMessage.experimental_attachments as unknown as JSONValue[])
                  : [];

                await saveMessages({
                  DBmessages: [
                    {
                      usage,
                      attachments,
                      id: assistantId,
                      chat_id: chatId,
                      role: 'assistant',
                      user_id: authUser.id,
                      finish_reason: finishReason,
                      //!! content will be deprecated soon
                      content: assistantMessage?.content,
                      parts: assistantMessage?.parts as JSONValue,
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
            await deleteTrailingMessages({ message_id: lastUserMessage.id });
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
    console.log(
      '❌ ~ [chat api route catch error] :',
      error instanceof Error ? error : JSON.stringify(error),
    );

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
