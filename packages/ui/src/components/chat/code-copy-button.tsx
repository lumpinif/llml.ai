import { useCopyToClipboard } from '@llml/ui/hooks/use-copy-to-clipboard';
import { cn } from '@llml/ui/lib/utils';
import { Check, Copy } from 'lucide-react';
import { motion } from 'motion/react';
import { Button } from '../ui/button';

const Icons = {
  check: Check,
  copy: Copy,
};

export function CodeCopyButton({
  code,
  className,
}: { code: string; className?: string }) {
  const { isCopied, copyToClipboard } = useCopyToClipboard({});

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        data-copied={isCopied ? 'true' : 'false'}
        onClick={() => copyToClipboard(code)}
        className={cn('h-8 w-8', className)}
      >
        {isCopied ? (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
          >
            <Icons.check className="h-4 w-4" />
          </motion.div>
        ) : (
          <Icons.copy className="h-4 w-4" />
        )}
      </Button>
    </>
  );
}
