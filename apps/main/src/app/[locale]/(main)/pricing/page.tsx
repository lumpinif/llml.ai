import { Faq } from '@/components/faq';
import { PricingFooter } from '@/components/footer';
import { Pricing } from '@/components/pricing';
import { ScrollArea } from '@llml/ui/components/ui/scroll-area';

export default function PricingPage() {
  return (
    <ScrollArea className="mr-1 mb-1">
      <Pricing />
      <Faq />
      <PricingFooter />
    </ScrollArea>
  );
}
