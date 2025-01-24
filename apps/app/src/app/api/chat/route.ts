import {
  type Message,
  convertToCoreMessages,
  createDataStreamResponse,
  createIdGenerator,
  smoothStream,
  streamText,
} from 'ai';
import { generateServerMessageId } from './../../../helpers/ai';

import { customModel } from '@/lib/ai';
import { models } from '@/lib/ai/models';
import { systemPrompt } from '@/lib/ai/prompts';

import { generateTitleFromUserMessage } from '@/actions/ai';
import { generateUserId } from '@/helpers/ai';
// import { createDocument } from '@/lib/ai/tools/create-document';
import { getWeather } from '@/lib/ai/tools/get-weather';
import { getMostRecentUserMessage } from '@/utils/ai';
import { saveNewChat } from '@llml/supabase/mutations';
import {
  getChatByIdCached,
  getUserProfileCached,
} from '@llml/supabase/queries';
// import { requestSuggestions } from '@/lib/ai/tools/request-suggestions';
// import { updateDocument } from '@/lib/ai/tools/update-document';
// import {
//   formatMessageContent,
//   formatUserContent,
// } from '@/lib/db/supabase/helpers';
// import {
//   deleteChatById,
//   getChatById,
//   saveChat,
//   saveMessages,
// } from '@/lib/db/supabase/queries';

export const maxDuration = 60;

type AllowedTools =
  | 'createDocument'
  | 'updateDocument'
  | 'requestSuggestions'
  | 'getWeather';

const blocksTools: AllowedTools[] = [
  'createDocument',
  'updateDocument',
  'requestSuggestions',
];

const weatherTools: AllowedTools[] = ['getWeather'];
const allTools: AllowedTools[] = [...blocksTools, ...weatherTools];

export async function POST(request: Request) {
  const {
    id: chat_id,
    messages,
    modelId,
  }: {
    id: string;
    messages: Array<Message>;
    modelId: string;
  } = await request.json();

  // check if user is authenticated
  const user_profile = await getUserProfileCached();
  if (!user_profile || !user_profile.id) {
    return new Response('Unauthorized', { status: 401 });
  }

  // get selected model
  const model = models.find((model) => model.id === modelId);
  if (!model) {
    return new Response('Model not found', { status: 404 });
  }

  // get most recent user message
  const coreMessages = convertToCoreMessages(messages);
  const userMessage = getMostRecentUserMessage(coreMessages);
  if (!userMessage) {
    return new Response('No user message found', { status: 400 });
  }

  // get chat, if not found, create a new chat
  const chat = await getChatByIdCached(chat_id);
  if (!chat) {
    const title = await generateTitleFromUserMessage({ message: userMessage });
    await saveNewChat(chat_id, user_profile.id, title);
  }

  // create a new user message id
  // const userMessageId = generateUserId();

  return createDataStreamResponse({
    execute: (dataStream) => {
      // dataStream.writeData({
      //   type: 'user-message-id',
      //   content: userMessageId,
      // });

      const result = streamText({
        model: customModel(model.apiIdentifier),
        system: systemPrompt,
        messages: coreMessages,
        maxSteps: 5,
        experimental_transform: smoothStream({ chunking: 'word' }),
        // id format for server-side messages:
        experimental_generateMessageId: generateServerMessageId,
        tools: {
          getWeather,
        },
        onFinish: async ({ response }) => {
          if (user_profile.id) {
            try {
              await saveChat({
                id,
                messages: appendResponseMessages({
                  messages,
                  responseMessages: response.messages,
                }),
              });
            } catch (error) {
              console.error('Failed to save chat');
            }
          }
        },
        // experimental_telemetry: {
        //   isEnabled: true,
        //   functionId: 'stream-text',
        // },
      });

      result.mergeIntoDataStream(dataStream);
    },
  });
}

// export async function DELETE(request: Request) {
//   const { searchParams } = new URL(request.url);
//   const id = searchParams.get('id');

//   if (!id) {
//     return new Response('Not Found', { status: 404 });
//   }

//   const supabase = await createClient();
//   const { data: session, error } = await supabase.auth.getUser();

//   if (!session || !session.user || !session.user.id || error) {
//     return new Response('Unauthorized', { status: 401 });
//   }

//   try {
//     const chat = await getChatById({ id });

//     if (chat?.user_id !== session.user.id) {
//       return new Response('Unauthorized', { status: 401 });
//     }

//     await deleteChatById({ id });

//     return new Response('Chat deleted', { status: 200 });
//   } catch (error) {
//     return new Response('An error occurred while processing your request', {
//       status: 500,
//     });
//   }
// }
