import { LEGACY_SITE_HOST, SITE_HOST, SITE_URL } from '@/config/site';

export function DomainMovedBanner() {
  return (
    <div className="flex min-w-0 flex-1 justify-center">
      <p
        role="status"
        className="min-w-0 truncate rounded-full border bg-muted/50 px-3 py-0.5 text-muted-foreground text-xs"
      >
        <span className="hidden sm:inline">llml has moved: </span>
        <span className="line-through decoration-muted-foreground/60">
          {LEGACY_SITE_HOST}
        </span>{' '}
        is now{' '}
        <a
          href={SITE_URL}
          className="font-medium text-foreground underline-offset-2 hover:underline"
        >
          {SITE_HOST}
        </a>
      </p>
    </div>
  );
}
