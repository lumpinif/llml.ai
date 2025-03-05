export type Message =
  | { success: string }
  | { error: string; error_description?: string }
  | { message: string }
  | { warning: string };

export function FormMessage({ message }: { message: Message }) {
  return (
    <div className="flex w-full max-w-md flex-col gap-2 text-sm">
      {'success' in message && (
        <div className="border-green-600 border-l-2 px-4 text-green-600">
          {message.success}
        </div>
      )}
      {'error' in message && (
        <div className="border-red-600 border-l-2 px-4 text-red-600">
          {message.error}
          {message.error_description && (
            <span className="text-red-600">. {message.error_description}</span>
          )}
        </div>
      )}
      {'warning' in message && (
        <div className="border-yellow-600 border-l-2 px-4 text-yellow-600">
          {message.warning}
        </div>
      )}
      {'message' in message && (
        <div className="border-foreground border-l-2 px-4 text-foreground">
          {message.message}
        </div>
      )}
    </div>
  );
}
