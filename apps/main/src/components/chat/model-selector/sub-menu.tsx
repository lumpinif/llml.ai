import { MODELS_PRO, type Model } from '@/lib/ai/models';
import { Badge } from '@llml/ui/components/ui/badge';
import { Separator } from '@llml/ui/components/ui/separator';
import { cn } from '@llml/ui/lib/utils';
import { Brain, Image } from '@phosphor-icons/react';
import { Star, Wrench } from 'lucide-react';
import { memo, useCallback, useMemo } from 'react';

type SubMenuProps = {
  hoveredModelData: Model;
  className?: string;
};

// Memoized feature badge component
const FeatureBadge = memo(function FeatureBadge({
  enabled,
  icon: Icon,
  label,
  bgClass,
  textClass,
}: {
  enabled?: boolean;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  label: string;
  bgClass: string;
  textClass: string;
}) {
  if (!enabled) return null;

  return (
    <div
      className={`flex items-center gap-1 rounded-full ${bgClass} px-2 py-0.5 ${textClass} text-xs`}
    >
      <Icon className="size-3" />
      <span>{label}</span>
    </div>
  );
});

// Memoized metric bar component
const MetricBar = memo(function MetricBar({
  value,
  index,
  getColorClass,
}: {
  value: number;
  index: number;
  getColorClass: (index: number, value: number) => string;
}) {
  return (
    <div
      className={cn(
        'relative z-0 h-1.5 w-9 rounded-full',
        getColorClass(index, value),
      )}
    />
  );
});

export const SubMenu = memo(function SubMenu({
  hoveredModelData,
  className,
}: SubMenuProps) {
  // Memoize the isPro check to prevent unnecessary recalculations
  const isPro = useMemo(
    () => MODELS_PRO.some((proModel) => proModel.id === hoveredModelData.id),
    [hoveredModelData.id],
  );

  // Memoize feature checks to prevent unnecessary recalculations
  const features = useMemo(() => {
    return {
      fileUpload: hoveredModelData.features?.find((f) => f.id === 'file-upload')
        ?.enabled,
      toolUse: hoveredModelData.features?.find((f) => f.id === 'tool-use')
        ?.enabled,
      reasoning: hoveredModelData.features?.find((f) => f.id === 'reasoning')
        ?.enabled,
    };
  }, [hoveredModelData.features]);

  // Memoize color getter functions
  const getSpeedColorClass = useCallback((index: number, value: number) => {
    if (index >= (value || 0)) {
      return 'bg-muted text-muted-foreground';
    }

    // Color gradient from light to intense based on index
    switch (index) {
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
  }, []);

  const getIntelligenceColorClass = useCallback(
    (index: number, value: number) => {
      if (index >= (value || 0)) {
        return 'bg-muted text-muted-foreground';
      }

      // Color gradient from light to intense based on index
      switch (index) {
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
    },
    [],
  );

  return (
    <div
      className={cn(
        'flex w-[300px] flex-col gap-4 rounded-md border p-4',
        className,
      )}
    >
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-3">
          {hoveredModelData?.icon && (
            <hoveredModelData.icon className="size-5" />
          )}
          <h3 className="font-medium text-lg">{hoveredModelData.name}</h3>
        </div>
        {isPro && (
          <Badge className="flex items-center gap-0.5 rounded-full border border-input bg-transparent px-1.5 py-0.5 font-medium text-[10px] text-primary hover:bg-transparent hover:text-primary dark:border-none dark:text-muted-foreground dark:shadow-outline dark:group-data-[active=true]/item:shadow-none">
            <Star className="size-2" />
            <span>Pro</span>
          </Badge>
        )}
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
              {Array.from({ length: 5 }).map((_, i) => (
                <MetricBar
                  key={`speed-${i}`}
                  index={i}
                  value={hoveredModelData.metrics?.speed || 0}
                  getColorClass={getSpeedColorClass}
                />
              ))}
            </div>
          </div>
        )}

        {hoveredModelData.metrics && (
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-muted-foreground">
              Intelligence
            </span>
            <div className="relative flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <MetricBar
                  key={`intelligence-${i}`}
                  index={i}
                  value={hoveredModelData.metrics?.intelligence || 0}
                  getColorClass={getIntelligenceColorClass}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <Separator />

      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-muted-foreground">Features</span>
          <div className="flex flex-wrap gap-1">
            <FeatureBadge
              enabled={features.fileUpload}
              icon={Image}
              label="Vision"
              bgClass="bg-emerald-100 dark:bg-emerald-800"
              textClass="text-emerald-700 dark:text-emerald-100"
            />

            <FeatureBadge
              enabled={features.toolUse}
              icon={Wrench}
              label="Tools"
              bgClass="bg-indigo-100 dark:bg-indigo-800"
              textClass="text-indigo-700 dark:text-indigo-100"
            />

            <FeatureBadge
              enabled={features.reasoning}
              icon={Brain}
              label="Reasoning"
              bgClass="bg-fuchsia-100 dark:bg-fuchsia-800"
              textClass="text-fuchsia-700 dark:text-fuchsia-100"
            />
          </div>
        </div>
      </div>
    </div>
  );
});
