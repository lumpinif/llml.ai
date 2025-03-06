'use client';

import { logOutAction } from '@llml/supabase/auth';
import { Icons } from '@llml/ui/components/icons';
import { Button, type ButtonProps } from '@llml/ui/components/ui/button';
import { DropdownMenuItem } from '@llml/ui/components/ui/dropdown-menu';
import { useRouter } from 'next/navigation';

interface LogOutProps {
  variant?: 'button' | 'dropdownItem';
  buttonProps?: ButtonProps;
}

export function LogOutButton({ variant = 'button', buttonProps }: LogOutProps) {
  const router = useRouter();

  const handleSignOut = async () => {
    await logOutAction();
    router.push('/');
    router.refresh();
  };

  if (variant === 'dropdownItem') {
    return (
      <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer">
        <Icons.SignOut />
        Log out
      </DropdownMenuItem>
    );
  }

  return (
    <Button
      onClick={handleSignOut}
      variant="outline"
      className="flex w-full items-center gap-2"
      {...buttonProps}
    >
      <Icons.SignOut className="size-4" />
      <span>Log out</span>
    </Button>
  );
}
