'use server';

import { encodedRedirect } from '@llml/utils';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { supabaseServerClient } from '../clients/server';
import { clearUserCache } from '../queries';

export const signUpAction = async (formData: FormData) => {
  const email = formData.get('email')?.toString();
  const password = formData.get('password')?.toString();
  const confirmPassword = formData.get('confirmPassword')?.toString();
  const supabase = await supabaseServerClient();
  const origin = (await headers()).get('origin');

  if (!email || !password) {
    return encodedRedirect(
      'error',
      '/sign-up',
      'Email and password are required',
    );
  }

  if (password !== confirmPassword) {
    return encodedRedirect('error', '/sign-up', 'Passwords do not match');
  }

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}`,
    },
  });

  if (error) {
    console.error(`${error.code} ${error.message}`);
    return encodedRedirect('error', '/sign-up', error.message);
  }
  return encodedRedirect(
    'success',
    '/sign-up',
    'Thanks for signing up! Please check your email for a verification link.',
  );
};

export async function loginAction(formData: FormData) {
  const email = formData.get('email')?.toString();
  const password = formData.get('password')?.toString();
  const redirect_to = formData.get('redirect_to')?.toString();

  if (!email || !password) {
    return encodedRedirect(
      'error',
      '/login',
      'Email and password are required',
    );
  }

  const supabase = await supabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return encodedRedirect('error', '/login', error.message);
  }

  if (redirect_to) {
    return redirect(redirect_to);
  }

  return redirect('/');
}

export const forgotPasswordAction = async (formData: FormData) => {
  const email = formData.get('email')?.toString();
  const supabase = await supabaseServerClient();
  const origin = (await headers()).get('origin');
  const callbackUrl = formData.get('callbackUrl')?.toString();

  if (!email) {
    return encodedRedirect('error', '/forgot-password', 'Email is required');
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/password-recovery`,
  });

  if (error) {
    console.error(error.message);
    return encodedRedirect(
      'error',
      '/forgot-password',
      'Could not reset password',
    );
  }

  if (callbackUrl) {
    return redirect(callbackUrl);
  }

  return encodedRedirect(
    'success',
    '/forgot-password',
    'Check your email for a link to reset your password.',
  );
};

export const resetPasswordAction = async (formData: FormData) => {
  const supabase = await supabaseServerClient();

  const password = formData.get('password') as string;
  const confirmPassword = formData.get('confirmPassword') as string;

  if (!password || !confirmPassword) {
    encodedRedirect(
      'error',
      '/reset-password',
      'Password and confirm password are required',
    );
  }

  if (password !== confirmPassword) {
    encodedRedirect('error', '/reset-password', 'Passwords do not match');
  }

  const { error } = await supabase.auth.updateUser({
    password: password,
  });

  if (error) {
    encodedRedirect('error', '/reset-password', 'Password update failed');
  }

  encodedRedirect('success', '/reset-password', 'Password updated');
};

export const logOutAction = async () => {
  const supabase = await supabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user?.id) {
    clearUserCache(user.id);
  }

  await supabase.auth.signOut();

  return redirect('/');
};

export const loginWithGoogleAction = async (formData: FormData) => {
  const origin = (await headers()).get('origin');
  const redirect_to = formData.get('redirect_to') as string;
  const supabase = await supabaseServerClient();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${origin}/api/auth/callback${redirect_to ? `?redirect_to=${encodeURIComponent(redirect_to)}` : ''}`,
    },
  });

  if (error) {
    console.error('[signInWithGoogleAction] Error:', error.message);
    return encodedRedirect('error', '/login', 'Could not sign in with Google');
  }

  if (data?.url) {
    return redirect(data.url);
  }

  return encodedRedirect('error', '/login', 'Something went wrong');
};

export const loginWithGithubAction = async (formData: FormData) => {
  const supabase = await supabaseServerClient();
  const origin = (await headers()).get('origin');
  const redirect_to = formData.get('redirect_to') as string;

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'github',
    options: {
      redirectTo: `${origin}/api/auth/callback${redirect_to ? `?redirect_to=${encodeURIComponent(redirect_to)}` : ''}`,
    },
  });

  if (error) {
    console.error(error.message);
    return encodedRedirect('error', '/login', 'Could not sign in with GitHub');
  }

  // If successful, data.url will contain the URL to redirect the user to
  if (data?.url) {
    return redirect(data.url);
  }

  return encodedRedirect('error', '/login', 'Something went wrong');
};

export const sendMagicLinkAction = async (formData: FormData) => {
  const email = formData.get('email')?.toString();
  const supabase = await supabaseServerClient();
  const origin = (await headers()).get('origin');

  if (!email) {
    return encodedRedirect('error', '/magic-link', 'Email is required');
  }

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${origin}`,
    },
  });

  if (error) {
    console.error(error.message);
    return encodedRedirect('error', '/magic-link', 'Could not send magic link');
  }

  return encodedRedirect(
    'success',
    '/magic-link',
    'Check your email for the magic link.',
  );
};
