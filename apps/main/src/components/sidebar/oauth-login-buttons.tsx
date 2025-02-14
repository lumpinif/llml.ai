import {
  loginWithGithubAction,
  loginWithGoogleAction,
} from '@llml/supabase/auth';
import GithubIcon from '@llml/ui/components/icons/github-icon';
import GoogleIcon from '@llml/ui/components/icons/google-icon';
import Link from 'next/link';
import { SubmitButton } from '../buttons/submit-button';

export function SocialLoginButtons() {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex w-full flex-wrap items-center gap-2">
        <form className="grow">
          {/* GitHub login button */}
          <SubmitButton
            variant={'outline'}
            pendingText={'Signing In'}
            formAction={loginWithGithubAction}
            className="flex w-full items-center justify-center gap-2 shadow-md active:scale-[0.98]"
          >
            <GithubIcon /> GitHub
          </SubmitButton>
        </form>

        <form className="grow">
          {/* Google login button */}
          <SubmitButton
            variant={'outline'}
            pendingText={'Signing In'}
            formAction={loginWithGoogleAction}
            className="flex w-full items-center justify-center gap-2 shadow-md active:scale-[0.98]"
          >
            <GoogleIcon /> Google
          </SubmitButton>
        </form>
      </div>
      <div className="flex flex-wrap items-center gap-1 text-muted-foreground text-xs">
        <Link className="underline-offset-2 hover:underline" href="/login">
          Login with email
        </Link>
        /
        <Link className="underline-offset-2 hover:underline" href="/magic-link">
          Magic Link
        </Link>
      </div>
    </div>
  );
}
