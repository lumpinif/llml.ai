/**
 * Removes hash fragments from a URL
 * @param url The URL to clean
 * @returns The URL without hash fragments
 */
export function cleanUrl(url: string): string {
  if (!url) return url;

  try {
    // Create a URL object to properly handle the URL
    const urlObj = new URL(url);

    // Remove the hash fragment
    urlObj.hash = '';

    // Return the cleaned URL
    return urlObj.toString();
  } catch (error) {
    // If URL parsing fails, return the original URL
    console.warn(`Failed to clean URL: ${url}`, error);
    return url;
  }
}
