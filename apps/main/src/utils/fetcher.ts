'server-only';

import type {
  LinksOptions,
  LinksPostResponse,
  ReadOptions,
  ReadPostResponse,
} from '@llml-browser/types';

const API_BASE_URL = process.env.LLML_API_URL || 'https://api.llml.ai';

interface ApplicationError extends Error {
  info: string;
  status: number;
}

export const fetcher = async (url: string) => {
  const res = await fetch(url);

  if (!res.ok) {
    const error = new Error(
      'An error occurred while fetching the data.',
    ) as ApplicationError;

    error.info = await res.json();
    error.status = res.status;

    throw error;
  }

  return res.json();
};

interface llmlFetcherBase {
  endpoint: 'read' | 'links';
}

interface llmlFetcherReadOptions extends llmlFetcherBase {
  endpoint: 'read';
  readOptions: ReadOptions;
  linksOptions?: undefined;
}

interface llmlFetcherLinksOptions extends llmlFetcherBase {
  endpoint: 'links';
  linksOptions: LinksOptions;
  readOptions?: undefined;
}

type llmlFetcherOptions = llmlFetcherReadOptions | llmlFetcherLinksOptions;

export async function llmlFetcher<
  T extends LinksPostResponse | ReadPostResponse,
>({ endpoint, readOptions, linksOptions }: llmlFetcherOptions): Promise<T> {
  const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-llml-frontend-secret': process.env.LLML_APP_SECRET as string,
    },
    body: JSON.stringify(readOptions || linksOptions),
  });

  const result = (await response.json()) as T;
  if (result && typeof result === 'object' && !result.success) {
    throw new Error(result.error);
  }

  return result;
}
