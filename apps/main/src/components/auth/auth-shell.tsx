import { getI18n } from '@/locales/server';
import { Shell } from '../ui/shell';

export default async function AuthShell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const t = await getI18n();

  return (
    <Shell
      className={className}
      // header={{
      //   title: (
      //     <header className="flex w-full items-center justify-between">
      //       <span>{t('login.shellHeader')}</span>
      //       <span className="flex items-center gap-2">
      //         <span className="text-muted-foreground text-xs">
      //           {t('login.poweredBy')}
      //         </span>
      //         <Link
      //           target="_blank"
      //           rel="noopener noreferrer"
      //           href="https://next-safe-action.dev"
      //         >
      //           <NextSafeActionIcon className="size-4" />
      //         </Link>
      //         <Link
      //           target="_blank"
      //           rel="noopener noreferrer"
      //           href="https://supabase.com/docs/guides/auth"
      //         >
      //           <SupabaseIcon className="size-4" />
      //         </Link>
      //       </span>
      //     </header>
      //   ),
      // }}
    >
      {children}
    </Shell>
  );
}
