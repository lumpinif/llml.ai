import { Faq } from '@/components/faq/faq';
import { Pricing } from '@/components/pricing/pricing';
import { ScrollArea } from '@llml/ui/components/ui/scroll-area';

export default function PricingPage() {
  return (
    <ScrollArea className="mr-1 mb-1">
      <Pricing />
      <Faq />
    </ScrollArea>
  );
}
