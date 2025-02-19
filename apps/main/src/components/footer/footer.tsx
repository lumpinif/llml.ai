'use client';
import GithubIcon from '@llml/ui/components/icons/github-icon';
import XIcon from '@llml/ui/components/icons/x-icon';
import { TextScramble } from '@llml/ui/components/ui/text-scramble';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export function FooterText() {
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
    <footer className="mx-auto flex max-w-7xl flex-col gap-y-6 px-4 sm:px-0">
      <nav className="flex flex-wrap items-center gap-x-2 text-muted-foreground text-sm sm:shrink-0">
        <Link href="/" className="hover:text-primary">
          Home
        </Link>
        {/* <Link href="#" className="hover:text-primary">
          About
        </Link> */}
        <Link href="/private-policy" className="hover:text-primary">
          Privacy Policy
        </Link>
        <Link href="/terms-of-service" className="hover:text-primary">
          Terms of Service
        </Link>
        <Link href="mailto:support@llml.ai" className="hover:text-primary">
          Contact us support@llml.ai
        </Link>
      </nav>
      <div className="mx-auto flex w-full max-w-7xl flex-col justify-center gap-y-6 sm:items-end md:flex-row md:justify-between">
        <div className="flex flex-col gap-y-2">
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
        </div>

        <div className="flex items-center gap-x-6 text-muted-foreground text-sm">
          Follow and Contact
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
    </footer>
  );
}
