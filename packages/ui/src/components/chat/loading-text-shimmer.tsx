import { TextShimmer } from '@llml/ui/components/ui/text-shimmer';

export function LoadingTextShimmer() {
  return (
    <TextShimmer className="text-md" duration={1}>
      Generating the answer...
    </TextShimmer>
  );
}
