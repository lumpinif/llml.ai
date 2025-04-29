import { Check, Copy, Globe, Loader2, LogOut } from 'lucide-react';
import Claude from './claude';
import DeepSeek from './deepseek';
import Gemini from './gemini';
import Grok from './grok';
import Mistral from './mistral';
import OpenAI from './openai';
import OpenRouter from './openrouter';

/* 
NOTE: You can use Icons like this in your app components: 
import { Icons } from "@llml/ui/components/icons";
*/

export const Icons = {
  SignOut: LogOut,
  Copy,
  Check,
  Loader: Loader2,
  Globe,
};

export { OpenAI, OpenRouter, Grok, Gemini, Mistral, DeepSeek, Claude };
