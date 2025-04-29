'use server';

import { cookies } from 'next/headers';
import { DEFAULT_MODEL, MODELS_OPTIONS } from './models';

// export function setCookie(name: string, value: string, days = 30) {
//   const date = new Date();
//   date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
//   const expires = `expires=${date.toUTCString()}`;
//   document.cookie = `${name}=${value};${expires};path=/`;
// }

// export function getCookie(name: string): string | undefined {
//   const cookies = document.cookie.split(';');
//   for (const cookie of cookies) {
//     const [cookieName, cookieValue] = cookie.trim().split('=');
//     if (cookieName === name) {
//       return cookieValue;
//     }
//   }
//   return undefined;
// }

export async function setModelIdCookie(model: string) {
  const cookieStore = await cookies();
  cookieStore.set('model-id', model, {
    // Cookie expires in 30 days
    expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });
}

export async function getSelectedModel() {
  const cookieStore = await cookies();
  const modelIdFromCookie = cookieStore.get('model-id')?.value;

  const selectedModelId =
    MODELS_OPTIONS.find((model) => model.id === modelIdFromCookie)?.id ||
    DEFAULT_MODEL;

  return selectedModelId;
}
