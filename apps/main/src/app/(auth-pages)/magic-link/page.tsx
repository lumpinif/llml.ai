import {
  type AuthFormMessage,
  FormMessage,
} from '@/components/auth/form-message';
import { SubmitButton } from '@/components/buttons/submit-button';
import { sendMagicLinkAction } from '@llml/supabase/auth';
import { Input } from '@llml/ui/components/ui/input';
import { Label } from '@llml/ui/components/ui/label';
import Link from 'next/link';

// Main component for the magic link page
export default async function MagicLink(props: {
  searchParams: Promise<AuthFormMessage>;
}) {
  const searchParams = await props.searchParams;

  return (
    <div className="mx-auto flex min-w-64 flex-1 flex-col p-2 sm:p-8">
      <h1 className="font-medium text-2xl">Magic Link Sign In</h1>

      {/* Magic link form section */}
      <div className="mt-8 w-full">
        <p className="mb-4 text-muted-foreground text-sm">
          Enter your email address to receive a magic link for instant login.
        </p>
        <form className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            name="email"
            type="email"
            placeholder="you@example.com"
            required
            pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$"
          />
          {/* Send magic link button with loading state */}
          <SubmitButton
            className="mt-2 shadow-md"
            pendingText={'Sending...'}
            formAction={sendMagicLinkAction}
          >
            Send me a Magic Link
          </SubmitButton>
          {/* Display form messages or errors */}
          <FormMessage message={searchParams} />
        </form>
      </div>

      {/* Divider */}
      <div className="my-6 flex items-center">
        <hr className="grow border" />
        <span className="mx-4 select-none text-muted-foreground text-sm">
          or
        </span>
        <hr className="grow border" />
      </div>

      {/* Links to other login methods */}
      <div className="flex flex-col gap-2">
        {/* Link to regular login page */}
        <p className="text-muted-foreground text-sm">
          Prefer other methods to sign in?
        </p>

        <div className="flex w-full items-center justify-between gap-4">
          <Link
            href="/login"
            className="text-foreground text-sm hover:underline"
          >
            Sign in with password
          </Link>
          <Link
            className="text-foreground text-sm hover:underline"
            href="/login"
          >
            Sign in with Google / GitHub
          </Link>
        </div>
      </div>
    </div>
  );
}
