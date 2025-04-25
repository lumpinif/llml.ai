import {
  type AuthFormMessage,
  FormMessage,
} from '@/components/auth/form-message';
import { SubmitButton } from '@/components/buttons/submit-button';
import { resetPasswordAction } from '@llml/supabase/auth';
import { getUserProfileCached } from '@llml/supabase/queries';

import { Input } from '@llml/ui/components/ui/input';
import { Label } from '@llml/ui/components/ui/label';
import Link from 'next/link';

export default async function ResetPassword(props: {
  searchParams: Promise<AuthFormMessage>;
}) {
  const searchParams = await props.searchParams;
  const profile = await getUserProfileCached();

  return (
    <form className="flex w-full max-w-md flex-col gap-2 p-2 sm:p-8 [&>input]:mb-4">
      <div className="flex items-center justify-between">
        <h1 className="font-medium text-2xl">
          {profile ? 'Reset password' : 'You need to login first'}
        </h1>
        {/* <Link className="text-foreground text-sm hover:underline" href="/login">
          Login here
        </Link> */}
      </div>
      <p className="mb-4 text-foreground/60 text-sm">
        Please enter your new password below.
      </p>
      <Label htmlFor="password">New password</Label>
      <Input
        type="password"
        name="password"
        placeholder="Enter new password"
        required
        disabled={!profile}
      />
      <Label htmlFor="confirmPassword">Confirm password</Label>
      <Input
        type="password"
        name="confirmPassword"
        placeholder="Confirm new password"
        required
        disabled={!profile}
      />
      <SubmitButton
        disabled={!profile}
        formAction={resetPasswordAction}
        pendingText="Resetting password..."
      >
        Reset password
      </SubmitButton>
      <FormMessage message={searchParams} />
    </form>
  );
}
