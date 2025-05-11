'use client';

import { AlertTriangle, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type ReactElement, memo, useMemo, useState } from 'react';

import { getUsageFieldsAtAlertThreshold } from '@/utils/usage';
import type { Usages } from '@llml/supabase/types';
import { Button } from '@llml/ui/components/ui/button';
import { cn } from '@llml/ui/lib/utils';
import { useArtifactVisibility } from '../artifact/artifact-state.context';
import { usePreferencesDialog } from '../preferences/preferences-dialog-provider';

export interface ChatAlertBannerProps {
  /**
   * The usage data object
   */
  usage: Usages | undefined;
}

/**
 * A memoized alert banner component for displaying usage alerts in the chat interface
 */
function ChatAlertBannerComponent({
  usage,
}: ChatAlertBannerProps): ReactElement | null {
  const router = useRouter();
  const { openAccount } = usePreferencesDialog();
  const { isVisible, hideArtifact } = useArtifactVisibility();

  // Extract alert message and action from usage data
  const usageAlertFields = getUsageFieldsAtAlertThreshold(usage);
  const usageAlertMessage = usageAlertFields[0]?.message;
  const usageAlertAction = usageAlertFields[0]?.action;

  // Memoize the class names
  const messageClassName = useMemo(
    () =>
      cn(
        'flex cursor-default items-center gap-2 transition-all duration-300 ease-out',
        // usageAlertAction && 'dark:text-amber-200',
      ),
    [usageAlertAction],
  );

  const buttonClassName = useMemo(
    () => '!text-amber-600 dark:!text-amber-300 text-nowrap',
    [],
  );

  if (!usage || !usageAlertMessage) {
    return null;
  }

  return (
    <div className="z-50 flex w-full items-center justify-center">
      <div className="group/alert max-auto my-1 flex w-fit cursor-default items-center justify-center gap-x-2 rounded-md border-none bg-sidebar/70 px-4 py-3 text-xs transition-all duration-300 ease-out dark:text-muted-foreground">
        <div className={messageClassName}>{usageAlertMessage}</div>
        {usageAlertAction === 'login' ? (
          <Button
            size={'sm'}
            variant="outline"
            className={buttonClassName}
            onClick={() => openAccount()}
          >
            Login
          </Button>
        ) : usageAlertAction === 'upgrade' ? (
          <Button
            size={'sm'}
            variant="outline"
            onClick={() => {
              router.push('/pricing');
              if (isVisible) {
                hideArtifact();
              }
            }}
            className={buttonClassName}
          >
            Upgrade
          </Button>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Detailed comparison of usage objects to prevent unnecessary re-renders
 * Only compares the fields that affect the alert banner display
 */
function arePropsEqual(
  prevProps: ChatAlertBannerProps,
  nextProps: ChatAlertBannerProps,
): boolean {
  // If both are undefined or the same reference, they're equal
  if (prevProps.usage === nextProps.usage) {
    return true;
  }

  // If one is undefined and the other isn't, they're not equal
  if (!prevProps.usage || !nextProps.usage) {
    return false;
  }

  // Compare the specific fields that affect the alert display
  return (
    prevProps.usage.plan === nextProps.usage.plan &&
    prevProps.usage.daily_message_count ===
      nextProps.usage.daily_message_count &&
    prevProps.usage.daily_pro_model_message_count ===
      nextProps.usage.daily_pro_model_message_count &&
    prevProps.usage.monthly_llml_links_count ===
      nextProps.usage.monthly_llml_links_count &&
    prevProps.usage.monthly_llml_read_count ===
      nextProps.usage.monthly_llml_read_count
  );
}

/**
 * Memoized chat alert banner component
 */
export const ChatAlertBanner = memo(ChatAlertBannerComponent, arePropsEqual);

// Anonymous Warning Banner

export interface AnonymousWarningProps {
  /**
   * Whether the user is authenticated
   */
  isAuthenticated?: boolean;

  /**
   * Whether to show the warning on demo pages
   */
  isDemoPage?: boolean;
}

/**
 * A memoized warning banner for anonymous users that manages its own visibility state
 */
function AnonymousWarningComponent({
  isAuthenticated = false,
  isDemoPage = false,
}: AnonymousWarningProps): ReactElement | null {
  const [isVisible, setIsVisible] = useState(!isDemoPage);

  // Memoize the class names
  const containerClassName = useMemo(
    () =>
      'group/warning sticky top-0 z-50 mb-4 flex items-center justify-between gap-x-2 rounded-md border-none bg-accent/80 px-4 py-3 text-xs shadow-sm backdrop-blur-sm transition-all duration-300 ease-out hover:shadow-md dark:text-muted-foreground dark:shadow-top',
    [],
  );

  const contentClassName = useMemo(
    () =>
      'flex cursor-default items-center gap-2 transition-all duration-300 ease-out group-hover/warning:text-amber-600 dark:group-hover/warning:text-amber-300',
    [],
  );

  const linkClassName = useMemo(
    () => 'text-nowrap text-amber-600 underline dark:text-amber-300',
    [],
  );

  const buttonClassName = useMemo(
    () =>
      'opacity-10 transition-all duration-300 ease-out hover:text-amber-600 group-hover/warning:opacity-100 dark:hover:text-amber-200',
    [],
  );

  if (isAuthenticated || !isVisible) {
    return null;
  }

  return (
    <div className={containerClassName}>
      <div className={contentClassName}>
        <AlertTriangle className="size-4 shrink-0" />
        <div className="flex items-center gap-2">
          <span className="truncate">
            You are in anonymous mode. Chat history will be lost if you leave
            the page.
          </span>
          <Link href="/login" className={linkClassName}>
            Login here
          </Link>
        </div>
      </div>
      <button
        type="button"
        className={buttonClassName}
        onClick={() => setIsVisible(false)}
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

/**
 * Comparison function for AnonymousWarning props
 */
function areAnonymousWarningPropsEqual(
  prevProps: AnonymousWarningProps,
  nextProps: AnonymousWarningProps,
): boolean {
  return (
    prevProps.isAuthenticated === nextProps.isAuthenticated &&
    prevProps.isDemoPage === nextProps.isDemoPage
  );
}

/**
 * Memoized anonymous warning component
 */
export const AnonymousWarning = memo(
  AnonymousWarningComponent,
  areAnonymousWarningPropsEqual,
);
