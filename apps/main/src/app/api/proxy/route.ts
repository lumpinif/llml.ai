import { type NextRequest, NextResponse } from 'next/server';

//TODO: HANDLE THE DOM PURIFY PROBLEM MAYBE

/**
 * Route handler to check if a URL allows iframe embedding
 * This acts as a CORS proxy to check X-Frame-Options headers
 * Also retrieves the raw HTML content when requested
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get('url');
  const includeHtml =
    request.nextUrl.searchParams.get('includeHtml') === 'true';

  if (!url) {
    return NextResponse.json(
      { error: 'URL parameter is required' },
      { status: 400 },
    );
  }

  try {
    // Make a GET request to get both headers and content if requested
    const response = await fetch(url, {
      method: includeHtml ? 'GET' : 'HEAD',
      headers: {
        'Content-Type': 'text/html',
      },
    });

    // Check for X-Frame-Options header
    const xFrameOptions = response.headers.get('X-Frame-Options');

    // If X-Frame-Options is set to DENY or SAMEORIGIN, iframe is not allowed
    const isIframeAllowed =
      !xFrameOptions ||
      !(
        xFrameOptions.toUpperCase() === 'DENY' ||
        xFrameOptions.toUpperCase() === 'SAMEORIGIN'
      );

    // Prepare the response object
    const responseData: {
      isIframeAllowed: boolean;
      headers: {
        xFrameOptions: string | null;
      };
      status: number;
      statusText: string;
      url: string;
      html?: string;
    } = {
      isIframeAllowed,
      headers: {
        xFrameOptions: xFrameOptions || null,
      },
      status: response.status,
      statusText: response.statusText,
      url: response.url,
    };

    // Add HTML content if requested
    if (includeHtml) {
      try {
        responseData.html = await response.text();
      } catch (htmlError) {
        // console.error('Error extracting HTML content:', htmlError);
      }
    }

    return NextResponse.json(responseData);
  } catch (error) {
    // console.error('Error checking iframe permissions:', error);
    return NextResponse.json(
      {
        error: 'Failed to check iframe permissions',
        isIframeAllowed: false,
      },
      { status: 500 },
    );
  }
}
