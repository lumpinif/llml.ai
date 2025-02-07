import { getChatsByUserId, getUserCached } from '@llml/supabase/queries';

export async function GET() {
  try {
    const {
      data: { user },
    } = await getUserCached();

    if (!user || !user.id) {
      return Response.json('Unauthorized!', { status: 401 });
    }

    const chatHistory = await getChatsByUserId({ user_id: user.id });
    return Response.json(chatHistory);
  } catch (error) {
    console.error('Chat history fetch failed:', error);
    return Response.json(
      { error: 'Failed to fetch chat history' },
      { status: 500 },
    );
  }
}
