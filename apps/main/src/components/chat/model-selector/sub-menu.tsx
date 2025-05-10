import type { Model } from '@/lib/ai/models';
import { Separator } from '@llml/ui/components/ui/separator';
import { cn } from '@llml/ui/lib/utils';
import { Brain, Image } from '@phosphor-icons/react';
import { Wrench } from 'lucide-react';

type SubMenuProps = {
  hoveredModelData: Model;
  className?: string;
};

export function SubMenu({ hoveredModelData, className }: SubMenuProps) {
  return (
    <div
      className={cn(
        'flex w-[300px] flex-col gap-4 rounded-md border p-4',
        className,
      )}
    >
      <div className="flex items-center gap-3">
        {hoveredModelData?.icon && <hoveredModelData.icon className="size-5" />}
        <h3 className="font-medium text-lg">{hoveredModelData.name}</h3>
      </div>

      <p className="text-muted-foreground text-sm">
        {hoveredModelData.description}
      </p>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-muted-foreground">Provider</span>
          <span className="font-medium capitalize">
            {hoveredModelData.provider}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-muted-foreground">Model ID</span>
          <span className="text-muted-foreground text-xs">
            {String(hoveredModelData.id)}
          </span>
        </div>

        {hoveredModelData.context && (
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-muted-foreground">Context</span>
            <span className="text-muted-foreground capitalize">
              {hoveredModelData.context?.max_tokens} Tokens |{' '}
              {hoveredModelData.context?.words_length} Words |{' '}
              {hoveredModelData.context?.pages_length} Pages
            </span>
          </div>
        )}

        {hoveredModelData.metrics && (
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-muted-foreground">Speed</span>
            <div className="relative flex items-center gap-1">
              {/* Gradient mask for first bar */}
              {/* <div className="absolute left-0 z-10 h-1.5 w-4 bg-gradient-to-r from-popover to-transparent" /> */}

              {/* Gradient mask for last bar */}
              {/* <div className="absolute right-0 z-10 h-1.5 w-4 bg-gradient-to-l from-popover to-transparent" /> */}

              {Array.from({ length: 5 }).map((_, i) => {
                // Define gradient colors based on index
                const getSpeedColor = () => {
                  if (i >= (hoveredModelData.metrics?.speed || 0)) {
                    return 'bg-muted text-muted-foreground';
                  }

                  // Color gradient from light to intense based on index
                  switch (i) {
                    case 0:
                      return 'bg-emerald-600 dark:bg-emerald-400';
                    case 1:
                      return 'bg-emerald-500 dark:bg-emerald-500';
                    case 2:
                      return 'bg-emerald-400 dark:bg-emerald-600';
                    case 3:
                      return 'bg-emerald-300 dark:bg-emerald-700';
                    case 4:
                      return 'bg-emerald-200 dark:bg-emerald-800';
                    default:
                      return 'bg-primary';
                  }
                };

                return (
                  <div
                    key={`speed-${i}`}
                    className={cn(
                      'relative z-0 h-1.5 w-9 rounded-full',
                      getSpeedColor(),
                    )}
                  />
                );
              })}
            </div>
          </div>
        )}

        {hoveredModelData.metrics && (
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-muted-foreground">
              Intelligence
            </span>
            <div className="relative flex items-center gap-1">
              {/* Gradient mask for first bar */}
              {/* <div className="absolute left-0 z-10 h-1.5 w-4 bg-gradient-to-r from-popover to-transparent" /> */}

              {/* Gradient mask for last bar */}
              {/* <div className="absolute right-0 z-10 h-1.5 w-4 bg-gradient-to-l from-popover to-transparent" /> */}

              {Array.from({ length: 5 }).map((_, i) => {
                // Define gradient colors based on index
                const getIntelligenceColor = () => {
                  if (i >= (hoveredModelData.metrics?.intelligence || 0)) {
                    return 'bg-muted text-muted-foreground';
                  }

                  // Color gradient from light to intense based on index
                  switch (i) {
                    case 0:
                      return 'bg-blue-600 dark:bg-blue-400';
                    case 1:
                      return 'bg-blue-500 dark:bg-blue-500';
                    case 2:
                      return 'bg-blue-400 dark:bg-blue-600';
                    case 3:
                      return 'bg-blue-300 dark:bg-blue-700';
                    case 4:
                      return 'bg-blue-200 dark:bg-blue-800';
                    default:
                      return 'bg-primary';
                  }
                };

                return (
                  <div
                    key={`intelligence-${i}`}
                    className={cn(
                      'relative z-0 h-1.5 w-9 rounded-full',
                      getIntelligenceColor(),
                    )}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>

      <Separator />

      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-muted-foreground">Features</span>
          <div className="flex flex-wrap gap-1">
            {hoveredModelData.features?.find((f) => f.id === 'file-upload')
              ?.enabled && (
              <div className="flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-700 text-xs dark:bg-emerald-800 dark:text-emerald-100">
                <Image className="size-3" />
                <span>Vision</span>
              </div>
            )}

            {hoveredModelData.features?.find((f) => f.id === 'tool-use')
              ?.enabled && (
              <div className="flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 text-indigo-700 text-xs dark:bg-indigo-800 dark:text-indigo-100">
                <Wrench className="size-3" />
                <span>Tools</span>
              </div>
            )}

            {hoveredModelData.features?.find((f) => f.id === 'reasoning')
              ?.enabled && (
              <div className="flex items-center gap-1 rounded-full bg-fuchsia-100 px-2 py-0.5 text-fuchsia-700 text-xs dark:bg-fuchsia-800 dark:text-fuchsia-100">
                <Brain className="size-3" />
                <span>Reasoning</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
