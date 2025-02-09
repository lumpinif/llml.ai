import type { CoreMessage, JSONValue } from 'ai';

// ExtendedCoreMessage for saveing annotations or other JSONValue content
export type ExtendedCoreMessage = Omit<CoreMessage, 'role' | 'content'> & {
  role: CoreMessage['role'] | 'data';
  content: CoreMessage['content'] | JSONValue;
};
