import { Chat } from '@/components/chat/chat';
import { getSelectedModel } from '@/lib/ai/cookies';
import { generateUUID } from '@/lib/ai/id-generator';

import { getUserProfileCached } from '@llml/supabase/queries';

import { GlowEffect } from '@llml/ui/components/glow-effect';
import { Sparkles } from 'lucide-react';
import Link from 'next/link';

export const metadata = {
  title: 'llml.ai main page',
};

export default async function MainPage() {
  const chatId = generateUUID();
  const user_profile = await getUserProfileCached();
  const selectedModelId = await getSelectedModel();

  return (
    <div className="flex h-full flex-col justify-between">
      <Chat
        key={chatId}
        chatId={chatId}
        user_id={user_profile?.id}
        selectedModelId={selectedModelId}
        // initialMessages={temporaryMessages}
      />
      {/* <RainbowButton
        href="/pricing"
        className="mx-auto"
        // className="text-foreground border-foreground/60 mx-auto mb-4 rounded-full border px-4 py-2 text-xs shadow-sm transition-all duration-300 ease-out hover:border-foreground/40 hover:text-primary hover:shadow-lg"
      >
        Upgrade
      </RainbowButton> */}
      <div className="flex items-center justify-center pb-1 transition-all duration-300 ease-out hover:pb-2">
        <div className="relative">
          <GlowEffect
            colors={['#FF5733', '#33FF57', '#3357FF', '#F1C40F']}
            mode="colorShift"
            blur="strong"
            duration={8}
            scale={0.65}
            className="rounded-full"
          />
          <Link
            href={'/pricing'}
            className="relative inline-flex items-center gap-1 rounded-full bg-transparent px-5 py-1.5 font-medium text-sm outline-none transition-all duration-300 ease-out hover:bg-background-subtle hover:px-6 hover:text-foreground dark:text-foreground"
          >
            <Sparkles className="mr-1 size-4" />
            Upgrade
          </Link>
        </div>
      </div>
    </div>
  );
}
