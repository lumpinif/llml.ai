import { createDeepSeek } from '@ai-sdk/deepseek';
// import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { groq } from '@ai-sdk/groq';
import { openai } from '@ai-sdk/openai';
import { extractReasoningMiddleware, wrapLanguageModel } from 'ai';
import { customMiddleware } from './custom-middleware';

const deepseek = createDeepSeek({
  apiKey: process.env.DEEPSEEK_API_KEY ?? '',
});

// const google = createGoogleGenerativeAI({
//   apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY ?? '',
// });

// simplify this later with registry
export const customModel = (apiIdentifier: string) => {
  if (apiIdentifier.startsWith('deepseek-deepseek-r1-distill')) {
    return wrapLanguageModel({
      model: groq('deepseek-r1-distill-llama-70b'),
      middleware: extractReasoningMiddleware({ tagName: 'think' }),
    });
  }

  if (apiIdentifier.startsWith('llama3-70b-8192')) {
    return wrapLanguageModel({
      model: groq('llama3-70b-8192'),
      middleware: customMiddleware,
    });
  }

  /* Gemini 2.5 Pro */
  // if (apiIdentifier.startsWith('gemini-2.5-pro-exp-03-25')) {
  //   return wrapLanguageModel({
  //     model: google('gemini-2.5-pro-exp-03-25'),
  //     middleware: customMiddleware,
  //   });
  // }

  /* Gemini 2.0 Flash */
  // if (apiIdentifier.startsWith('gemini-2.0-flash-001')) {
  //   return wrapLanguageModel({
  //     model: google('gemini-2.0-flash-001'),
  //     middleware: customMiddleware,
  //   });
  // }

  // Use appropriate provider based on model identifier
  const model = apiIdentifier.startsWith('deepseek-')
    ? deepseek(apiIdentifier)
    : openai(apiIdentifier);

  return wrapLanguageModel({
    model,
    middleware: customMiddleware,
  });
};

export type Model = {
  id: string;
  label: string;
  apiIdentifier: string;
  description: string;
};

// Define your models here.
export const models: readonly Model[] = [
  // {
  //   id: 'gemini-2.5-pro-exp-03-25',
  //   label: 'Gemini 2.5 Pro',
  //   apiIdentifier: 'gemini-2.5-pro-exp-03-25',
  //   description: 'For complex, multi-step tasks',
  // },
  // {
  //   id: 'gemini-2.0-flash-001',
  //   label: 'Gemini 2.0 Flash',
  //   apiIdentifier: 'gemini-2.0-flash-001',
  //   description: 'Fast, lightweight and powerful model for quick tasks',
  // },
  {
    id: 'gpt-4o-mini',
    label: 'GPT 4o mini',
    apiIdentifier: 'gpt-4o-mini',
    description: 'Small model for fast, lightweight tasks',
  },
  {
    id: 'gpt-4o',
    label: 'GPT 4o',
    apiIdentifier: 'gpt-4o',
    description: 'For complex, multi-step tasks',
  },
  // {
  //   id: 'deepseek-r1-distill-llama-70b',
  //   label: 'DeepSeek-R1-Distill-Llama-70B',
  //   apiIdentifier: 'deepseek-r1-distill-llama-70b',
  //   description: 'DeepSeek-R1-Distill-Llama-70B',
  // },
  // {
  //   id: 'llama3-70b-8192',
  //   label: 'Llama3-70b-8192',
  //   apiIdentifier: 'llama3-70b-8192',
  //   description: 'Llama3-70b-8192',
  // },
  // {
  //   id: 'deepseek-chat',
  //   label: 'DeepSeek-V3',
  //   apiIdentifier: 'deepseek-chat',
  //   description: 'DeepSeek-V3 from DeepSeek',
  // },
  // {
  //   id: 'deepseek-reasoner',
  //   label: 'DeepSeek-R1',
  //   apiIdentifier: 'deepseek-reasoner',
  //   description: 'DeepSeek-R1 from DeepSeek',
  // },
] as const;

export const DEFAULT_MODEL_NAME: string = 'gemini-2.0-flash-001';

export function isToolCallSupported(model?: Model) {
  if (!model) return false;

  // Models that don't support tool calling
  const unsupportedModels = [
    'deepseek-r1-distill-llama-70b',
    'deepseek-chat',
    'deepseek-coder',
    'ollama:llama2',
    'ollama:codellama',
    'ollama:mistral',
  ];

  return !unsupportedModels.includes(model.id);
}
