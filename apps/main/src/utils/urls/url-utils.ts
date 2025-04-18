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
    let cleanedUrl = urlObj.toString();

    // Remove any trailing slash if it wasn't in the original URL
    if (cleanedUrl.endsWith('/') && !url.endsWith('/')) {
      cleanedUrl = cleanedUrl.slice(0, -1);
    }

    return cleanedUrl;
  } catch (error) {
    // If URL parsing fails, return the original URL
    console.warn(`Failed to clean URL: ${url}`, error);
    return url;
  }
}

/**
 * Checks if a URL points to a file with a common file extension
 * @param url The URL to check
 * @returns True if the URL points to a file with a common file extension, false otherwise
 */
export const isFileUrl = (url: string): boolean => {
  // Check for common file extensions
  const fileExtensions = [
    '.txt',
    '.pdf',
    '.doc',
    '.docx',
    '.xls',
    '.xlsx',
    '.csv',
    '.json',
    '.xml',
    '.md',
  ];
  const urlLower = url.toLowerCase();
  return fileExtensions.some((ext) => urlLower.endsWith(ext));
};

export const normalizeUrl = ({
  url,
  baseUrl,
  removeQueryParams = true,
}: {
  url: string;
  baseUrl: string;
  removeQueryParams?: boolean;
}): string => {
  try {
    // Check if URL is valid before attempting to create a URL object
    if (!url || typeof url !== 'string') {
      return url || '';
    }

    // Handle absolute URLs directly without using baseUrl
    // This fixes issues when baseUrl is empty but url is already absolute
    let urlObj: URL;
    if (url.startsWith('http://') || url.startsWith('https://')) {
      urlObj = new URL(url);
    } else if (baseUrl) {
      urlObj = new URL(url, baseUrl);
    } else {
      // Can't create a URL object without a base for relative URLs
      return url;
    }

    // Always remove fragments
    urlObj.hash = '';
    // Optionally remove query parameters
    if (removeQueryParams) {
      urlObj.search = '';
    }
    // Remove trailing slash
    let urlString = urlObj.toString();
    if (urlString.endsWith('/')) {
      urlString = urlString.slice(0, -1);
    }
    return urlString;
  } catch (error) {
    // Return the original URL instead of throwing an error
    console.warn(`Warning: Could not normalize URL "${url}": ${String(error)}`);
    return url;
  }
};
