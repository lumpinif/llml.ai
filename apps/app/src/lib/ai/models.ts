import { openai } from '@ai-sdk/openai';
import { wrapLanguageModel } from 'ai';

import { createDeepSeek } from '@ai-sdk/deepseek';
import { customMiddleware } from './custom-middleware';

const deepseek = createDeepSeek({
  apiKey: process.env.DEEPSEEK_API_KEY ?? '',
});

export const customModel = (apiIdentifier: string) => {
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
  //   id: 'gpt-4o-mini',
  //   label: 'GPT 4o mini',
  //   apiIdentifier: 'gpt-4o-mini',
  //   description: 'Small model for fast, lightweight tasks',
  // },
  // {
  //   id: 'gpt-4o',
  //   label: 'GPT 4o',
  //   apiIdentifier: 'gpt-4o',
  //   description: 'For complex, multi-step tasks',
  // },
  {
    id: 'deepseek-chat',
    label: 'DeepSeek-V3',
    apiIdentifier: 'deepseek-chat',
    description: 'DeepSeek-V3 from DeepSeek',
  },
  {
    id: 'deepseek-reasoner',
    label: 'DeepSeek-R1',
    apiIdentifier: 'deepseek-reasoner',
    description: 'DeepSeek-R1 from DeepSeek',
  },
] as const;

export const DEFAULT_MODEL_NAME: string = 'deepseek-chat';
