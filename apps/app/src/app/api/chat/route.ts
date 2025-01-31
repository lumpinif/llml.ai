import { generateMessageId } from '@/lib/ai/id-generator';
import { customModel, models } from '@/lib/ai/models';
import { getWeather } from '@/lib/ai/tools/get-weather';
import { createDeepSeek } from '@ai-sdk/deepseek';
import { createDataStreamResponse, smoothStream, streamText } from 'ai';
import type { CoreMessage, Message } from 'ai';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function saveChat({
  id,
  messages,
}: {
  id: string;
  messages: Message[];
}): Promise<void> {
  const content = JSON.stringify(messages, null, 2);
  console.log('🚀 ~ saveChat: route.ts:14 ~ id ~ content:', id, content, '\n');
}

const deepseek = createDeepSeek({
  apiKey: process.env.DEEPSEEK_API_KEY ?? '',
});

export async function POST(req: Request) {
  const {
    messages,
    chatId,
    modelId,
  }: { messages: CoreMessage[]; chatId: string; modelId: string } =
    await req.json();

  const model = models.find((model) => model.id === modelId);

  if (!model) {
    return new Response('Model not found', { status: 404 });
  }

  console.log('🚀 ~ file: route.ts:31 ~ chatid:', chatId);
  // console.log('🚀 ~ file: route.ts:36 ~ messages:', messages);

  // const coreMessages = convertToCoreMessages(messages);
  // console.log('🚀 ~ file: route.ts:39 ~ coreMessages:', coreMessages);
  // const extendedCoreMessages = convertToExtendedCoreMessages(messages);
  // console.log(
  //   '🚀 ~ file: route.ts:41 ~ extendedCoreMessages:',
  //   extendedCoreMessages,
  // );

  // immediately start streaming (solves RAG issues with status, etc.)
  return createDataStreamResponse({
    execute: (dataStream) => {
      dataStream.writeData('initialized call');
      // dataStream.writeMessageAnnotation('initialized call');

      const result = streamText({
        model: customModel(model.apiIdentifier),
        messages,
        maxSteps: 2,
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
      // Error messages are masked by default for security reasons.
      // If you want to expose the error message to the client, you can do so here:
      console.log(
        'ERROR 🚀 ~ route.ts:67 ~ error:',
        error instanceof Error ? error.message : String(error),
      );
      return error instanceof Error ? error.message : String(error);
    },
  });
}
