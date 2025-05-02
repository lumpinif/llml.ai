import { toast } from 'sonner';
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
  return toast.error(errorMessage);
}

export function catchError(err: unknown) {
  return {
    data: null,
    error: getErrorMessage(err),
  };
}

export class UsageLimitError extends Error {
  code: string;
  constructor(message: string) {
    super(message);
    this.code = 'DAILY_MESSAGE_LIMIT_REACHED';
  }
}

export function isUsageLimitError(error: Error): boolean {
  return (
    (error instanceof UsageLimitError &&
      error.code === 'DAILY_MESSAGE_LIMIT_REACHED') ||
    error.message.includes('You must log in to use this advanced model.') ||
    error.message.includes('Daily Pro model message limit reached.') ||
    error.message.includes('Daily message limit reached.') ||
    error.message.includes('Free users cannot use Pro models.')
  );
}
