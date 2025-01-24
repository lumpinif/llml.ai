import { createIdGenerator } from 'ai';

export const generateUserId = createIdGenerator({
  prefix: 'user',
  separator: '_',
});

export const generateClientMessageId = createIdGenerator({
  prefix: 'msgc',
  separator: '_',
  size: 16,
});

export const generateServerMessageId = createIdGenerator({
  prefix: 'msgs',
  separator: '_',
  size: 16,
});
