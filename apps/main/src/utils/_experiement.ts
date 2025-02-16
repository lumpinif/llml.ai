// // types.ts
// type HandleResponseMessagesProps = {
//     messages: Array<Message>;
//     responseMessages: Array<ResponseMessage>;
//     sanitizeToolCalls?: boolean;
//     usage?: LanguageModelUsage;
//     finishReason?: LanguageModelV1FinishReason;
//   };

//   type ProcessedMessageResult = {
//     messages: Message[];
//     lastMessage: Message | undefined;
//   };

//   type StoreMessagesProps = {
//     messages: Message[];
//     conversationId: string;
//     usage?: LanguageModelUsage;
//     finishReason?: LanguageModelV1FinishReason;
//   };

//   // message-processor.ts
//   function handleResponseMessages({
//     messages,
//     responseMessages,
//     sanitizeToolCalls = true,
//     usage,
//     finishReason,
//   }: HandleResponseMessagesProps): ProcessedMessageResult {
//     const clonedMessages = structuredClone(messages);
//     let lastMessage: Message | undefined;

//     for (const message of responseMessages) {
//       switch (message.role) {
//         case 'assistant': {
//           const assistantMessage: Message = {
//             id: message.id,
//             role: 'assistant',
//             content: '',
//             createdAt: new Date(),
//             parts: []
//           };

//           if (Array.isArray(message.content)) {
//             for (const part of message.content) {
//               switch (part.type) {
//                 case 'text':
//                   assistantMessage.content += part.text;
//                   assistantMessage.parts.push({
//                     type: 'text',
//                     text: part.text
//                   });
//                   break;

//                 case 'tool-call':
//                   if (sanitizeToolCalls && (!part.name || !part.toolCallId)) {
//                     continue;
//                   }

//                   assistantMessage.parts.push({
//                     type: 'tool-invocation',
//                     toolInvocation: {
//                       state: 'call',
//                       toolCallId: part.toolCallId,
//                       name: part.name,
//                       parameters: part.parameters
//                     }
//                   });
//                   break;
//               }
//             }
//           } else {
//             assistantMessage.content = message.content;
//             assistantMessage.parts.push({
//               type: 'text',
//               text: message.content
//             });
//           }

//           clonedMessages.push(assistantMessage);
//           lastMessage = assistantMessage;
//           break;
//         }

//         case 'tool': {
//           if (!lastMessage || lastMessage.role !== 'assistant') {
//             throw new Error('Tool result must follow an assistant message');
//           }

//           for (const contentPart of message.content) {
//             if (contentPart.type !== 'tool-result') continue;

//             const toolInvocationPartIndex = lastMessage.parts.findIndex(
//               (part): part is ToolInvocationUIPart =>
//                 part.type === 'tool-invocation' &&
//                 part.toolInvocation.toolCallId === contentPart.toolCallId
//             );

//             if (toolInvocationPartIndex === -1) continue;

//             lastMessage.parts[toolInvocationPartIndex] = {
//               type: 'tool-invocation',
//               toolInvocation: {
//                 ...lastMessage.parts[toolInvocationPartIndex].toolInvocation,
//                 state: 'result' as const,
//                 result: contentPart.result
//               }
//             };
//           }
//           break;
//         }
//       }
//     }

//     return { messages: clonedMessages, lastMessage };
//   }

//   // message-storage.ts
//   async function storeMessages({
//     messages,
//     conversationId,
//     usage,
//     finishReason,
//   }: StoreMessagesProps) {
//     const messagesToStore = messages.map((msg, index) => ({
//       id: msg.id,
//       conversation_id: conversationId,
//       role: msg.role,
//       content: msg.content,
//       parts: msg.parts,
//       sequence_number: index,
//       metadata: {
//         usage: index === messages.length - 1 ? usage : undefined,
//         finishReason: index === messages.length - 1 ? finishReason : undefined,
//       },
//       created_at: msg.createdAt
//     }));

//     const { data, error } = await supabase
//       .from('messages')
//       .insert(messagesToStore)
//       .select();

//     if (error) {
//       throw new Error(`Failed to store messages: ${error.message}`);
//     }

//     return data;
//   }

//   // Usage in route.ts
//   export async function POST(req: Request) {
//     try {
//       const response = await streamText({
//         // ... other options ...
//         onFinish: async ({ finishReason, usage, response }) => {
//           // Process messages
//           const { messages, lastMessage } = handleResponseMessages({
//             messages: existingMessages,
//             responseMessages: response.messages,
//             sanitizeToolCalls: true,
//             usage,
//             finishReason
//           });

//           // Store processed messages
//           const storedMessages = await storeMessages({
//             messages,
//             conversationId: currentConversationId,
//             usage,
//             finishReason
//           });

//           // Optional: Emit update event
//           await emitChatUpdate({
//             conversationId: currentConversationId,
//             messages: storedMessages
//           });
//         }
//       });

//       return response;
//     } catch (error) {
//       // Error handling
//       console.error('Chat processing error:', error);
//       throw error;
//     }
//   }

//   // Optional: Message retrieval utilities
//   const messageQueries = {
//     async getMessagesWithPendingToolCalls(conversationId: string) {
//       const { data, error } = await supabase
//         .from('messages')
//         .select()
//         .eq('conversation_id', conversationId)
//         .contains('parts', [{
//           type: 'tool-invocation',
//           toolInvocation: { state: 'call' }
//         }])
//         .order('sequence_number');

//       if (error) throw error;
//       return data;
//     },

//     async getConversationMessages(conversationId: string) {
//       const { data, error } = await supabase
//         .from('messages')
//         .select()
//         .eq('conversation_id', conversationId)
//         .order('sequence_number');

//       if (error) throw error;
//       return data;
//     }
//   };

//   // Error handling wrapper
//   async function withErrorHandling<T>(
//     operation: () => Promise<T>,
//     errorContext: string
//   ): Promise<T> {
//     try {
//       return await operation();
//     } catch (error) {
//       console.error(`Error in ${errorContext}:`, error);
//       throw new Error(`Failed to ${errorContext}: ${error.message}`);
//     }
//   }

//   // Batch processing utility
//   async function storeBatchedMessages(
//     messages: Message[],
//     conversationId: string,
//     batchSize = 100
//   ) {
//     const batches = [];
//     for (let i = 0; i < messages.length; i += batchSize) {
//       batches.push(messages.slice(i, i + batchSize));
//     }

//     return await Promise.all(
//       batches.map((batch, batchIndex) =>
//         storeMessages({
//           messages: batch,
//           conversationId,
//           // Only include usage/finishReason in last batch
//           usage: batchIndex === batches.length - 1 ? usage : undefined,
//           finishReason: batchIndex === batches.length - 1 ? finishReason : undefined
//         })
//       )
//     );
//   }
