import type { GoogleGenerativeAIProviderOptions } from '@ai-sdk/google';
import { Claude, Gemini, OpenAI } from '@llml/ui/components/icons';
import type { JSONValue, LanguageModelV1 } from 'ai';
import { openproviders } from './openproviders';
import type { Providers, SupportedModel } from './openproviders/types';

export const DEFAULT_MODEL: SupportedModel = 'gemini-2.0-flash-001';

export type ModelBase = {
  id: string;
  name: string;
  available?: boolean;
  description?: string;
  // Temporary type definition according to ai-sdk/google docs, check ai-sdk later
  provider_options?: Record<string, Record<string, JSONValue>>;
  features?: {
    id: 'reasoning' | 'file-upload' | 'tool-use';
    enabled: boolean;
  }[];
  context?: {
    max_tokens: string;
    words_length: string;
    pages_length: string;
  };
  metrics?: {
    speed: number;
    intelligence: number;
  };
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
};

export type LLMV1 = ModelBase & {
  provider: Providers;
  api_sdk: LanguageModelV1;
};

export type OpenrouterModel = ModelBase & {
  provider: 'openrouter';
  api_sdk: string;
};

export type Model = LLMV1 | OpenrouterModel;

export const MODELS_FREE: readonly Model[] = [
  // {
  //   id: 'deepseek-r1',
  //   name: 'DeepSeek R1',
  //   provider: 'openrouter',
  //   features: [
  //     {
  //       id: 'file-upload',
  //       enabled: true,
  //     },
  //   ],
  //   api_sdk: 'deepseek/deepseek-r1:free', // this is a special case for openrouter
  //   description:
  //     'A reasoning-first model trained with reinforcement learning, built for math, code, and complex problem solving',
  //   icon: DeepSeek,
  // },
  {
    id: 'gemini-2.0-flash-001',
    name: 'Gemini 2.0 Flash',
    provider: 'google',
    features: [
      {
        id: 'file-upload',
        enabled: true,
      },
      {
        id: 'tool-use',
        enabled: true,
      },
    ],
    context: {
      max_tokens: '1M',
      words_length: '750k',
      pages_length: '2500',
    },
    metrics: {
      speed: 3,
      intelligence: 3,
    },
    api_sdk: openproviders('gemini-2.0-flash-001'),
    description: 'Fast and cost-efficient with streaming and real-time output.',
    icon: Gemini,
  },
  {
    id: 'gemini-2.5-flash-preview-04-17',
    name: 'Gemini 2.5 Flash',
    provider: 'google',
    features: [
      {
        id: 'reasoning',
        enabled: false,
      },
      {
        id: 'file-upload',
        enabled: true,
      },
      {
        id: 'tool-use',
        enabled: true,
      },
    ],
    context: {
      max_tokens: '1M',
      words_length: '750k',
      pages_length: '2500',
    },
    metrics: {
      speed: 3,
      intelligence: 4,
    },
    api_sdk: openproviders('gemini-2.5-flash-preview-04-17'),
    provider_options: {
      google: {
        thinkingConfig: {
          thinkingBudget: 0,
        },
      } satisfies GoogleGenerativeAIProviderOptions,
    },
    description:
      'Google latest and best model in terms of price-performance, offering well-rounded capabilities.',
    icon: Gemini,
  },
  {
    id: 'gpt-4.1-mini',
    name: 'GPT-4.1 Mini',
    provider: 'openai',
    features: [
      {
        id: 'file-upload',
        enabled: true,
      },
      {
        id: 'tool-use',
        enabled: true,
      },
    ],
    context: {
      max_tokens: '1M',
      words_length: '750k',
      pages_length: '2500',
    },
    metrics: {
      speed: 3,
      intelligence: 4,
    },

    api_sdk: openproviders('gpt-4.1-mini'),
    description:
      'Fast and smart — a great balance for most tasks. Outperforms GPT‑4o mini.',
    icon: OpenAI,
  },
  {
    id: 'gpt-4.1-nano',
    name: 'GPT-4.1 Nano',
    provider: 'openai',
    features: [
      {
        id: 'file-upload',
        enabled: true,
      },
      {
        id: 'tool-use',
        enabled: true,
      },
    ],
    context: {
      max_tokens: '1M',
      words_length: '750k',
      pages_length: '2500',
    },
    metrics: {
      speed: 4,
      intelligence: 3,
    },
    api_sdk: openproviders('gpt-4.1-nano'),
    description:
      'Ultra fast and cheap. Ideal for simple tasks, summaries, or classification.',
    icon: OpenAI,
  },
];

export const MODELS_PRO: readonly Model[] = [
  //TODO: CHECK AI-SDK TO SEE HOW TO SHOWING THINKING IN THE RESPONSE
  {
    id: 'gemini-2.5-flash-preview-04-17-thinking',
    name: 'Gemini 2.5 Flash (Thinking)',
    provider: 'google',
    features: [
      {
        id: 'reasoning',
        enabled: true,
      },
      {
        id: 'file-upload',
        enabled: true,
      },
      {
        id: 'tool-use',
        enabled: true,
      },
    ],
    context: {
      max_tokens: '1M',
      words_length: '750k',
      pages_length: '2500',
    },
    metrics: {
      speed: 3,
      intelligence: 4,
    },
    api_sdk: openproviders('gemini-2.5-flash-preview-04-17'),
    provider_options: {
      google: {
        thinkingConfig: {
          thinkingBudget: 2048,
        },
      } satisfies GoogleGenerativeAIProviderOptions,
    },
    description:
      'Google latest and best model in terms of price-performance, offering well-rounded capabilities.',
    icon: Gemini,
  },
  {
    id: 'gemini-2.5-pro-preview-03-25',
    name: 'Gemini 2.5 Pro',
    provider: 'google',
    features: [
      {
        id: 'file-upload',
        enabled: true,
      },
      {
        id: 'tool-use',
        enabled: true,
      },
    ],
    context: {
      max_tokens: '1M',
      words_length: '750k',
      pages_length: '2500',
    },
    metrics: {
      speed: 3,
      intelligence: 5,
    },
    api_sdk: openproviders('gemini-2.5-pro-exp-03-25'),
    description: 'Advanced reasoning, coding, and multimodal understanding.',
    icon: Gemini,
  },
  {
    id: 'gpt-4.1',
    name: 'GPT-4.1',
    provider: 'openai',
    features: [
      {
        id: 'file-upload',
        enabled: true,
      },
      {
        id: 'tool-use',
        enabled: true,
      },
    ],
    context: {
      max_tokens: '1M',
      words_length: '750k',
      pages_length: '2500',
    },
    metrics: {
      speed: 2,
      intelligence: 4,
    },
    api_sdk: openproviders('gpt-4.1'),
    description:
      'OpenAI’s most powerful model. Excellent at coding, writing, and complex tasks.',
    icon: OpenAI,
  },
  {
    id: 'claude-3-7-sonnet-20250219',
    name: 'Claude 3.7 Sonnet',
    provider: 'openrouter',
    features: [
      {
        id: 'file-upload',
        enabled: true,
      },
      {
        id: 'tool-use',
        enabled: true,
      },
    ],
    context: {
      max_tokens: '200k',
      words_length: '150k',
      pages_length: '500',
    },
    metrics: {
      speed: 3,
      intelligence: 5,
    },
    api_sdk: 'anthropic/claude-3.7-sonnet',
    // api_sdk: openproviders('claude-3-7-sonnet-20250219'),
    description:
      'Anthropic’s most intelligent model. Excels at step-by-step reasoning and complex tasks.',
    icon: Claude,
  },
  {
    id: 'claude-3-5-sonnet-20241022',
    name: 'Claude 3.5 Sonnet',
    // provider: 'anthropic',
    provider: 'openrouter',
    features: [
      {
        id: 'file-upload',
        enabled: true,
      },
      {
        id: 'tool-use',
        enabled: true,
      },
    ],
    context: {
      max_tokens: '200k',
      words_length: '150k',
      pages_length: '500',
    },
    metrics: {
      speed: 2,
      intelligence: 4,
    },
    api_sdk: 'anthropic/claude-3.5-sonnet',
    // api_sdk: openproviders('claude-3-5-haiku-20241022'),
    description:
      'The previous Anthropic’s most intelligent model. Excels at complex tasks.',
    icon: Claude,
  },
  {
    id: 'claude-3-5-haiku-20241022',
    name: 'Claude 3.5 Haiku',
    // provider: 'anthropic',
    provider: 'openrouter',
    features: [
      {
        id: 'file-upload',
        enabled: true,
      },
      {
        id: 'tool-use',
        enabled: true,
      },
    ],
    context: {
      max_tokens: '200k',
      words_length: '150k',
      pages_length: '500',
    },
    metrics: {
      speed: 2,
      intelligence: 2,
    },
    api_sdk: 'anthropic/claude-3.5-haiku',
    // api_sdk: openproviders('claude-3-5-haiku-20241022'),
    description:
      'Fastest and most cost-effective Claude model. Ideal for quick, everyday tasks.',
    icon: Claude,
  },
  {
    id: 'claude-3-opus-20240229',
    name: 'Claude 3 Opus',
    // provider: 'anthropic',
    provider: 'openrouter',
    features: [
      {
        id: 'file-upload',
        enabled: true,
      },
    ],
    context: {
      max_tokens: '200k',
      words_length: '150k',
      pages_length: '500',
    },
    metrics: {
      speed: 2,
      intelligence: 2,
    },
    api_sdk: 'anthropic/claude-3-opus',
    // api_sdk: openproviders('claude-3-opus-20240229'),
    description:
      'Anthropic’s most powerful model for highly complex reasoning and generation tasks.',
    icon: Claude,
  },
];

export const MODELS_OPTIONS = [...MODELS_FREE, ...MODELS_PRO] as Model[];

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

export function isSupportedModel(modelId: string): boolean {
  return MODELS_OPTIONS.some((m) => m.id === modelId);
}

export function isProModel(modelId: SupportedModel): boolean {
  return MODELS_PRO.some((m) => m.id === modelId);
}

export function isFreeModel(modelId: SupportedModel): boolean {
  return MODELS_FREE.some((m) => m.id === modelId);
}

/* DEPRECATED LEGACY */
/* const deepseek = createDeepSeek({
  apiKey: process.env.DEEPSEEK_API_KEY ?? '',
});

const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY ?? '',
}); */

/* export type Models = {
  id: string;
  label: string;
  apiIdentifier: string;
  available?: boolean;
  description: string;
};

// Define your models here.
export const models: readonly Models[] = [
  {
    id: 'gemini-2.5-pro-exp-03-25',
    label: 'Gemini 2.5 Pro',
    apiIdentifier: 'gemini-2.5-pro-exp-03-25',
    description: 'For complex, multi-step tasks',
  },
  {
    id: 'gemini-2.0-flash-001',
    label: 'Gemini 2.0 Flash',
    apiIdentifier: 'gemini-2.0-flash-001',
    description: 'Fast, lightweight and powerful model for quick tasks',
  },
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
] as const; 
 */
/* export const customModel = (apiIdentifier: string) => {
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

  if (apiIdentifier.startsWith('gemini-2.5-pro-exp-03-25')) {
    return wrapLanguageModel({
      model: google('gemini-2.5-pro-exp-03-25'),
      middleware: customMiddleware,
    });
  }

  if (apiIdentifier.startsWith('gemini-2.0-flash-001')) {
    return wrapLanguageModel({
      model: google('gemini-2.0-flash-001'),
      middleware: customMiddleware,
    });
  }

  // Use appropriate provider based on model identifier
  const model = apiIdentifier.startsWith('deepseek-')
    ? deepseek(apiIdentifier)
    : openai(apiIdentifier);

  return wrapLanguageModel({
    model,
    middleware: customMiddleware,
  });
}; */
