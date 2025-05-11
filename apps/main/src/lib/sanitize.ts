// import type { Message } from 'ai';
// import createDOMPurify from 'dompurify';
// import { JSDOM } from 'jsdom';

// const window = new JSDOM('').window;
// const DOMPurify = createDOMPurify(window);

// export function sanitizeUserInput(input: Message[]): Message[] {
//   return input.map((message) => ({
//     ...message,
//     content: DOMPurify.sanitize(message.content),
//     parts: message.parts?.map((part) => ({
//       ...part,
//       text: part.type === 'text' ? DOMPurify.sanitize(part.text),
//     })),
//   }));
// }
