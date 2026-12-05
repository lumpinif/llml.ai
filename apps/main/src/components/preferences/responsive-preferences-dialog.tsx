'use client';

import { CONTACT_EMAIL } from '@/config/site';
import { Button, buttonVariants } from '@llml/ui/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@llml/ui/components/ui/dialog';
import { Label } from '@llml/ui/components/ui/label';

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@llml/ui/components/ui/drawer';

import { sendFeedback } from '@/actions/feedbacks/action';
import { ThemeGroupToggle } from '@/components/theme/theme-toggle';
import {
  DAILY_FILE_UPLOAD_LIMIT,
  DAILY_MESSAGE_LIMIT,
  DAILY_PRO_MODEL_MESSAGE_LIMIT,
  MONTHLY_LLML_LINKS_LIMIT,
  MONTHLY_LLML_READ_LIMIT,
  PLAN_LIMITS_PER_MIN,
} from '@/config';
import { useUsage } from '@/hooks/use-usage';
import {
  loginAction,
  loginWithGithubAction,
  loginWithGoogleAction,
} from '@llml/supabase/auth';
import { createStripePortal } from '@llml/supabase/stripe/server';
import GithubIcon from '@llml/ui/components/icons/github-icon';
import GoogleIcon from '@llml/ui/components/icons/google-icon';
import XIcon from '@llml/ui/components/icons/x-icon';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@llml/ui/components/ui/avatar';
import { Badge } from '@llml/ui/components/ui/badge';
import { Input } from '@llml/ui/components/ui/input';
import { ScrollArea } from '@llml/ui/components/ui/scroll-area';
import { Separator } from '@llml/ui/components/ui/separator';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '@llml/ui/components/ui/sidebar';
import { Switch } from '@llml/ui/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@llml/ui/components/ui/table';
import { useMediaQuery } from '@llml/ui/hooks/use-media-query';
import { cn } from '@llml/ui/lib/utils';
import {
  Check,
  Code,
  CreditCard,
  Mail,
  MessageCircle,
  Paintbrush,
  RefreshCw,
  RotateCcwKey,
  Shield,
  UserRound,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import * as React from 'react';
import { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { LogOutButton } from '../auth/log-out-button';
import { SubmitButton } from '../buttons/submit-button';
import { FooterAddress } from '../footer/footer';
import { Spinner } from '../icons/spinner';
import { useDeveloperMode } from './developer-context';
import { usePreferencesDialog } from './preferences-dialog-provider';

// This is sample data.
const data = {
  nav: [
    { name: 'Account', icon: UserRound },
    { name: 'Appearance', icon: Paintbrush },
    { name: 'Billing', icon: CreditCard },
    { name: 'Developer', icon: Code },
    { name: 'Feedback', icon: MessageCircle },
    { name: 'About', icon: Shield },
    // { name: 'Connected accounts', icon: Link },
    // { name: 'Language & region', icon: Globe },
  ],
};

export interface ResponsiveAccountDialogProps {
  children?: React.ReactNode;
  trigger?: React.ReactNode | boolean;
  defaultOpen?: boolean;
}

export function ResponsivePreferencesDialog({
  children,
  trigger,
}: ResponsiveAccountDialogProps) {
  // Use the preferences context directly
  const { isOpen, closeDialog, activeSection, setActiveSection } =
    usePreferencesDialog();

  // Add a state to track if component is mounted
  const [isMounted, setIsMounted] = React.useState(false);

  // Get the media query result
  const isDesktopQuery = useMediaQuery('(min-width: 768px)');

  // Use the query result only after mounting, default to desktop view to prevent flickering
  const isDesktop = isMounted ? isDesktopQuery : true;

  // Set mounted state after component mounts
  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const renderContent = () => {
    switch (activeSection) {
      case 'Account':
        return <AccountContent />;
      case 'Billing':
        return <BillingContent />;
      case 'Appearance':
        return <AppearanceContent />;
      //   case 'Language & region':
      //     return <LanguageContent />;
      // case 'Connected accounts':
      //   return <ConnectedAccountsContent />;
      case 'Developer':
        return <DeveloperContent />;
      case 'Feedback':
        return <FeedbackContent />;
      case 'About':
        return <AboutContent />;
      default:
        return <AccountContent />;
    }
  };

  if (isDesktop) {
    return (
      <Dialog open={isOpen} onOpenChange={closeDialog}>
        <DialogTrigger asChild>{trigger}</DialogTrigger>
        <DialogContent className="h-[calc(55svh)] overflow-hidden p-0 backdrop-blur-sm sm:max-w-xl md:max-w-xl lg:max-w-2xl xl:max-w-3xl 2xl:max-w-4xl dark:border-none dark:bg-sidebar/80 dark:shadow-top">
          <DialogTitle className="sr-only hidden">Account Settings</DialogTitle>
          <DialogDescription className="sr-only hidden">
            Make changes to your account here.
          </DialogDescription>
          <SidebarProvider>
            <Sidebar
              collapsible="none"
              className="hidden h-full w-fit bg-transparent pr-2 md:flex"
            >
              <SidebarContent className="p-2 px-3">
                <SidebarGroup>
                  <SidebarGroupLabel>Preferences</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu className="cursor-default gap-y-2">
                      {data.nav.map((item) => (
                        <SidebarMenuItem key={item.name}>
                          <SidebarMenuButton
                            asChild
                            isActive={item.name === activeSection}
                            onClick={() => setActiveSection(item.name)}
                          >
                            <div className="flex items-center gap-2">
                              <item.icon className="size-4" />
                              <span>{item.name}</span>
                            </div>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              </SidebarContent>
            </Sidebar>
            <ScrollArea
              aria-labelledby="dialog-content"
              className="flex max-h-[calc(55svh)] min-h-[calc(55svh)] flex-1 flex-col gap-4 overflow-hidden p-4"
            >
              {renderContent()}
            </ScrollArea>
          </SidebarProvider>
        </DialogContent>
        {children}
      </Dialog>
    );
  }

  return (
    <Drawer open={isOpen} onOpenChange={closeDialog}>
      <DrawerTrigger asChild>{trigger}</DrawerTrigger>
      <DrawerContent className="max-h-[calc(75svh)] min-h-[calc(55svh)]">
        <div className="flex-1 overflow-y-scroll">
          <DrawerHeader className="text-left">
            <DrawerTitle>Account Settings</DrawerTitle>
            <DrawerDescription>
              Make changes to your account here.
            </DrawerDescription>
          </DrawerHeader>
          <div className="px-4 py-2">
            <div className="flex flex-col gap-2 rounded-lg">
              {data.nav.map((item) => (
                <Button
                  key={item.name}
                  variant={item.name === activeSection ? 'default' : 'outline'}
                  className="justify-start border-none outline-none ring-0 ring-transparent"
                  onClick={() => setActiveSection(item.name)}
                >
                  <item.icon className="mr-2 size-4" />
                  {item.name}
                </Button>
              ))}
            </div>
            <div className="mt-10">{renderContent()}</div>
          </div>
          <DrawerFooter className="pt-2">
            <DrawerClose asChild>
              <Button variant="outline">Close</Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
      {children}
    </Drawer>
  );
}

// Content components for each section
function AccountContent() {
  const { userProfileWithActiveSub, closeDialog } = usePreferencesDialog();

  // Always call hooks at the top level, regardless of conditions
  const {
    mutate,
    usage: data,
    isLoading: usageLoading,
    resetLLMLUsage,
    resetModelUsage,
  } = useUsage({
    userId: userProfileWithActiveSub?.id || '',
    // The hook will handle the empty string internally
  });

  // Then use the data conditionally
  const usage = userProfileWithActiveSub?.id ? data : undefined;

  const router = useRouter();
  const pathname = usePathname();
  const isNavigatingRef = useRef(false);

  // Effect to close dialog when navigation to reset-password is complete
  useEffect(() => {
    if (
      isNavigatingRef.current &&
      (pathname === '/reset-password' ||
        pathname === '/login' ||
        pathname === '/magic-link' ||
        pathname === '/sign-up' ||
        pathname === '/forgot-password')
    ) {
      closeDialog();
      isNavigatingRef.current = false;
    }
  }, [pathname, closeDialog]);

  const handleResetPassword = useCallback(() => {
    // Set navigating flag to true
    isNavigatingRef.current = true;
    // Navigate to reset password page
    router.push('/reset-password');
  }, [router]);

  const handleSignUpClick = useCallback(() => {
    // Set navigating flag to true
    isNavigatingRef.current = true;
    // Navigate to login page
    router.push('/sign-up');
  }, [router]);

  const handleMagicLinkClick = useCallback(() => {
    // Set navigating flag to true
    isNavigatingRef.current = true;
    // Navigate to login page
    router.push('/magic-link');
  }, [router]);

  const handleForgotPasswordClick = useCallback(() => {
    // Set navigating flag to true
    isNavigatingRef.current = true;
    // Navigate to login page
    router.push('/forgot-password');
  }, [router]);

  const user_profile = userProfileWithActiveSub;
  const user_subscription = userProfileWithActiveSub?.subscriptions?.[0];
  const user_sub_price = user_subscription?.prices;
  const user_sub_product = user_sub_price?.products;

  // Fetch usage on mount
  useEffect(() => {
    mutate();
  }, [mutate]);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-x-4">
          <h2 className="font-semibold text-xl">Account</h2>
          {/* <Badge className="mb-0.2">
            {user_subscription?.id ? user_sub_product?.name : 'Free'}
          </Badge> */}
        </div>
        <div className="border-b" />
      </div>

      {!user_profile ? (
        <>
          <div className="mx-auto flex min-w-64 max-w-lg flex-1 flex-col p-2 sm:p-8">
            <h1 className="font-medium text-2xl">Login</h1>
            {/* Link to sign-up page for new users */}
            <div className="text flex items-center justify-between text-muted-foreground text-sm">
              <p>more messages and higher browsing power</p>
              <button
                type="button"
                className="font-medium text-foreground hover:underline"
                onClick={handleSignUpClick}
              >
                Sign up here
              </button>
            </div>

            {/* Social login buttons section */}
            <div className="mt-8 flex flex-col gap-2">
              <div className="flex w-full items-center justify-between gap-4">
                <p className="text-muted-foreground text-xs">
                  Sign in with Google or GitHub
                </p>
                <button
                  type="button"
                  className="group text-muted-foreground text-xs"
                  onClick={handleMagicLinkClick}
                >
                  or Magic Link
                </button>
              </div>
              <div className="flex w-full items-center justify-between gap-4">
                <form className="w-full">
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
                <form className="w-full">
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
                <button
                  type="button"
                  className="text-muted-foreground text-xs hover:text-foreground hover:underline"
                  onClick={handleForgotPasswordClick}
                >
                  Forgot Password?
                </button>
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
                pendingText={'Signing In'}
                formAction={loginAction}
              >
                Sign in with Email
              </SubmitButton>
            </form>
          </div>
        </>
      ) : (
        <>
          {/* User Info */}
          <div className="flex items-center gap-x-4">
            <Avatar className="size-16 rounded-full">
              <AvatarImage
                src={user_profile?.avatar_url ?? undefined}
                alt={user_profile?.username as string}
              />
              <AvatarFallback className="rounded-full border bg-background">
                {user_profile?.username?.slice(0, 2).toUpperCase() ||
                  user_profile?.email?.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span
                className="font-normal text-primary text-xl"
                id="user_profile_name"
              >
                {user_profile?.full_name ||
                  user_profile?.username ||
                  user_profile?.email?.split('@')[0]}
              </span>
              <span className="text-muted-foreground" id="email">
                {user_profile?.email || 'your@email.com'}
              </span>
            </div>
            <div className="ml-auto md:mr-2">
              <LogOutButton buttonProps={{ variant: 'outline' }} />
            </div>
          </div>

          {/* Usage */}
          <div className="space-y-2">
            <h2 className="font-semibold text-xl">Usage</h2>
            <div className="border-b" />
          </div>

          <div className="space-y-2">
            <div className="flex w-full items-center justify-between">
              <h3 className="mb-3 font-medium text-sm">Model Usage</h3>
              <Button
                variant={'outline'}
                size={'sm'}
                onClick={resetModelUsage}
                className="group/resetUsage"
              >
                <RefreshCw className="size-4 transition-all duration-300 ease-out group-active/resetUsage:rotate-90" />
                Refresh
              </Button>
            </div>
            {/* Model Usage */}
            <div className="flex flex-col gap-y-4 rounded-lg bg-background py-6 md:p-4">
              {/* Basic Model Usage */}
              <div className="flex flex-col gap-y-2">
                <div className="flex justify-between">
                  <div className="flex items-center gap-x-2">
                    <span className="text-secondary-foreground text-sm">
                      Basic Model
                    </span>
                    <p className="text-muted-foreground text-xs">
                      {DAILY_MESSAGE_LIMIT[user_profile.plan]} messages per day
                    </p>
                  </div>
                  <span className="flex items-center gap-x-0 font-medium text-sm">
                    {usageLoading ? (
                      <Spinner className="mr-1 size-3" />
                    ) : (
                      (usage?.daily_message_count ?? 0)
                    )}{' '}
                    / {DAILY_MESSAGE_LIMIT[user_profile.plan]} messages
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-muted">
                  <div
                    className="h-1.5 rounded-full bg-primary"
                    style={{
                      width: `${
                        ((usage?.daily_message_count || 0) /
                          DAILY_MESSAGE_LIMIT[user_profile.plan]) *
                        100
                      }%`,
                    }}
                  />
                </div>
              </div>
              {/* Pro Model Usage */}
              {user_profile.plan !== 'free' && (
                <div className="flex flex-col gap-y-2">
                  <div className="flex justify-between">
                    <div className="flex items-center gap-x-2">
                      <span className="text-secondary-foreground text-sm">
                        Pro Model
                      </span>
                      <p className="text-muted-foreground text-xs">
                        {DAILY_PRO_MODEL_MESSAGE_LIMIT[user_profile.plan]}{' '}
                        messages per day
                      </p>
                    </div>
                    <span className="font-medium text-sm">
                      {usageLoading ? (
                        <Spinner className="mr-1 size-3" />
                      ) : (
                        (usage?.daily_pro_model_message_count ?? 0)
                      )}{' '}
                      / {DAILY_PRO_MODEL_MESSAGE_LIMIT[user_profile.plan]}{' '}
                      messages
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-muted">
                    <div
                      className="h-1.5 rounded-full bg-primary"
                      style={{
                        width: `${
                          ((usage?.daily_pro_model_message_count || 0) /
                            DAILY_PRO_MODEL_MESSAGE_LIMIT[user_profile.plan]) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            {/* LLML Usage label */}
            <div className="flex w-full items-center justify-between">
              <h3 className="mb-3 font-medium text-sm">LLML Browser Usage</h3>
              <Button
                variant={'outline'}
                size={'sm'}
                onClick={resetLLMLUsage}
                className="group/resetUsage"
              >
                <RefreshCw className="size-4 transition-all duration-300 ease-out group-active/resetUsage:rotate-90" />
                Refresh
              </Button>
            </div>
            {/* LLML Browser Usage */}
            <div className="flex flex-col gap-y-4 rounded-lg bg-background py-6 md:p-4">
              <div className="flex flex-col gap-y-2">
                <div className="flex justify-between">
                  <div className="flex items-center gap-x-2">
                    <span className="text-secondary-foreground text-sm">
                      URL Read Limit
                    </span>
                    <p className="text-muted-foreground text-xs">
                      {MONTHLY_LLML_READ_LIMIT[user_profile.plan]} pages per
                      month
                    </p>
                  </div>
                  <span className="flex items-center gap-x-0 font-medium text-sm">
                    {usageLoading ? (
                      <Spinner className="mr-1 size-3" />
                    ) : (
                      (usage?.monthly_llml_read_count ?? 0)
                    )}{' '}
                    / {MONTHLY_LLML_READ_LIMIT[user_profile.plan]} pages per
                    month
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-muted">
                  <div
                    className="h-1.5 rounded-full bg-primary"
                    style={{
                      width: `${
                        ((usage?.monthly_llml_read_count || 0) /
                          MONTHLY_LLML_READ_LIMIT[user_profile.plan]) *
                        100
                      }%`,
                    }}
                  />
                </div>
              </div>
              {/* Links Usage */}
              <div className="flex flex-col gap-y-2">
                <div className="flex justify-between">
                  <div className="flex items-center gap-x-2">
                    <span className="text-secondary-foreground text-sm">
                      Website Links Limit ( generate sitemap )
                    </span>
                    <p className="text-muted-foreground text-xs">
                      {MONTHLY_LLML_LINKS_LIMIT[user_profile.plan]} requests per
                      month
                    </p>
                  </div>
                  <span className="font-medium text-sm">
                    {usageLoading ? (
                      <Spinner className="mr-1 size-3" />
                    ) : (
                      (usage?.monthly_llml_links_count ?? 0)
                    )}{' '}
                    / {MONTHLY_LLML_LINKS_LIMIT[user_profile.plan]} requests
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-muted">
                  <div
                    className="h-1.5 rounded-full bg-primary"
                    style={{
                      width: `${
                        ((usage?.monthly_llml_links_count || 0) /
                          MONTHLY_LLML_LINKS_LIMIT[user_profile.plan]) *
                        100
                      }%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="font-semibold text-xl">Security</h2>
            <div className="border-b" />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="email">Reset Password</Label>
            <Button
              variant="outline"
              id="reset_password"
              className="group/resetPassword"
              onClick={handleResetPassword}
            >
              <RotateCcwKey className="size-4 transition-all duration-300 ease-out group-active/resetPassword:rotate-90" />
              Reset
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

function BillingContent() {
  const { userProfileWithActiveSub, closeDialog } = usePreferencesDialog();
  const router = useRouter();
  const pathname = usePathname();
  const isNavigatingRef = useRef(false);
  const [isLoading, setIsLoading] = useState(false);

  // Effect to close dialog when navigation to pricing page is complete
  useEffect(() => {
    if (isNavigatingRef.current && pathname === '/pricing') {
      closeDialog();
      isNavigatingRef.current = false;
    }
  }, [pathname, closeDialog]);

  const user_profile = userProfileWithActiveSub;
  const user_subscription = userProfileWithActiveSub?.subscriptions?.[0];
  const user_sub_price = user_subscription?.prices;
  const user_sub_product = user_sub_price?.products;

  const handleSubscribeButtonClick = async () => {
    setIsLoading(true);
    if (!user_subscription) {
      // Set navigating flag to true
      isNavigatingRef.current = true;
      // Navigate to pricing page
      router.push('/pricing');
      setIsLoading(false);
      return;
    }

    if (user_subscription?.id) {
      const billingPortalUrl = await createStripePortal('/');
      window.open(billingPortalUrl, '_blank');
    }

    setIsLoading(false);
  };

  const currentPlan = user_subscription?.id ? user_sub_product?.name : 'Free';

  // Determine which column to highlight based on current plan
  const isPlanGuest =
    currentPlan === 'Guest' || (!user_subscription && !user_profile);
  const isPlanFree =
    currentPlan === 'Free' || (!user_subscription && !!user_profile);
  const isPlanHobby = currentPlan === 'Hobby';
  const isPlanPro = currentPlan === 'Pro';

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="font-semibold text-xl">Billing Information</h2>
        <Separator />
      </div>

      <div className="space-y-4">
        {/* Current Plan Card */}

        <div className="flex flex-col rounded-lg border p-4 shadow-sm">
          <h3 className="mb-4 font-medium">Current Plan</h3>

          <div className="flex items-center justify-between gap-x-2">
            <Badge variant="default">{currentPlan}</Badge>
            <Button
              variant="outline"
              size="lg"
              disabled={isLoading}
              onClick={handleSubscribeButtonClick}
            >
              {isLoading
                ? 'Opening Billing Portal'
                : user_subscription
                  ? 'Manage Subscription'
                  : 'Upgrade'}
            </Button>
          </div>
        </div>

        {/* Subscription Details Card */}
        {user_subscription && (
          <div className="flex w-full items-center justify-between rounded-lg border p-4">
            <div className="space-y-2">
              <p className="font-medium">Current Plan Details</p>
              <ul className="space-y-1">
                <li className="flex items-center text-sm">
                  <Check className="mr-2 size-4 text-green-500" />
                  <span className="capitalize">
                    {user_subscription?.status}
                  </span>
                </li>
                <li className="flex items-center text-sm">
                  <Check className="mr-2 size-4 text-green-500" />
                  {user_sub_price?.currency === 'usd'
                    ? '$'
                    : `${user_sub_price?.currency} `}
                  {user_sub_price?.unit_amount &&
                    user_sub_price?.unit_amount / 100}{' '}
                  / {user_sub_price?.interval}
                </li>
              </ul>
            </div>

            <Button
              size="sm"
              variant="link"
              disabled={isLoading}
              className="border text-muted-foreground hover:text-primary"
              onClick={() => router.push('/pricing')}
            >
              Check Pricing Page
            </Button>
          </div>
        )}

        {/* Plan Comparison Table */}
        <div className="space-y-3 rounded-lg border p-4">
          <p className="font-medium">Plan Comparison</p>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[150px]">Feature</TableHead>
                  <TableHead
                    className={isPlanGuest ? 'bg-accent font-medium' : ''}
                  >
                    Guest
                  </TableHead>
                  <TableHead
                    className={isPlanFree ? 'bg-accent font-medium' : ''}
                  >
                    Free
                  </TableHead>
                  <TableHead
                    className={isPlanHobby ? 'bg-accent font-medium' : ''}
                  >
                    Hobby
                  </TableHead>
                  <TableHead
                    className={isPlanPro ? 'bg-accent font-medium' : ''}
                  >
                    Pro
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium">Rate Limit</TableCell>
                  <TableCell className={isPlanGuest ? 'bg-accent/50' : ''}>
                    {PLAN_LIMITS_PER_MIN.guest} / min
                  </TableCell>
                  <TableCell className={isPlanFree ? 'bg-accent/50' : ''}>
                    {PLAN_LIMITS_PER_MIN.free} / min
                  </TableCell>
                  <TableCell className={isPlanHobby ? 'bg-accent/50' : ''}>
                    {PLAN_LIMITS_PER_MIN.hobby} / min
                  </TableCell>
                  <TableCell className={isPlanPro ? 'bg-accent/50' : ''}>
                    {PLAN_LIMITS_PER_MIN.pro} / min
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="text-nowrap font-medium">
                    Free Model Messages
                  </TableCell>
                  <TableCell className={isPlanGuest ? 'bg-accent/50' : ''}>
                    {DAILY_MESSAGE_LIMIT.guest} / day
                  </TableCell>
                  <TableCell className={isPlanFree ? 'bg-accent/50' : ''}>
                    {DAILY_MESSAGE_LIMIT.free} / day
                  </TableCell>
                  <TableCell className={isPlanHobby ? 'bg-accent/50' : ''}>
                    {DAILY_MESSAGE_LIMIT.hobby} / day
                  </TableCell>
                  <TableCell className={isPlanPro ? 'bg-accent/50' : ''}>
                    {DAILY_MESSAGE_LIMIT.pro} / day
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">
                    Pro Model Messages
                  </TableCell>
                  <TableCell className={isPlanGuest ? 'bg-accent/50' : ''}>
                    {DAILY_PRO_MODEL_MESSAGE_LIMIT.guest} / day
                  </TableCell>
                  <TableCell className={isPlanFree ? 'bg-accent/50' : ''}>
                    {DAILY_PRO_MODEL_MESSAGE_LIMIT.free} / day
                  </TableCell>
                  <TableCell className={isPlanHobby ? 'bg-accent/50' : ''}>
                    {DAILY_PRO_MODEL_MESSAGE_LIMIT.hobby} / day
                  </TableCell>
                  <TableCell className={isPlanPro ? 'bg-accent/50' : ''}>
                    {DAILY_PRO_MODEL_MESSAGE_LIMIT.pro} / day
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">File Uploads</TableCell>
                  <TableCell className={isPlanGuest ? 'bg-accent/50' : ''}>
                    {DAILY_FILE_UPLOAD_LIMIT.guest} / day
                  </TableCell>
                  <TableCell className={isPlanFree ? 'bg-accent/50' : ''}>
                    {DAILY_FILE_UPLOAD_LIMIT.free} / day
                  </TableCell>
                  <TableCell className={isPlanHobby ? 'bg-accent/50' : ''}>
                    {DAILY_FILE_UPLOAD_LIMIT.hobby} / day
                  </TableCell>
                  <TableCell className={isPlanPro ? 'bg-accent/50' : ''}>
                    {DAILY_FILE_UPLOAD_LIMIT.pro} / day
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">LLML Links</TableCell>
                  <TableCell className={isPlanGuest ? 'bg-accent/50' : ''}>
                    {MONTHLY_LLML_LINKS_LIMIT.guest} / month
                  </TableCell>
                  <TableCell className={isPlanFree ? 'bg-accent/50' : ''}>
                    {MONTHLY_LLML_LINKS_LIMIT.free} / month
                  </TableCell>
                  <TableCell className={isPlanHobby ? 'bg-accent/50' : ''}>
                    {MONTHLY_LLML_LINKS_LIMIT.hobby} / month
                  </TableCell>
                  <TableCell className={isPlanPro ? 'bg-accent/50' : ''}>
                    {MONTHLY_LLML_LINKS_LIMIT.pro} / month
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">LLML Reads</TableCell>
                  <TableCell className={isPlanGuest ? 'bg-accent/50' : ''}>
                    {MONTHLY_LLML_READ_LIMIT.guest} / month
                  </TableCell>
                  <TableCell className={isPlanFree ? 'bg-accent/50' : ''}>
                    {MONTHLY_LLML_READ_LIMIT.free} / month
                  </TableCell>
                  <TableCell className={isPlanHobby ? 'bg-accent/50' : ''}>
                    {MONTHLY_LLML_READ_LIMIT.hobby} / month
                  </TableCell>
                  <TableCell className={isPlanPro ? 'bg-accent/50' : ''}>
                    {MONTHLY_LLML_READ_LIMIT.pro} / month
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
}

function AppearanceContent() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="font-semibold text-xl">Appearance</h2>
        <Separator />
      </div>
      <div className="flex items-center justify-between">
        <Label htmlFor="theme" className="text-base">
          Customize how LLM.ai looks on your device
        </Label>
      </div>
      <ThemeGroupToggle
        withLabel
        className="w-full gap-x-2 rounded-none border-none"
        buttonClassName="w-full border !rounded-md py-4 h-24 text-muted-foreground"
      />
    </div>
  );
}

function AboutContent() {
  const { closeDialog } = usePreferencesDialog();
  const router = useRouter();
  const pathname = usePathname();
  const isNavigatingRef = useRef<string | null>(null);

  // Effect to close dialog when navigation to policy pages is complete
  useEffect(() => {
    if (
      isNavigatingRef.current &&
      (pathname === '/private-policy' ||
        pathname === '/terms-of-service' ||
        pathname === '/pricing' ||
        pathname === '/')
    ) {
      closeDialog();
      isNavigatingRef.current = null;
    }
  }, [pathname, closeDialog]);

  const handleNavigation = useCallback(
    (path: string) => {
      // Set navigating flag with the target path
      isNavigatingRef.current = path;
      // Navigate to the page
      router.push(path);
    },
    [router],
  );

  const LinkStyles =
    'border rounded-md p-2 text-center bg-card text-muted-foreground hover:text-primary transition-all duration-300 ease-out hover:bg-accent flex items-center justify-center';

  return (
    <div className="space-y-6">
      <div className="space-y-2 rounded-lg border p-4">
        <h2 className="mb-4 font-semibold text-xl">Links</h2>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-2">
          <button
            type="button"
            onClick={() => handleNavigation('/')}
            className={LinkStyles}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNavigation('/pricing')}
            className={LinkStyles}
          >
            Pricing
          </button>
        </div>
      </div>

      <div className="space-y-2 rounded-lg border p-4">
        <h2 className="mb-4 font-semibold text-xl">Featurebase</h2>
        <button
          type="button"
          onClick={() => handleNavigation('https://llml.featurebase.app')}
          className={cn(LinkStyles, 'w-full')}
        >
          Featurebase
        </button>
      </div>

      <div className="space-y-2 rounded-lg border p-4">
        <h2 className="mb-4 font-semibold text-xl">Contacts</h2>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
          <a
            target="_blank"
            rel="noopener noreferrer"
            href="https://x.com/felixlyu_1018"
            className={LinkStyles}
          >
            <XIcon className="mr-2 size-4" /> Me
          </a>
          <a
            target="_blank"
            rel="noopener noreferrer"
            href="https://github.com/lumpinif"
            className={LinkStyles}
          >
            <GithubIcon className="mr-2 size-4" /> Github
          </a>
          <Link
            href={`mailto:${CONTACT_EMAIL}`}
            className={LinkStyles}
            target="_blank"
          >
            <Mail className="mr-2 size-4" /> Contact email
          </Link>
        </div>
      </div>

      <div className="space-y-2 rounded-lg border p-4">
        <h2 className="mb-4 font-semibold text-xl">Terms & privacy</h2>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-2">
          <button
            type="button"
            onClick={() => handleNavigation('/private-policy')}
            className={LinkStyles}
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => handleNavigation('/terms-of-service')}
            className={LinkStyles}
          >
            Terms of Service
          </button>
        </div>
      </div>

      <div className="space-y-2 rounded-lg border p-4">
        <h2 className="mb-4 font-semibold text-xl">Additional</h2>
        <FooterAddress />
      </div>
    </div>
  );
}

function DeveloperContent() {
  const { isDeveloperMode, toggleDeveloperMode } = useDeveloperMode();

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-medium text-lg">Developer Settings</h3>
        <p className="text-muted-foreground text-sm">
          Configure developer-specific settings and tools.
        </p>
      </div>
      <Separator />

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="debug-mode">Debug Mode</Label>
            <p className="text-muted-foreground text-sm">
              Show debugging information in the chat interface
            </p>
          </div>
          <Switch
            id="debug-mode"
            checked={isDeveloperMode}
            onCheckedChange={toggleDeveloperMode}
          />
        </div>

        <div className="rounded-md bg-muted p-4 text-sm">
          <p className="text-muted-foreground">
            When debug mode is enabled, a debugger panel will be available in
            the chat interface showing detailed information about the current
            chat session, messages, and API responses.
          </p>
        </div>
      </div>
    </div>
  );
}

function FeedbackContent() {
  const { guestId } = usePreferencesDialog();

  const [feedbackType, setFeedbackType] = useState('suggestion');
  const [isPending, startTransition] = useTransition();
  const [formState, setFormState] = useState<{
    message: string;
    success?: boolean;
    error?: string;
  }>({
    message: '',
  });

  // Get user/guest ID from context or cookies if available
  // For now, we'll use a placeholder

  // Form action using Next.js 15 patterns
  const formAction = async (formData: FormData): Promise<void> => {
    const message = formData.get('message') as string;

    if (!message?.trim()) {
      setFormState({
        ...formState,
        success: false,
        error: 'Please enter your feedback message',
      });
      return;
    }

    startTransition(async () => {
      try {
        const result = await sendFeedback({
          message,
          type: feedbackType,
          guestId: guestId ?? '',
        });

        if (result.success) {
          setFormState({
            message: '',
            success: true,
            error: undefined,
          });
        } else {
          setFormState({
            ...formState,
            success: false,
            error: result.error || 'Failed to submit feedback',
          });
        }
      } catch (error) {
        setFormState({
          ...formState,
          success: false,
          error:
            error instanceof Error
              ? error.message
              : 'An unexpected error occurred',
        });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-medium text-lg">Send Feedback</h3>
        <p className="text-muted-foreground text-sm">
          Help us improve llml by sharing your thoughts and suggestions.
        </p>
      </div>
      <Separator />
      <h2 className="font-semibold">Use Featurebase to request a feature</h2>
      <a
        href="https://llml.featurebase.app"
        target="_blank"
        rel="noopener noreferrer"
        className={cn(buttonVariants({ variant: 'outline' }), 'w-full')}
      >
        Go to Featurebase
      </a>

      <Separator />

      <form action={formAction} className="space-y-4">
        <div className="space-y-2">
          <h2 className="font-semibold">Or send us a private message here</h2>
          <Label htmlFor="feedback-type">Message Type</Label>
          <div className="flex flex-wrap gap-2">
            {['suggestion', 'bug', 'feature', 'other'].map((type) => (
              <Button
                key={type}
                variant={feedbackType === type ? 'default' : 'outline'}
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  setFeedbackType(type);
                }}
                type="button"
                className="capitalize"
                disabled={isPending}
              >
                {type}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="message">Your Message</Label>
          <textarea
            id="message"
            name="message"
            value={formState.message}
            onChange={(e) =>
              setFormState({ ...formState, message: e.target.value })
            }
            placeholder="Tell us what you think..."
            className="min-h-[200px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isPending}
          />
        </div>

        {formState.error && (
          <div className="rounded-md bg-destructive/10 p-3 text-destructive text-sm">
            {formState.error}
          </div>
        )}

        {formState.success && (
          <div className="rounded-md bg-green-500/10 p-3 text-green-600 text-sm dark:text-green-400">
            Your feedback has been submitted successfully. Thank you!
          </div>
        )}

        <SubmitButton
          className="w-full"
          disabled={!formState.message.trim() || isPending}
          pendingText="Submitting..."
        >
          Submit Feedback
        </SubmitButton>

        <div className="p-2 text-sm">
          <p className="text-muted-foreground">
            Thank you for taking the time to provide feedback. Your input helps
            us make llml better for everyone.
          </p>
        </div>
      </form>
    </div>
  );
}

// function ConnectedAccountsContent() {
//   const connectedAccounts = [
//     { name: 'Google', connected: true },
//     { name: 'GitHub', connected: false },
//     { name: 'Twitter', connected: false },
//   ];

//   return (
//     <div className="space-y-4">
//       <div className="space-y-2">
//         <h2 className="font-semibold text-xl">Connected Accounts</h2>
//         <Separator />
//       </div>
//       <div className="space-y-3">
//         {connectedAccounts.map((account) => (
//           <div
//             key={account.name}
//             className="flex items-center justify-between rounded-lg border p-3"
//           >
//             <div className="flex items-center gap-2">
//               <div className="flex size-8 items-center justify-center rounded-full bg-muted">
//                 {account.name === 'Google' && <Globe className="size-4" />}
//                 {account.name === 'GitHub' && <Code className="size-4" />}
//                 {account.name === 'Twitter' && (
//                   <MessageCircle className="size-4" />
//                 )}
//               </div>
//               <div>
//                 <p className="font-medium">{account.name}</p>
//                 <p className="text-muted-foreground text-xs">
//                   {account.connected ? 'Connected' : 'Not connected'}
//                 </p>
//               </div>
//             </div>
//             <Button variant="outline" size="sm">
//               {account.connected ? 'Disconnect' : 'Connect'}
//             </Button>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }
