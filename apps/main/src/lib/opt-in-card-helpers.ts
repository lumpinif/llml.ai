'use server';

import { AUTH_OPT_IN_CARD_COOKIE_KEY } from '@/config/constans';
import { cookies } from 'next/headers';

/**
 * Get the opt-in card state from cookies (server-side)
 */
export async function getAuthOptInCardState(): Promise<boolean> {
  const cookieStore = await cookies();
  const authOptInCardCookie = cookieStore.get(AUTH_OPT_IN_CARD_COOKIE_KEY);

  if (!authOptInCardCookie) {
    return false; // Not closed by default
  }

  try {
    return authOptInCardCookie.value === 'true';
  } catch (e) {
    console.error('Error parsing auth opt-in card cookie:', e);
    return false;
  }
}
