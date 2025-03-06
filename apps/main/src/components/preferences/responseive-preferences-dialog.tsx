'use client';

import { Button } from '@llml/ui/components/ui/button';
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

import {
  Check,
  Code,
  CreditCard,
  Globe,
  MessageCircle,
  Paintbrush,
  Shield,
  UserRound,
} from 'lucide-react';

import { ThemeGroupToggle } from '@/components/theme/theme-toggle';
import { createStripePortal } from '@llml/supabase/stripe/server';
import type { Profile } from '@llml/supabase/types';
import GithubIcon from '@llml/ui/components/icons/github-icon';
import XIcon from '@llml/ui/components/icons/x-icon';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@llml/ui/components/ui/avatar';
import { Badge } from '@llml/ui/components/ui/badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@llml/ui/components/ui/card';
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
import { useMediaQuery } from '@llml/ui/hooks/use-media-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { LogOutButton } from '../auth/log-out-button';
import type { SubscriptionWithPriceAndProduct } from '../pricing';

// This is sample data.
const data = {
  nav: [
    { name: 'Account', icon: UserRound },
    { name: 'Appearance', icon: Paintbrush },
    { name: 'Billing', icon: CreditCard },
    { name: 'Contacts & terms', icon: Shield },
    // { name: 'Connected accounts', icon: Link },
    // { name: 'Language & region', icon: Globe },
  ],
};

export interface userProfileWithActiveSub extends Profile {
  subscriptions: SubscriptionWithPriceAndProduct[] | null;
}

export interface ResponsiveAccountDialogProps {
  children?: React.ReactNode;
  trigger?: React.ReactNode | boolean;
  userProfileWithActiveSub?: userProfileWithActiveSub | null;
  defaultOpen?: boolean;
  open?: boolean;
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
}

export function ResponsivePreferencesDialog({
  children,
  trigger,
  userProfileWithActiveSub,
  defaultOpen = false,
  open: openProp,
  setOpen: setOpenProp,
}: ResponsiveAccountDialogProps) {
  // Use local state as fallback if no external state is provided
  const [localOpen, setLocalOpen] = React.useState(defaultOpen);

  // Use either the provided state or local state
  const isOpen = openProp !== undefined ? openProp : localOpen;
  const setIsOpen = setOpenProp || setLocalOpen;

  const [activeSection, setActiveSection] = React.useState('Account');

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
        return (
          <AccountContent userProfileWithActiveSub={userProfileWithActiveSub} />
        );
      case 'Billing':
        return (
          <BillingContent userProfileWithActiveSub={userProfileWithActiveSub} />
        );
      case 'Appearance':
        return <AppearanceContent />;
      case 'Contacts & terms':
        return <ContactsTermsContent />;
      //   case 'Language & region':
      //     return <LanguageContent />;
      // case 'Connected accounts':
      //   return <ConnectedAccountsContent />;
      default:
        return (
          <AccountContent userProfileWithActiveSub={userProfileWithActiveSub} />
        );
    }
  };

  if (isDesktop) {
    return (
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>{trigger}</DialogTrigger>
        <DialogContent className="overflow-hidden bg-background p-0 sm:max-w-xl md:max-h-[700px] md:max-w-2xl lg:max-w-3xl xl:max-w-4xl 2xl:max-w-5xl">
          <DialogTitle className="sr-only hidden">Account Settings</DialogTitle>
          <DialogDescription className="sr-only hidden">
            Make changes to your account here.
          </DialogDescription>
          <SidebarProvider className="items-start">
            <Sidebar collapsible="none" className="hidden md:flex">
              <SidebarContent className="p-2">
                <SidebarGroup>
                  <SidebarGroupLabel>Preferences</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu>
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
            <main
              className="flex h-[700px] flex-1 flex-col overflow-hidden"
              aria-labelledby="dialog-title"
            >
              <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
                {renderContent()}
              </div>
            </main>
          </SidebarProvider>
        </DialogContent>
        {children}
      </Dialog>
    );
  }

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger asChild>{trigger}</DrawerTrigger>
      <DrawerContent className="min-h-[calc(55svh)]">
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
} // Content components for each section
interface ContentProps extends ResponsiveAccountDialogProps {}

function AccountContent({ userProfileWithActiveSub }: ContentProps) {
  const user_profile = userProfileWithActiveSub;
  const user_subscription = userProfileWithActiveSub?.subscriptions?.[0];
  const user_sub_price = user_subscription?.prices;
  const user_sub_product = user_sub_price?.products;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-x-4">
          <h2 className="font-semibold text-xl">Account</h2>
          <Badge className="mb-0.2">
            {user_subscription?.id ? user_sub_product?.name : 'Free'}
          </Badge>
        </div>
        <Separator />
      </div>
      <div className="flex items-center gap-x-4">
        <Avatar className="size-16 rounded-full">
          <AvatarImage
            src={user_profile?.avatar_url ?? undefined}
            alt={user_profile?.username as string}
          />
          <AvatarFallback className="rounded-full border bg-background-subtle">
            {user_profile?.username?.slice(0, 2).toUpperCase() ||
              user_profile?.email?.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="grid gap-2">
          <span
            className="font-medium text-muted-foreground text-xl"
            id="fullName"
          >
            {user_profile?.full_name ||
              user_profile?.username?.slice(0, 2) ||
              user_profile?.email?.slice(0, 4)}
          </span>
        </div>
        <div className="ml-auto md:mr-2">
          <LogOutButton buttonProps={{ variant: 'destructive' }} />
        </div>
      </div>
      <div className="space-y-2">
        <h2 className="font-semibold text-xl">Account Information</h2>
        <Separator />
      </div>
      <div className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="email" className="text-lg">
            Email
          </Label>
          <span className="text-muted-foreground" id="email">
            {user_profile?.email || 'your@email.com'}
          </span>
        </div>
      </div>
    </div>
  );
}

interface BillingContentProps extends ResponsiveAccountDialogProps {}

function BillingContent({ userProfileWithActiveSub }: BillingContentProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState(false);
  const user_subscription = userProfileWithActiveSub?.subscriptions?.[0];
  const user_sub_price = user_subscription?.prices;
  const user_sub_product = user_sub_price?.products;

  const currentPlan = user_subscription?.id ? user_sub_product?.name : 'Free';

  const handleSubscribeButtonClick = async () => {
    setIsLoading(true);
    if (!user_subscription) {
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

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h2 className="font-semibold text-xl">Billing Information</h2>
        <Separator />
      </div>
      <div className="space-y-4 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="mb-2 font-medium">Current Plan</h3>
            <Badge variant="default">{currentPlan}</Badge>
          </div>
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

        <div className="space-y-2">
          <p className="font-medium text-sm">Current Plan Details</p>
          <ul className="space-y-1">
            <li className="flex items-center text-sm">
              <Check className="mr-2 size-4 text-green-500" />
              <span className="capitalize">{user_subscription?.status}</span>
            </li>
            <li className="flex items-center text-sm">
              <Check className="mr-2 size-4 text-green-500" />
              {user_sub_price?.currency === 'usd'
                ? '$'
                : `${user_sub_price?.currency} `}
              {user_sub_price?.unit_amount && user_sub_price?.unit_amount / 100}{' '}
              / {user_sub_price?.interval}
            </li>
          </ul>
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

function ContactsTermsContent() {
  const LinkStyles =
    'border rounded-md p-2 text-center bg-card text-muted-foreground hover:text-primary transition-all duration-300 ease-out hover:bg-accent flex items-center justify-center';
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="font-semibold text-xl">Contacts</h2>
        <Separator />
      </div>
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
        <Link href="mailto:support@llml.ai" className={LinkStyles}>
          Contact email
        </Link>
      </div>

      <div className="space-y-2">
        <h2 className="font-semibold text-xl">Terms & privacy</h2>
        <Separator />
      </div>

      <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
        <Link href="/private-policy" className={LinkStyles}>
          Privacy Policy
        </Link>
        <Link href="/terms-of-service" className={LinkStyles}>
          Terms of Service
        </Link>
      </div>
    </div>
  );
}

function ConnectedAccountsContent() {
  const connectedAccounts = [
    { name: 'Google', connected: true },
    { name: 'GitHub', connected: false },
    { name: 'Twitter', connected: false },
  ];

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h2 className="font-semibold text-xl">Connected Accounts</h2>
        <Separator />
      </div>
      <div className="space-y-3">
        {connectedAccounts.map((account) => (
          <div
            key={account.name}
            className="flex items-center justify-between rounded-lg border p-3"
          >
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-full bg-muted">
                {account.name === 'Google' && <Globe className="size-4" />}
                {account.name === 'GitHub' && <Code className="size-4" />}
                {account.name === 'Twitter' && (
                  <MessageCircle className="size-4" />
                )}
              </div>
              <div>
                <p className="font-medium">{account.name}</p>
                <p className="text-muted-foreground text-xs">
                  {account.connected ? 'Connected' : 'Not connected'}
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm">
              {account.connected ? 'Disconnect' : 'Connect'}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
