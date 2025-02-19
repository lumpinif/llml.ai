import { cn } from '@llml/ui/lib/utils';
import { FooterAddress, FooterLinks, FooterText } from './footer';

export function PricingFooter({ className }: { className?: string }) {
  return (
    <div className={cn('mb-4', className)}>
      <footer
        className={cn('mx-auto flex max-w-7xl flex-col gap-y-6 px-4 sm:px-0')}
      >
        <FooterLinks />
        <div className="mx-auto flex w-full max-w-7xl flex-col justify-center gap-y-6 sm:items-end md:flex-row md:justify-between">
          <div className="flex flex-col gap-y-2">
            <FooterAddress />
          </div>
          <FooterText />
        </div>
      </footer>
    </div>
  );
}
