import { generateTitleFromUserMessage } from '@/actions/ai';
import { generateUUID } from '@/lib/ai/id-generator';
import { customModel, isToolCallSupported, models } from '@/lib/ai/models';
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

import type { VisibilityType } from '@llml/supabase/types';
import {
  appendResponseMessages,
  createDataStreamResponse,
  smoothStream,
  streamText,
} from 'ai';
import type { JSONValue, UIMessage } from 'ai';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  const {
    messages,
    modelId,
    chatId,
    visibilityType,
  }: {
    messages: Array<UIMessage>;
    chatId: string;
    modelId: string;
    visibilityType: VisibilityType;
  } = await req.json();

  // get user
  const {
    data: { user },
  } = await getUserCached();

  // We will allow anonymous users to use llml.ai
  // if (!user || !user.id) {
  //   return new Response('You need to login to use llml.ai', { status: 401 });
  // }

  // get user's last message
  const userLastMessage = getMostRecentUserMessage(messages);
  if (!userLastMessage) {
    return new Response('No user message found', { status: 400 });
  }

  // get selected model
  const model = models.find((model) => model.id === modelId);
  if (!model) {
    return new Response('Model not found', { status: 404 });
  }

  // get chat or create a new one
  const exsitingChat = await getChatById({ id: chatId });
  if (!exsitingChat && user) {
    const title = await generateTitleFromUserMessage({
      model: model,
      message: userLastMessage,
    });
    await saveNewChat({
      title,
      chat_id: chatId,
      user_id: user.id,
      visibility: visibilityType,
    });
  }

  // if user is authenticated, save user last message
  if (user) {
    await saveMessage({
      chat_id: chatId,
      user_id: user.id,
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
        model: customModel(model.apiIdentifier),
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
          LLMLLinksTool: LLMLLinksTool({ dataStream, chatId }),
          LLMLReadTool: LLMLReadTool({ dataStream, chatId }),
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
              throw new Error('No assistant message found!');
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

            if (user && assistantMessage) {
              await saveMessages({
                DBmessages: [
                  {
                    usage,
                    chat_id: chatId,
                    id: assistantId,
                    user_id: user.id,
                    role: 'assistant',
                    content: assistantMessage?.content,
                    parts: assistantMessage?.parts as JSONValue,
                    finish_reason: finishReason,
                  },
                ],
              });
            }
          } catch (error) {
            console.error(
              '[ERROR AI Chat Route] ~ route.ts:131 ~ error:',
              error instanceof Error ? error.message : JSON.stringify(error),
            );
          }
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
        '[ERROR AI Route] ~ route.ts:182 ~ error:',
        error instanceof Error ? error.message : JSON.stringify(error),
      );

      // Handle specific error cases
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          return 'Request timed out. Please try again.';
        }
        if (error.message.includes('Empty response')) {
          return 'The AI service returned an empty response. Please try again.';
        }
        return error.message || String(error);
      }
      // Return a user-friendly error message
      return 'An error occurred while processing your request. Please try again.';
    },
  });
}
