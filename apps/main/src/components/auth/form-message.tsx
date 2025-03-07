export type AuthFormMessage =
  | { success: string }
  | { error: string; error_description?: string }
  | { message: string }
  | { warning: string }
  | { redirect_to?: string };

export function FormMessage({
  message,
}: { message: Partial<AuthFormMessage> }) {
  // Helper function to decode URL-encoded strings
  const decodeIfEncoded = (str: string): string => {
    try {
      return decodeURIComponent(str);
    } catch (e) {
      return str;
    }
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-2 text-sm">
      {'success' in message && message.success && (
        <div className="border-green-600 border-l-2 px-4 text-green-600">
          {decodeIfEncoded(message.success)}
        </div>
      )}
      {'error' in message && message.error && (
        <div className="border-red-600 border-l-2 px-4 text-red-600">
          {decodeIfEncoded(message.error)}
          {message.error_description && (
            <span className="text-red-600">
              . {decodeIfEncoded(message.error_description)}
            </span>
          )}
        </div>
      )}
      {'warning' in message && message.warning && (
        <div className="border-yellow-600 border-l-2 px-4 text-yellow-600">
          {decodeIfEncoded(message.warning)}
        </div>
      )}
      {'message' in message && message.message && (
        <div className="border-foreground border-l-2 px-4 text-foreground">
          {decodeIfEncoded(message.message)}
        </div>
      )}
    </div>
  );
}
