import { getUserUsages } from '@llml/supabase/queries';
import { type NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get('user_id');
  const guestId = searchParams.get('guest_id');

  if (!userId && !guestId) {
    return NextResponse.json(
      { error: 'user_id or guest_id is required' },
      { status: 400 },
    );
  }

  try {
    const usage = await getUserUsages(
      userId
        ? { user_id: userId, guest_id: undefined }
        : { user_id: undefined, guest_id: guestId as string },
    );
    return NextResponse.json(usage);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 },
    );
  }
}
