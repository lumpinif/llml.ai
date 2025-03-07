import Link from 'next/link';

import {
  type AuthFormMessage,
  FormMessage,
} from '@/components/auth/form-message';
import {
  loginAction,
  loginWithGithubAction,
  loginWithGoogleAction,
} from '@llml/supabase/auth';

import { SubmitButton } from '@/components/buttons/submit-button';
import GithubIcon from '@llml/ui/components/icons/github-icon';
import GoogleIcon from '@llml/ui/components/icons/google-icon';
import { Input } from '@llml/ui/components/ui/input';
import { Label } from '@llml/ui/components/ui/label';

// Main component for the login page
export default async function Login(props: {
  searchParams: Promise<Partial<AuthFormMessage> & { redirect_to?: string }>;
}) {
  const searchParams = await props.searchParams;
  const { redirect_to } = searchParams;

  return (
    <div className="mx-auto flex min-w-64 flex-1 flex-col p-2 sm:p-8">
      <h1 className="font-medium text-2xl">Login</h1>
      {/* Link to sign-up page for new users */}
      <div className="text flex items-center justify-between text-muted-foreground text-sm">
        <p>Don't have an account?</p>
        <Link
          className="font-medium text-foreground hover:underline"
          href="/sign-up"
        >
          Sign up here
        </Link>
      </div>

      {/* Social login buttons section */}
      <div className="mt-8 flex flex-col gap-2">
        <div className="flex w-full items-center justify-between gap-4">
          <p className="text-muted-foreground text-xs">
            Sign in with Google or GitHub
          </p>
          <Link
            className="group text-muted-foreground text-xs hover:underline"
            href="/magic-link"
          >
            or Magic Link
          </Link>
        </div>
        <div className="flex w-full items-center justify-between gap-4">
          <form className="w-full">
            {/* GitHub login button */}
            <input type="hidden" name="redirect_to" value={redirect_to || ''} />
            <SubmitButton
              variant={'outline'}
              pendingText="Signing In..."
              formAction={loginWithGithubAction}
              className="flex w-full items-center justify-center gap-2 shadow-md active:scale-[0.98]"
            >
              <GithubIcon /> GitHub
            </SubmitButton>
          </form>
          <form className="w-full">
            {/* Google login button */}
            <input type="hidden" name="redirect_to" value={redirect_to || ''} />
            <SubmitButton
              variant={'outline'}
              pendingText="Signing In..."
              formAction={loginWithGoogleAction}
              className="flex w-full items-center justify-center gap-2 shadow-md active:scale-[0.98]"
            >
              <GoogleIcon /> Google
            </SubmitButton>
          </form>
        </div>
      </div>

      {/* Divider between social login and email/password form */}
      <div className="my-6 flex items-center">
        <hr className="grow border" />
        <span className="mx-4 select-none text-muted-foreground text-sm">
          or
        </span>
        <hr className="grow border" />
      </div>

      {/* Email and password input section */}
      <form className="flex flex-col gap-2 [&>input]:mb-3">
        <input type="hidden" name="redirect_to" value={redirect_to || ''} />
        <Label htmlFor="email">Email</Label>
        <Input
          name="email"
          type="email"
          placeholder="you@example.com"
          required
          pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$"
        />
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          {/* Link to forgot password page */}
          <Link
            className="text-muted-foreground text-xs hover:text-foreground hover:underline"
            href="/forgot-password"
          >
            Forgot Password
          </Link>
        </div>
        <Input
          type="password"
          name="password"
          placeholder="Your password"
          required
        />
        {/* login button with loading state */}
        <SubmitButton
          className="shadow-md"
          pendingText="Signing In..."
          formAction={loginAction}
        >
          Sign in with Email
        </SubmitButton>
        {/* Display form messages or errors */}
        <FormMessage message={searchParams} />
      </form>
    </div>
  );
}
