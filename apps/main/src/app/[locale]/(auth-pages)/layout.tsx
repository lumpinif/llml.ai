import DemoShell from '@/components/auth/demo-shell';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <section className="flex h-full w-full flex-1 items-center justify-center">
      <DemoShell className="w-full max-w-md">{children}</DemoShell>
    </section>
  );
}
