import { AuroraText } from '@llml/ui/components/aurora-text';
import { Badge } from '@llml/ui/components/ui/badge';
import Link from 'next/link';
import { memo } from 'react';

// import { FooterLinks, FooterText } from '../footer/footer';
// import { TabsTransitionPanel } from './tabs-transition-panel';

const IntroBadge = () => {
  return (
    <Badge
      variant="outline"
      className="mb-4 select-none py-1 text-primary text-sm shadow-sm lg:mb-6 dark:border-none dark:shadow-outline"
    >
      <Link href="/why-llml">
        ⭐ Read Introduction to llml.ai (early-alpha) - Next-Gen AI Web Browser
      </Link>
    </Badge>
  );
};

interface IntroHeroProps {
  children: React.ReactNode;
  title?: {
    prefix?: string;
    highlight?: string;
    suffix?: string;
  };
  subtitle?: string;
  className?: string;
  titleClassName?: string;
  subtitleClassName?: string;
  highlightClassName?: string;
}

const IntroHeroComponent = ({
  children,
  title = {
    prefix: 'Which ',
    highlight: 'Link',
    suffix: 'can I browse for you?',
  },
  subtitle = 'llml.ai browses the URL in realtime, with your favorite LLMs',
  className = 'flex h-full flex-col justify-between px-4',
  titleClassName = 'select-none font-medium text-3xl tracking-tighter lg:text-4xl',
  subtitleClassName = 'mt-3 text-pretty pl-1 text-md text-muted-foreground tracking-tight md:text-lg',
  highlightClassName = 'pr-2',
}: IntroHeroProps) => (
  <div className={className}>
    <div className="flex size-full items-center justify-center">
      <div className="mx-auto mb-[calc(10svh)] w-full max-w-2xl 2xl:max-w-4xl">
        <div className="mx-auto mb-6 max-w-2xl text-center md:mb-10 lg:mb-12">
          <IntroBadge />
          <h1 className={titleClassName}>
            {title.prefix}
            <AuroraText className={highlightClassName}>
              {title.highlight}
            </AuroraText>
            <span className="text-pretty text-muted-foreground">
              {title.suffix}
            </span>
          </h1>
          <p className={subtitleClassName}>{subtitle}</p>
        </div>
        {/* <TabsTransitionPanel> */}
        {children}
        {/* </TabsTransitionPanel> */}
      </div>
    </div>
  </div>
);

// Memoize the component to prevent unnecessary re-renders
// The component will re-render when any prop changes
export const IntroHero = memo(IntroHeroComponent);
