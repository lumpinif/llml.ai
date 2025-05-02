'use client';

import { memo, startTransition, useMemo, useOptimistic } from 'react';

import { setModelIdCookie } from '@/lib/ai/cookies';
import { MODELS_OPTIONS } from '@/lib/ai/models';
import { Button } from '@llml/ui/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@llml/ui/components/ui/dropdown-menu';
import { cn } from '@llml/ui/lib/utils';
import { ChevronDownIcon, CircleCheck } from 'lucide-react';

function ModelSelectorComponent({
  selectedModelId,
  className,
}: {
  selectedModelId: string;
} & React.ComponentProps<typeof Button>) {
  const [optimisticModelId, setOptimisticModelId] =
    useOptimistic(selectedModelId);

  const selectedModel = useMemo(
    () => MODELS_OPTIONS.find((model) => model.id === optimisticModelId),
    [optimisticModelId],
  );

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        asChild
        className={cn(
          'w-fit data-[state=open]:bg-accent data-[state=open]:text-accent-foreground',
          className,
        )}
      >
        <Button
          variant="ghost"
          className="px-2 text-muted-foreground text-sm outline-none transition-all duration-200 ease-out sm:focus-within:ring-0"
        >
          {selectedModel?.name}
          <ChevronDownIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[200px]">
        {MODELS_OPTIONS.map((model) => (
          <DropdownMenuItem
            data-active={model.id === optimisticModelId}
            key={model.id}
            onSelect={() => {
              startTransition(() => {
                setOptimisticModelId(model.id);
                setModelIdCookie(model.id);
              });
            }}
            className="group/item flex cursor-pointer flex-row items-center justify-between gap-4"
          >
            <div className="flex flex-col items-start gap-1 text-primary/80 transition-all duration-300 ease-out group-hover/item:text-primary group-data-[active=true]/item:text-primary">
              {model.name}
              {model.description && (
                <div className="text-muted-foreground text-xs">
                  {model.description}
                </div>
              )}
            </div>
            <div className="text-foreground opacity-0 group-data-[active=true]/item:opacity-100 dark:text-foreground">
              <CircleCheck className="size-4" />
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export const ModelSelector = memo(
  ModelSelectorComponent,
  (prevProps, nextProps) => {
    return prevProps.selectedModelId === nextProps.selectedModelId;
  },
);
