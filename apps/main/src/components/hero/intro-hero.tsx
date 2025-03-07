import { AuroraText } from '@llml/ui/components/aurora-text';
import { memo } from 'react';

// import { FooterLinks, FooterText } from '../footer/footer';
// import { TabsTransitionPanel } from './tabs-transition-panel';

export const IntroHero = memo(
  ({ children }: { children: React.ReactNode }) => (
    <div className="flex h-full flex-col justify-between px-4">
      <div className="flex size-full items-center justify-center">
        <div className="mx-auto mb-[calc(10svh)] w-full max-w-2xl 2xl:max-w-4xl">
          <div className="mx-auto mb-6 max-w-2xl text-center md:mb-10 lg:mb-12">
            <h1 className="select-none font-medium text-3xl tracking-tighter lg:text-4xl">
              Which <AuroraText className="pr-2">Link</AuroraText>
              <span className="text-pretty text-muted-foreground">
                can I help you browse?
              </span>
            </h1>
            <p className="mt-3 text-pretty pl-1 text-md text-muted-foreground tracking-tight md:text-lg">
              llml.ai browses the URL in realtime, with your favorite LLMs
            </p>
          </div>
          {/* <TabsTransitionPanel> */}
          {children}
          {/* </TabsTransitionPanel> */}
        </div>
      </div>
    </div>
  ),
  (prevProps, nextProps) => prevProps.children === nextProps.children,
);

IntroHero.displayName = 'IntroHero';
