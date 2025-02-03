import { generateMessageId } from '@/lib/ai/id-generator';
import { customModel, models } from '@/lib/ai/models';
import { createDeepSeek } from '@ai-sdk/deepseek';
import type { VisibilityType } from '@llml/supabase/types';
import { createDataStreamResponse, smoothStream, streamText } from 'ai';
import type { CoreMessage } from 'ai';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

// async function saveChat({
//   id,
//   messages,
// }: {
//   id: string;
//   messages: Message[];
// }): Promise<void> {
//   const content = JSON.stringify(messages, null, 2);
//   console.log('🚀 ~ saveChat: route.ts:14 ~ id ~ content:', id, content, '\n');
// }

const deepseek = createDeepSeek({
  apiKey: process.env.DEEPSEEK_API_KEY ?? '',
});

export async function POST(req: Request) {
  const {
    messages,
    modelId,
    chatId,
    visibilityType,
  }: {
    messages: CoreMessage[];
    chatId: string;
    modelId: string;
    visibilityType: VisibilityType;
  } = await req.json();

  const model = models.find((model) => model.id === modelId);

  if (!model) {
    return new Response('Model not found', { status: 404 });
  }

  // immediately start streaming (solves RAG issues with status, etc.)
  return createDataStreamResponse({
    execute: (dataStream) => {
      dataStream.writeData('initialized call');
      // dataStream.writeMessageAnnotation('initialized call');

      const result = streamText({
        model: customModel(model.apiIdentifier),
        messages,
        maxSteps: 5,
        // toolCallStreaming: true,
        // tools: {
        //   getWeather,
        // },
        experimental_generateMessageId: generateMessageId,
        experimental_transform: smoothStream({ chunking: 'word' }),
        onFinish({ response }) {
          // message annotation:
          dataStream.writeMessageAnnotation({
            id: response.id, // e.g. response id
            other: 'information e.g. id from saved DB record',
          });

          console.log(
            '🚀 ~ file: route.ts:60 ~ server - response.id:',
            response.id,
          );

          // call annotation:
          dataStream.writeData('call completed');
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
      }

      // Return a user-friendly error message
      return 'An error occurred while processing your request. Please try again.';
    },
  });
}
