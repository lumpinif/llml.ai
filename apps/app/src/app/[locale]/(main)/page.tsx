import { LogOut } from '@/components/auth/log-out';
import InputWithSearch from '@/components/chat/input-with-search';
import { getI18n } from '@/locales/server';
import { getUserProfileCached } from '@llml/supabase/queries';
import { Suspense } from 'react';

export const metadata = {
  title: 'llml.ai main page',
};

export default async function MainPage() {
  const user_profile = await getUserProfileCached();
  const t = await getI18n();

  return (
    // <div className="flex h-full flex-col items-center justify-center">
    //   <div className="flex flex-col items-center justify-center gap-4">
    //     <p>{t('welcome', { name: user_profile?.email })}</p>
    //     {user_profile && <LogOut />}
    //   </div>
    // </div>

    <Suspense>
      <InputWithSearch />
    </Suspense>
  );
}
