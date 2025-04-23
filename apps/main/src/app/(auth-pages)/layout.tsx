import AuthShell from '@/components/auth/auth-shell';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <section className="flex size-full flex-1 items-center justify-center">
      <AuthShell className="w-full max-w-md border-none bg-transparent px-3 py-2 shadow-none">
        {children}
      </AuthShell>
    </section>
  );
}
