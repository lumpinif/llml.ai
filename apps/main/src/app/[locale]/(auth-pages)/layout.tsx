import DemoShell from '@/components/auth/demo-shell';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <section className="w-full max-w-md">
      <DemoShell>{children}</DemoShell>
    </section>
  );
}
