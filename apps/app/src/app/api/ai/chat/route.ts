import { generateTitleFromUserMessage } from '@/actions/ai';
import { generateUUID } from '@/lib/ai/id-generator';
import { customModel, models } from '@/lib/ai/models';
import {
  getMostRecentUserMessage,
  prepareResponseMessagesForDB,
} from '@/utils/ai';
import {
  saveMessage,
  saveMessages,
  saveNewChat,
} from '@llml/supabase/mutations';
import { getChatByIdQuery, getUserCached } from '@llml/supabase/queries';

import type { VisibilityType } from '@llml/supabase/types';
import { createDataStreamResponse, smoothStream, streamText } from 'ai';
import type { Message } from 'ai';

// Allow streaming responses up to 60 seconds
export const maxDuration = 60;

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
  // console.log('🚀 ~ file: route.ts:19 ~ chatId:', chatId);
  // console.log('🚀 ~ file: route.ts:18 ~ messages:', messages);

  // get user
  const {
    data: { user },
  } = await getUserCached();

  if (!user || !user.id) {
    return new Response('Unauthorized', { status: 401 });
  }

  // get user's last message
  const userMessage = getMostRecentUserMessage(messages);
  // console.log('🚀 ~ file: route.ts:34 ~ userMessage:', userMessage);
  if (!userMessage) {
    return new Response('No user message found', { status: 400 });
  }

  // get selected model
  const model = models.find((model) => model.id === modelId);
  if (!model) {
    return new Response('Model not found', { status: 404 });
  }

  // get chat or create a new one
  const exsitingChat = await getChatByIdQuery({ chat_id: chatId });
  if (!exsitingChat) {
    const title = await generateTitleFromUserMessage({
      model: model,
      message: userMessage,
    });
    await saveNewChat({ chat_id: chatId, user_id: user.id, title });
  }

  console.log(
    '🚀 ~ file: route.ts:83 ~ userMessage.createdAt:',
    userMessage.createdAt,
  );

  // save only the last user's message
  const created_at =
    userMessage.createdAt && (String(userMessage.createdAt) as string);

  await saveMessage({
    chat_id: chatId,
    user_id: user.id,
    id: userMessage.id,
    role: userMessage.role,
    content: userMessage.content,
    created_at: created_at || new Date().toISOString(),
    // updated_at: new Date().toISOString(),
    tokens: null,
  });

  // immediately start streaming
  return createDataStreamResponse({
    execute: (dataStream) => {
      dataStream.writeData('start streaming data');

      const result = streamText({
        model: customModel(model.apiIdentifier),
        messages,
        maxSteps: 5,
        // toolCallStreaming: true,
        // tools: {
        //   getWeather,
        // },
        experimental_generateMessageId: generateUUID,
        experimental_transform: smoothStream({ chunking: 'word' }),
        onFinish: async ({ response, reasoning }) => {
          const responseMessages = prepareResponseMessagesForDB({
            reasoning,
            chatId: chatId,
            messages: response.messages,
          });

          await saveMessages({ DBmessages: responseMessages });

          // message annotation:
          dataStream.writeMessageAnnotation({
            id: response.id, // e.g. response id
            other: 'information e.g. id from saved DB record',
          });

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
        'ERROR 🚀 ~ route.ts:67 ~ error:',
        error instanceof Error ? error.message : String(error),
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
