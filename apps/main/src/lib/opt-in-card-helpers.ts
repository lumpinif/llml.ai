'use server';

import { cookies } from 'next/headers';

// Constants (not exported directly from server component)
const OPT_IN_CARD_COOKIE_KEY = 'opt-in-card-closed';
const COOKIE_EXPIRY_HOURS = 24;

/**
 * Get the opt-in card state from cookies (server-side)
 */
export async function getOptInCardState(): Promise<boolean> {
  const cookieStore = await cookies();
  const optInCardCookie = cookieStore.get(OPT_IN_CARD_COOKIE_KEY);

  if (!optInCardCookie) {
    return false; // Not closed by default
  }

  try {
    return optInCardCookie.value === 'true';
  } catch (e) {
    console.error('Error parsing opt-in card cookie:', e);
    return false;
  }
}

/**
 * Get cookie key for client-side use
 */
export async function getOptInCardKey(): Promise<string> {
  return OPT_IN_CARD_COOKIE_KEY;
}

/**
 * Get cookie expiry hours for client-side use
 */
export async function getOptInCardExpiryHours(): Promise<number> {
  return COOKIE_EXPIRY_HOURS;
}
