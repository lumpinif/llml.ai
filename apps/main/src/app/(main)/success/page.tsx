import { triggerStripeSyncForUser } from '@/actions/stripe/trigger-stripe-sync';
import { tryCatch } from '@/utils/try-catch';
import { getUserCached } from '@llml/supabase/queries';
import { Button } from '@llml/ui/components/ui/button';
import { ArrowRight, Check } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

interface SuccessPageProps {
  searchParams: Promise<{ stripe_session_id: string | undefined }>;
}

// !! TODO: ADD RATE LIMITING FOR PRVENTING SPAMING

async function ConfirmStripeSession({ sessionId }: { sessionId?: string }) {
  const {
    data: { user },
    error,
  } = await getUserCached();

  if (!user || error) {
    return (
      <>
        <h2 className="font-medium font-mono text-[14px] text-primary tracking-tight">
          Authentication Required
        </h2>
        <h4 className="mx-auto mb-2 max-w-3xl text-balance font-medium text-[42px] tracking-tighter">
          Please sign in to confirm your purchase
        </h4>
      </>
    );
  }

  // Only proceed with sync if we have a session ID from the URL
  if (!sessionId) {
    return (
      <>
        <h2 className="font-medium font-mono text-[14px] text-primary tracking-tight">
          Invalid Session
        </h2>
        <h4 className="mx-auto mb-2 max-w-3xl text-balance font-medium text-[42px] tracking-tighter">
          Thank you for your purchase!
        </h4>
      </>
    );
  }

  const { error: syncError } = await tryCatch(
    triggerStripeSyncForUser({ user_id: user.id }),
  );

  if (syncError) {
    return (
      <div className="text-red-500">
        Failed to sync your subscription data with Stripe: {syncError.message}
      </div>
    );
  }

  return (
    <>
      <h2 className="font-medium font-mono text-[14px] text-primary tracking-tight">
        Payment Successful
      </h2>
      <h4 className="mx-auto mb-2 max-w-3xl text-balance font-medium text-[42px] tracking-tighter">
        Thank you for your purchase!
      </h4>
    </>
  );
}

export default async function SuccessPage({ searchParams }: SuccessPageProps) {
  const { stripe_session_id } = await searchParams;
  console.log('[stripe/success] Checkout session ID:', stripe_session_id);

  if (!stripe_session_id) {
    return redirect('/pricing');
  }

  return (
    <div className="container mx-auto py-20">
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="mx-auto space-y-4 py-6 text-center">
          <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-primary/10">
            <Check className="size-10 text-green-500" />
          </div>
          <Suspense
            fallback={
              <>
                <h2 className="animate-pulse font-medium font-mono text-[14px] text-primary tracking-tight">
                  Syncing Subscription Data...
                </h2>
                <h4 className="mx-auto mb-2 max-w-3xl text-balance font-medium text-[42px] tracking-tighter">
                  Thank you for your purchase!
                </h4>
              </>
            }
          >
            <ConfirmStripeSession sessionId={stripe_session_id} />
          </Suspense>
        </div>
        <div className="flex items-center justify-center gap-x-4">
          <Button asChild variant="outline">
            <Link href="/pricing">View Plans</Link>
          </Button>
          <Button asChild>
            <Link href="/">
              Go to Chat <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
        </div>

        <div className="text-center">
          <p className="text-muted-foreground">
            If you have any questions, please contact our support team.
          </p>
        </div>
      </div>
    </div>
  );
}
