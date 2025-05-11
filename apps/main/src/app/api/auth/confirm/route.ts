import { supabaseServerClient } from '@llml/supabase/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { redirect } from 'next/navigation';
import type { NextRequest } from 'next/server';

/**
 * Auth confirmation page that handles email verification, magic links, and password reset
 * Following the official Supabase Next.js App Router pattern
 */
export async function GET(request: NextRequest): Promise<never> {
  // Extract parameters directly from the URL
  const { searchParams } = new URL(request.url);
  const token_hash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const next = searchParams.get('next') ?? '/';

  // Early return with error redirect if missing required params
  if (!token_hash || !type) {
    redirect('/auth-error?error=missing_confirmation_parameters');
  }

  // Create server-side Supabase client
  const supabase = await supabaseServerClient();

  // Verify the OTP token
  const { error } = await supabase.auth
    .verifyOtp({
      type,
      token_hash,
    })
    .catch((err) => {
      console.error('Supabase error:', err);
      return { error: { message: 'Authentication service error' } };
    });

  if (error) {
    console.error('Error verifying email:', error.message);
    redirect(`/auth-error?error=${encodeURIComponent(error.message)}`);
  }

  // If successful, redirect to the specified next URL or home
  // Note: redirect() throws a NEXT_REDIRECT error which is expected and handled by Next.js
  redirect(next);
}
