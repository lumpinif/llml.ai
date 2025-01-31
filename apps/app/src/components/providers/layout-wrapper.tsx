import { ScrollArea } from '@llml/ui/components/ui/scroll-area';

export default function LayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ScrollArea className="relative mr-0.5 mb-1 flex-1 px-4 pt-0 pb-3">
      <main className="flex size-full flex-1 items-center justify-center">
        {children}
      </main>
    </ScrollArea>
  );
}
