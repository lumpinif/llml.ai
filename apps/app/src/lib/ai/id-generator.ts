import { createIdGenerator } from 'ai';

export function generateChatId() {
  return createIdGenerator({})();
}

export function generateMessageId() {
  return createIdGenerator({
    prefix: 'msgs',
    size: 16,
  })();
}
