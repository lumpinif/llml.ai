import { type NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from './admin';

// Utility to get IP address from request headers (for analytics/abuse, not for lookup)
function getIpAddress(request: NextRequest): string | undefined {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    // @ts-expect-error: ip may exist on custom NextRequest
    request.ip ||
    undefined
  );
}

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
    return { guestId, response };
  }

  // No guest_id cookie: create a new guest record
  const ip = getIpAddress(request);
  const { data, error } = await supabase
    .from('guests')
    .insert([{ ip_address: ip }])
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
