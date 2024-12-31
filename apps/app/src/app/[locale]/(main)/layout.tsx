export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <section className="w-full max-w-md lg:max-w-2xl">{children}</section>;
}
