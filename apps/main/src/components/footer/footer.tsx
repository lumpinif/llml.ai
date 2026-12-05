'use client';
import { CONTACT_EMAIL } from '@/config/site';
import GithubIcon from '@llml/ui/components/icons/github-icon';
import XIcon from '@llml/ui/components/icons/x-icon';
import { TextScramble } from '@llml/ui/components/ui/text-scramble';
import { cn } from '@llml/ui/lib/utils';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export function FooterAddress() {
  const [trigger, setTrigger] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setTrigger(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const handleScrambleComplete = () => {
    setTrigger(false);
  };

  return (
    <>
      <TextScramble
        as="p"
        className="max-w-md text-wrap text-muted-foreground text-sm"
        trigger={trigger}
        onScrambleComplete={handleScrambleComplete}
      >
        {`© ${new Date().getFullYear()} OPENMIND AI INC - All rights reserved.`}
      </TextScramble>
      <TextScramble
        as="p"
        className="max-w-md text-wrap text-muted-foreground text-sm"
        trigger={trigger}
        onScrambleComplete={handleScrambleComplete}
      >
        169 Madison Ave Ste 2651 New York NY 10016 USA
      </TextScramble>
    </>
  );
}

export function FooterLinks({
  isHome = false,
  className,
}: {
  isHome?: boolean;
  className?: string;
}) {
  if (isHome) {
    return (
      <nav
        className={cn(
          'flex flex-wrap items-center gap-x-2 text-muted-foreground text-sm sm:shrink-0',
          className,
        )}
      >
        <Link href="/private-policy" className="hover:text-primary">
          Privacy Policy
        </Link>
        <Link href="/terms-of-service" className="hover:text-primary">
          Terms of Service
        </Link>
        <Link href={`mailto:${CONTACT_EMAIL}`} className="hover:text-primary">
          Contact
        </Link>
      </nav>
    );
  }

  return (
    <nav
      className={cn(
        'flex flex-wrap items-center gap-x-2 text-muted-foreground text-sm sm:shrink-0',
        className,
      )}
    >
      <Link href="/" className="hover:text-primary">
        Home
      </Link>
      <Link href="/pricing" className="hover:text-primary">
        Pricing
      </Link>
      <Link href="/private-policy" className="hover:text-primary">
        Privacy Policy
      </Link>
      <Link href="/terms-of-service" className="hover:text-primary">
        Terms of Service
      </Link>
      <Link href={`mailto:${CONTACT_EMAIL}`} className="hover:text-primary">
        Contact
      </Link>
    </nav>
  );
}

export function FooterText() {
  return (
    <div className="flex items-center gap-x-6 text-muted-foreground text-sm max-sm:justify-between">
      Follow and Contact
      <div className="flex items-center gap-x-4">
        <a
          target="_blank"
          rel="noopener noreferrer"
          href="https://x.com/felixlyu_1018"
        >
          <XIcon className="size-4" />
        </a>
        <a
          target="_blank"
          rel="noopener noreferrer"
          href="https://github.com/llml-ai"
        >
          <GithubIcon className="size-4" />
        </a>
      </div>
    </div>
  );
}
