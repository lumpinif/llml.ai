import { cookies } from 'next/headers';

export async function getGuestId() {
  const guestId = (await cookies()).get('guest_id')?.value;

  return guestId;
}
