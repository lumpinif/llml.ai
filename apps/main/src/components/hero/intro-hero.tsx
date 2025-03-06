import { AuroraText } from '@llml/ui/components/aurora-text';
import { memo } from 'react';

// import { FooterLinks, FooterText } from '../footer/footer';
// import { TabsTransitionPanel } from './tabs-transition-panel';

export const IntroHero = memo(
  ({ children }: { children: React.ReactNode }) => (
    <div className="flex h-full flex-col justify-between px-4">
      <div className="size-full">
        <div className="mx-auto mt-[calc(26svh)] w-full max-w-2xl max-sm:mt-[calc(15svh)] md:mt-[calc(24svh)] 2xl:max-w-4xl">
          <div className="mb-4 max-w-2xl text-left md:mb-6 lg:mb-8">
            <h1 className="select-none font-semibold text-3xl tracking-tighter md:text-4xl lg:text-5xl">
              Which <AuroraText className="pr-2">Link</AuroraText>
              <span className="text-pretty text-muted-foreground">
                can I help you browse?
              </span>
            </h1>
            <p className="mt-4 text-pretty text-md text-muted-foreground tracking-tight md:text-lg">
              llml.ai makes LLMs browse the website link in realtime for you,
              and with chat
            </p>
          </div>
          {/* <TabsTransitionPanel> */}
          {children}
          {/* </TabsTransitionPanel> */}
        </div>
      </div>
      {/* <div className="mx-auto mb-4 flex w-full max-w-2xl justify-between px-4 max-sm:flex-col max-sm:gap-y-2 2xl:max-w-4xl">
        <FooterLinks />
        <FooterText />
      </div> */}
    </div>
  ),
  (prevProps, nextProps) => prevProps.children === nextProps.children,
);

IntroHero.displayName = 'IntroHero';
