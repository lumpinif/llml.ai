import {
  type AuthFormMessage,
  FormMessage,
} from '@/components/auth/form-message';
import { SubmitButton } from '@/components/buttons/submit-button';
import { forgotPasswordAction } from '@llml/supabase/auth';
import { Input } from '@llml/ui/components/ui/input';
import { Label } from '@llml/ui/components/ui/label';
import Link from 'next/link';

export default async function ForgotPassword(props: {
  searchParams: Promise<AuthFormMessage>;
}) {
  const searchParams = await props.searchParams;

  return (
    <form className="mx-auto flex min-w-64 flex-1 flex-col gap-2 p-2 text-foreground sm:p-8 [&>input]:mb-6">
      <div>
        <h1 className="font-medium text-2xl">Reset Password</h1>
        <div className="flex items-center justify-between text-muted-foreground text-sm">
          <p>Already have an account?</p>
          <Link className="text-foreground hover:underline" href="/login">
            Sign in here
          </Link>
        </div>
      </div>
      <div className="mt-8 flex flex-col gap-2 [&>input]:mb-3">
        <Label htmlFor="email">Email</Label>
        <Input
          name="email"
          type="email"
          placeholder="you@example.com"
          required
          pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$"
        />
        <SubmitButton formAction={forgotPasswordAction}>
          Reset Password
        </SubmitButton>
        <FormMessage message={searchParams} />
      </div>
    </form>
  );
}
