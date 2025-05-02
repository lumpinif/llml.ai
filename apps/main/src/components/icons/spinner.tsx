import { Icons } from '@/components/icons';
import { cn } from '@llml/ui/lib/utils';

export function Spinner({ className }: { className?: string }) {
  return (
    <Icons.spinner
      className={cn('mr-2 size-4 animate-spin', className)}
      aria-hidden="true"
    />
  );
}
