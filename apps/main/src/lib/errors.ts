import { Cookies } from '@/config';
import { RateLimitError } from '@llml/kv/types';
import { toast } from '@llml/ui/components/toast';
import { z } from 'zod';

export function getErrorMessage(err: unknown) {
  if (err instanceof z.ZodError) {
    const errors = err.issues.map((issue) => {
      return issue.message;
    });
    return errors.join('\n');
  }

  if (err instanceof Error) {
    return err.message;
  }

  return 'Something went wrong. Please try again later.';
}

export function showErrorToast(err: unknown) {
  const errorMessage = getErrorMessage(err);
  return toast({
    status: 'error',
    title: 'Error',
    description: errorMessage,
  });
}

export function catchError(err: unknown) {
  return {
    data: null,
    error: getErrorMessage(err),
  };
}

export function isRateLimitError(error?: Error): boolean {
  if (!error) {
    return false;
  }

  // Check if it's a direct instance of RateLimitError
  if (
    error instanceof RateLimitError ||
    (error instanceof Error &&
      'code' in error &&
      error.code === Cookies.RATE_LIMIT_ERROR)
  ) {
    return true;
  }

  // Check if the error message contains a stringified JSON with code: 'RATE_LIMIT_ERROR'
  if (error.message?.includes(Cookies.RATE_LIMIT_ERROR)) {
    try {
      const parsedError = JSON.parse(error.message);
      if (parsedError.code === Cookies.RATE_LIMIT_ERROR) {
        return true;
      }
    } catch (e) {
      // If parsing fails, continue with other checks
    }
  }

  return false;
}

export class UsageLimitError extends Error {
  code: string;
  constructor(message: string) {
    super(message);
    this.code = Cookies.USAGE_LIMIT_ERROR;
  }
}

export class FileUploadLimitError extends Error {
  code: string;
  constructor(message: string) {
    super(message);
    this.code = Cookies.FILE_UPLOAD_LIMIT_ERROR;
  }
}

export function isUsageLimitError(error?: Error): boolean {
  if (!error) {
    return false;
  }

  // Check if it's a direct instance of UsageLimitError
  if (
    error instanceof UsageLimitError ||
    (error instanceof Error &&
      'code' in error &&
      error.code === Cookies.USAGE_LIMIT_ERROR)
  ) {
    return true;
  }

  // Check if the error message contains a stringified JSON with code: 'USAGE_LIMIT_ERROR'
  if (error.message?.includes(Cookies.USAGE_LIMIT_ERROR)) {
    try {
      const parsedError = JSON.parse(error.message);
      if (parsedError.code === Cookies.USAGE_LIMIT_ERROR) {
        return true;
      }
    } catch (e) {
      // If parsing fails, continue with other checks
    }
  }

  // Check if it's a direct instance of FileUploadLimitError
  if (
    error instanceof FileUploadLimitError ||
    (error instanceof Error &&
      'code' in error &&
      error.code === Cookies.FILE_UPLOAD_LIMIT_ERROR)
  ) {
    return true;
  }

  // Check if the error message contains a stringified JSON with code: 'FILE_UPLOAD_LIMIT_ERROR'
  if (error.message?.includes(Cookies.FILE_UPLOAD_LIMIT_ERROR)) {
    try {
      const parsedError = JSON.parse(error.message);
      if (parsedError.code === Cookies.FILE_UPLOAD_LIMIT_ERROR) {
        return true;
      }
    } catch (e) {
      // If parsing fails, continue with other checks
    }
  }

  // Check for other usage limit related messages
  return (
    error.message.includes('You must log in to use this advanced model.') ||
    error.message.includes('Daily Pro model message limit reached.') ||
    error.message.includes('Daily message limit reached.') ||
    error.message.includes('Free users cannot use Pro models.') ||
    error.message.includes('Monthly llml-read limit reached.') ||
    error.message.includes('Monthly llml-links limit reached.')
  );
}
