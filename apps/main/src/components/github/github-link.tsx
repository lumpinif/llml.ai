import GithubIcon from '@llml/ui/components/icons/github-icon';
import { buttonVariants } from '@llml/ui/components/ui/button';
import { cn } from '@llml/ui/lib/utils';
import Link from 'next/link';

export function GithubLink() {
  return (
    <Link
      target="_blank"
      rel="noopener noreferrer"
      href="https://github.com/lumpinif/llml.ai"
      className={cn(
        'border-none shadow-none outline-none',
        buttonVariants({
          size: 'icon',
          variant: 'outline',
          className: 'size-7 shadow-none',
        }),
      )}
    >
      <GithubIcon />
    </Link>
  );
}
