import { crawlerSchemas } from '@/schema/llml-crawler';
import type { CrawlResponse } from '@llml/api-types';
import { getUserCached } from '@llml/supabase/queries';
import { NextResponse } from 'next/server';
import { z } from 'zod';

export async function POST(request: Request) {
  const {
    data: { user },
  } = await getUserCached();

  if (!user || !user.id) {
    return new Response('You need to login to use llml.ai', { status: 401 });
  }

  // const {
  //   messages,
  //   modelId,
  //   chatId,
  //   visibilityType,
  //   isCrawlingMode,
  // }: {
  //   messages: Message[];
  //   chatId: string;
  //   modelId: string;
  //   visibilityType: VisibilityType;
  //   isCrawlingMode: boolean;
  // } = await request.json();

  // // get user's last message
  // const userMessage = getMostRecentUserMessage(messages);
  // // console.log('🚀 ~ file: route.ts:34 ~ userMessage:', userMessage);
  // if (!userMessage) {
  //   return new Response('No user message found', { status: 400 });
  // }

  // // get selected model
  // const model = models.find((model) => model.id === modelId);
  // if (!model) {
  //   return new Response('Model not found', { status: 404 });
  // }

  // // get chat or create a new one
  // const exsitingChat = await getChatById({ id: chatId });
  // if (!exsitingChat) {
  //   const title = await generateTitleFromUserMessage({
  //     model: model,
  //     message: userMessage,
  //   });
  //   await saveNewChat({ chat_id: chatId, user_id: user.id, title });
  // }

  // await saveMessage({
  //   chat_id: chatId,
  //   user_id: user.id,
  //   id: userMessage.id,
  //   role: userMessage.role,
  //   content: userMessage.content,
  //   tokens: null,
  // });

  // return createToolCallStream({
  //   messages,
  //   model: model,
  //   chatId,
  //   searchMode: isCrawlingMode,
  // });

  try {
    const body = await request.json();
    const validatedData = crawlerSchemas.CrawlRequestBodySchema.parse(body);

    const response = await fetch('https://api.llml.ai/crawl', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(validatedData),
    });

    if (!response.ok) {
      throw new Error(`Crawl request failed: ${response.statusText}`);
    }

    const data: CrawlResponse = await response.json();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: 'Invalid request data',
          details: error.errors.map((err) => ({
            path: err.path.join('.'),
            message: err.message,
          })),
        },
        { status: 400 },
      );
    }

    console.error('Crawl error:', error);
    return NextResponse.json(
      { error: 'Failed to process crawl request' },
      { status: 500 },
    );
  }
}
