import { getUserCached, getUserLinksTrees } from '@llml/supabase/queries';
import type { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const user_id = searchParams.get('user_id') ?? undefined;
    const chat_id = searchParams.get('chat_id') ?? undefined;

    // If user_id is provided in the query, use it directly
    // Otherwise, get the current user from auth
    const userId = user_id || (await getUserCached()).data.user?.id;

    if (!userId) {
      return Response.json(
        { error: 'User not authenticated' },
        { status: 401 },
      );
    }

    const { linksTrees, chatIdUrlsMap } = await getUserLinksTrees({
      user_id: userId,
      chat_id: chat_id,
    });

    return Response.json({ linksTrees, chatIdUrlsMap });
  } catch (error) {
    console.error('Links trees fetch failed:', error);
    return Response.json(
      { error: 'Failed to fetch links trees' },
      { status: 500 },
    );
  }
}
