import { AuroraText } from '@llml/ui/components/aurora-text';

import { TabsTransitionPanel } from './transition-panel';

export function IntroHero({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-16 lg:mt-20">
      <div className="mx-auto max-w-3xl px-4">
        <div className="mb-20 text-center lg:mb-24">
          <h1 className="font-bold text-4xl tracking-tighter md:text-5xl lg:text-6xl">
            Power Your AI developing tools with{' '}
            <AuroraText className="mt-4 pr-2 pb-4">LLM-friendly</AuroraText>{' '}
            project context
          </h1>
        </div>
        <TabsTransitionPanel>{children}</TabsTransitionPanel>
      </div>
    </div>
  );
}
