import { AuroraText } from '@llml/ui/components/aurora-text';

import { FooterLinks, FooterText } from '../footer/footer';
import { TabsTransitionPanel } from './tabs-transition-panel';

export function IntroHero({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col justify-between">
      <div className="mt-20 lg:mt-28">
        <div className="mx-auto max-w-2xl px-4 2xl:max-w-4xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <h1 className="font-bold text-4xl tracking-tighter md:text-5xl lg:text-6xl">
              Paste <AuroraText className="mt-4 pr-2 pb-4">Any Link</AuroraText>{' '}
              and chat Like a Pro 🚀
            </h1>
            <p className="mt-8 text-pretty text-lg text-muted-foreground">
              Get LLM-ready data from any website. Feed it to your Code editor
              like Cursor and Windsurf. No more copy-pasting chunks of text.
              Just drop a link and start chatting!
            </p>
          </div>
          <TabsTransitionPanel>{children}</TabsTransitionPanel>
        </div>
      </div>
      <div className="mx-auto mb-4 flex w-full max-w-2xl justify-between px-4 2xl:max-w-4xl">
        <FooterLinks />
        <FooterText />
      </div>
    </div>
  );
}
