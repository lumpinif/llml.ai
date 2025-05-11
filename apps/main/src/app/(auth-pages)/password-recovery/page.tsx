'use client';

import {
  type AuthFormMessage,
  FormMessage,
} from '@/components/auth/form-message';
import { SubmitButton } from '@/components/buttons/submit-button';
import { supabaseBrowserClient } from '@llml/supabase/client';
import { Input } from '@llml/ui/components/ui/input';
import { Label } from '@llml/ui/components/ui/label';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Alert, AlertDescription } from '@llml/ui/components/ui/alert';

export default function PasswordRecovery() {
  const [isRecovery, setIsRecovery] = useState(false);
  const [message, setMessage] = useState<AuthFormMessage>({});
  const router = useRouter();

  useEffect(() => {
    // Initialize Supabase client
    const supabase = supabaseBrowserClient();

    // Listen for PASSWORD_RECOVERY event
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event: string) => {
      if (event === 'PASSWORD_RECOVERY') {
        setIsRecovery(true);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(formData: FormData) {
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;

    if (password !== confirmPassword) {
      setMessage({ error: 'Passwords do not match' });
      return;
    }

    try {
      const supabase = supabaseBrowserClient();
      const { error } = await supabase.auth.updateUser({ password });

      if (error) {
        setMessage({ error: error.message });
      } else {
        setMessage({ success: 'Password updated successfully' });
        // Redirect after successful password reset
        setTimeout(() => router.push('/login'), 2000);
      }
    } catch (error) {
      setMessage({
        error: 'An error occurred while updating your password',
      });
    }
  }

  return (
    <form
      action={handleSubmit}
      className="flex w-full max-w-md flex-col gap-2 p-2 sm:p-8 [&>input]:mb-4"
    >
      <div className="flex items-center justify-between">
        <h1 className="font-medium text-2xl">Reset your password</h1>
      </div>

      {!isRecovery && (
        <Alert>
          <AlertDescription>
            This page is for resetting your password via an email link. If you
            haven't received a reset link, please go to{' '}
            <Link href="/forgot-password" className="underline">
              forgot password
            </Link>
            .
          </AlertDescription>
        </Alert>
      )}

      <p className="mb-4 text-foreground/60 text-sm">
        {isRecovery
          ? 'Enter your new password below.'
          : 'Please check your email and click the reset link.'}
      </p>

      <Label htmlFor="password">New password</Label>
      <Input
        type="password"
        name="password"
        placeholder="Enter new password"
        required
        disabled={!isRecovery}
      />

      <Label htmlFor="confirmPassword">Confirm password</Label>
      <Input
        type="password"
        name="confirmPassword"
        placeholder="Confirm new password"
        required
        disabled={!isRecovery}
      />

      <SubmitButton disabled={!isRecovery} pendingText="Updating password...">
        Reset password
      </SubmitButton>

      <FormMessage message={message} />
    </form>
  );
}
