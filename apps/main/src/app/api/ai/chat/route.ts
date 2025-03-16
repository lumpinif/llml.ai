import { generateTitleFromUserMessage } from '@/actions/ai';
import { generateUUID } from '@/lib/ai/id-generator';
import { customModel, isToolCallSupported, models } from '@/lib/ai/models';
import { systemPrompt } from '@/lib/ai/prompts';
import { LLMLBrowseTool } from '@/lib/ai/tools/llml-browse';
import { LLMLMapTool } from '@/lib/ai/tools/llml-map';
import { weather } from '@/lib/ai/tools/weather';

import {
  getMostRecentUserMessage,
  prepareResponseMessagesForDB,
  sanitizeResponseMessages,
} from '@/utils/ai';
import {
  saveMessage,
  saveMessages,
  saveNewChat,
} from '@llml/supabase/mutations';
import { getChatById, getUserCached } from '@llml/supabase/queries';

import type { VisibilityType } from '@llml/supabase/types';
import { createDataStreamResponse, smoothStream, streamText } from 'ai';
import type { JSONValue, Message } from 'ai';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  const {
    messages,
    modelId,
    chatId,
    visibilityType,
  }: {
    messages: Message[];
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
  const userMessage = getMostRecentUserMessage(messages);
  if (!userMessage) {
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
      message: userMessage,
    });
    await saveNewChat({
      title,
      chat_id: chatId,
      user_id: user.id,
      visibility: visibilityType,
    });
  }

  // if user is authenticated, save user message
  if (user) {
    await saveMessage({
      chat_id: chatId,
      user_id: user.id,
      id: userMessage.id,
      role: userMessage.role,
      content: userMessage.content,
      parts: userMessage.parts ? (userMessage.parts as JSONValue) : null,
      usage: null,
      finish_reason: null,
    });
  }

  const supportsToolCalling = isToolCallSupported(model);

  // immediately start streaming
  return createDataStreamResponse({
    execute: (dataStream) => {
      dataStream.writeData('start streaming data');

      const result = streamText({
        model: customModel(model.apiIdentifier),
        system: systemPrompt({ selectedChatModel: model.id }),
        messages,
        maxSteps: supportsToolCalling ? 5 : 1,
        toolCallStreaming: true,
        experimental_activeTools: supportsToolCalling
          ? ['LLMLBrowseTool', 'LLMLMapTool', 'weather']
          : [],
        tools: {
          weather,
          LLMLBrowseTool: LLMLBrowseTool({ dataStream }),
          LLMLMapTool: LLMLMapTool({ dataStream }),
        },
        experimental_generateMessageId: generateUUID,
        experimental_transform: smoothStream({ chunking: 'word' }),
        onFinish: async ({ finishReason, usage, response, reasoning }) => {
          const sanitizedResponseMessages = sanitizeResponseMessages({
            messages: response.messages,
            reasoning,
          });
          const responseMessages = prepareResponseMessagesForDB({
            usage,
            finishReason,
            chatId: chatId,
            messages: sanitizedResponseMessages,
          });

          if (user) {
            await saveMessages({ DBmessages: responseMessages });
          }

          // // message annotation:
          // dataStream.writeMessageAnnotation({
          //   id: response.id, // e.g. response id
          //   other: 'information e.g. id from saved DB record',
          // });

          // call annotation:
          dataStream.writeData('streaming completed');
        },
      });

      result.mergeIntoDataStream(dataStream, {
        sendReasoning: true,
      });
    },
    onError: (error) => {
      console.error(
        '[ERROR AI Route] ~ route.ts:67 ~ error:',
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
