import {
  type AuthFormMessage,
  FormMessage,
} from '@/components/auth/form-message';
import { SubmitButton } from '@/components/buttons/submit-button';
import { signUpAction } from '@llml/supabase/auth';
import { Input } from '@llml/ui/components/ui/input';
import { Label } from '@llml/ui/components/ui/label';
import Link from 'next/link';

export default async function Signup(props: {
  searchParams: Promise<AuthFormMessage>;
}) {
  const searchParams = await props.searchParams;

  if ('message' in searchParams) {
    return (
      <div className="flex h-screen w-full flex-1 items-center justify-center gap-2 p-4 sm:max-w-md">
        <FormMessage message={searchParams} />
      </div>
    );
  }

  return (
    <>
      <form className="mx-auto flex min-w-64 flex-1 flex-col p-2 sm:p-8">
        <h1 className="font-medium text-2xl">Sign up</h1>
        <div className="text flex items-center justify-between text-muted-foreground text-sm">
          <p>Already have an account?</p>
          <Link
            className="font-medium text-foreground hover:underline"
            href="/login"
          >
            Login here
          </Link>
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
          <Label htmlFor="password">Password</Label>
          <Input
            type="password"
            name="password"
            placeholder="Your password"
            minLength={6}
            required
          />
          <Label htmlFor="confirmPassword">Confirm Password</Label>
          <Input
            type="password"
            name="confirmPassword"
            placeholder="Confirm your password"
            minLength={6}
            required
          />
          <SubmitButton formAction={signUpAction} pendingText="Signing up...">
            Sign up
          </SubmitButton>
          <FormMessage message={searchParams} />
        </div>
      </form>
    </>
  );
}
