import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@llml/ui/components/ui/accordion';
import { PlusIcon } from 'lucide-react';

const CONTENT = [
  {
    title: 'What is LLML?',
    value: 'what-is-llml',
    content:
      'LLML is a next-generation AI chatbot service that combines powerful language models with URL crawling capabilities. Our service allows you to interact with AI while giving it context from web pages, enabling more informed and accurate responses.',
  },
  {
    title: 'What are the usage limits?',
    value: 'usage-limits',
    content:
      'Free tier users get 5 URL crawling requests per minute and up to 100 messages per month, with access to free models and up to five Library Projects. Pro users enjoy 100 requests per minute, 1,500 messages monthly, access to all models, and unlimited Library Projects.',
  },
  {
    title: 'Can I use my own LLM API key?',
    value: 'custom-api-key',
    content:
      'Yes, Pro plan subscribers can bring their own LLM API key. This feature gives you more flexibility and control over your AI model usage while still benefiting from our URL crawling and chat infrastructure.',
  },
  {
    title: 'What is a Library Project?',
    value: 'library-project',
    content:
      'A Library Project is a collection of crawled URLs and chat conversations that share a common context. Free users can create up to five Library Projects, while Pro users get unlimited projects to organize their different use cases and topics.',
  },
  {
    title: 'How does the pricing work?',
    value: 'pricing-details',
    content:
      'We offer two plans: Free and Pro. The Pro plan is $10/month when billed monthly, or $100/year when billed annually, saving you two months of subscription. Both plans include chat history memory, while Pro users also get priority support.',
  },
];

export function Faq() {
  return (
    <div className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-12">
          <div className="py-0 text-left md:py-4">
            <h2 className="mb-4 text-2xl font-medium text-zinc-900 dark:text-white">
              FAQs
            </h2>
            <p className="text-base text-zinc-500 dark:text-zinc-400">
              Here are some of the most common questions we receive from our
              users.
            </p>
          </div>
          <div className="col-span-2 border-t border-zinc-200 px-3 dark:border-zinc-700 sm:px-0 md:border-none">
            <Accordion
              type="single"
              collapsible
              className="flex w-full flex-col divide-y divide-zinc-200 dark:divide-zinc-700"
            >
              {CONTENT.map((item) => (
                <AccordionItem
                  value={item.value}
                  className="py-4"
                  key={item.value}
                >
                  <AccordionTrigger className="w-full text-left text-zinc-950 dark:text-zinc-50">
                    <div className="flex items-center space-x-3">
                      <PlusIcon className="h-4 w-4 text-black transition-transform duration-200 group-data-[expanded]:rotate-45 dark:text-white" />
                      <div>{item.title}</div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <p className="pt-2 text-zinc-500 dark:text-zinc-400">
                      {item.content}
                    </p>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </div>
    </div>
  );
}
