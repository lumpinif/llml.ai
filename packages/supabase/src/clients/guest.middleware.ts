import { type NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from './admin';

const supabase = supabaseAdmin;

const GUEST_COOKIE_NAME = 'guest_id';
const GUEST_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

/**
 * Ensures a guest_id cookie is set for the user, creating a guest record if needed.
 * Returns the guest_id and a NextResponse (always, for composability).
 */
export async function ensureGuestId(
  request: NextRequest,
  baseResponse?: NextResponse,
): Promise<{ guestId: string; response: NextResponse }> {
  let guestId = request.cookies.get(GUEST_COOKIE_NAME)?.value;
  const response = baseResponse ?? NextResponse.next();

  if (guestId) {
    // Always set the cookie again to refresh expiry and propagate to any response
    response.cookies.set({
      name: GUEST_COOKIE_NAME,
      value: guestId,
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      maxAge: GUEST_COOKIE_MAX_AGE,
      path: '/',
    });

    // Update last_active_at
    const { error: updateError } = await supabase
      .from('guests')
      .update({ last_active_at: new Date().toISOString() })
      .eq('id', guestId);

    if (updateError) {
      throw new Error('Failed to update guest last_active_at');
    }

    return { guestId, response };
  }

  // No guest_id cookie: create a new guest record
  const { data, error } = await supabase
    .from('guests')
    .insert({
      id: crypto.randomUUID(),
      last_active_at: new Date().toISOString(),
    })
    .select('id')
    .single();

  if (data?.id) {
    guestId = data.id;
  }

  if (!guestId || error) {
    throw new Error('Failed to create guest');
  }

  // Set cookie in response
  response.cookies.set({
    name: GUEST_COOKIE_NAME,
    value: guestId,
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    maxAge: GUEST_COOKIE_MAX_AGE,
    path: '/',
  });

  return { guestId, response };
}
