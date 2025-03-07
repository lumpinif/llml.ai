import { redirect } from 'next/navigation';

/**
 * Redirects to a specified path with an encoded message as a query parameter.
 * @param {('error' | 'success' | 'warning' | 'message')} type - The type of message.
 * @param {string} path - The path to redirect to.
 * @param {string} message - The message to be encoded and added as a query parameter.
 * @param {string} [error_description] - Optional error description for error messages.
 * @returns {never} This function doesn't return as it triggers a redirect.
 */
export function encodedRedirect(
  type: 'error' | 'success' | 'warning' | 'message',
  path: string,
  message: string,
  error_description?: string,
) {
  const queryParams = new URLSearchParams();
  queryParams.set(type, encodeURIComponent(message));
  
  if (type === 'error' && error_description) {
    queryParams.set('error_description', encodeURIComponent(error_description));
  }
  
  return redirect(`${path}?${queryParams.toString()}`);
}
