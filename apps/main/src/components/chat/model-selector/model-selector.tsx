'use client';

import {
  memo,
  startTransition,
  useCallback,
  useMemo,
  useOptimistic,
  useRef,
  useState,
} from 'react';

import { useArtifactVisibility } from '@/components/artifact/artifact-state.context';
import { usePreferencesDialog } from '@/components/preferences/preferences-dialog-provider';
import { DAILY_MESSAGE_LIMIT } from '@/config';
import { setModelIdCookie } from '@/lib/ai/cookies';
import { MODELS_OPTIONS, MODELS_PRO, type Model } from '@/lib/ai/models';
import type { Plans, Profiles, Usages } from '@llml/supabase/types';
import { toast } from '@llml/ui/components/toast';
import { Button } from '@llml/ui/components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@llml/ui/components/ui/drawer';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@llml/ui/components/ui/dropdown-menu';
import { Input } from '@llml/ui/components/ui/input';
import { ScrollArea } from '@llml/ui/components/ui/scroll-area';
import { useIsMobile } from '@llml/ui/hooks/use-mobile';
import { cn } from '@llml/ui/lib/utils';
import { ChevronDownIcon, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { SubMenu } from './sub-menu';

// Memoized search input component
const SearchInput = memo(
  ({
    searchQuery,
    onChange,
  }: {
    searchQuery: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  }) => {
    const searchInputRef = useRef<HTMLInputElement>(null);

    return (
      <div className="relative rounded-full border bg-background/65 p-0 backdrop-blur-sm focus-within:shadow-inner-outline hover:shadow-inner-outline dark:border-none">
        <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
        <Input
          value={searchQuery}
          ref={searchInputRef}
          onChange={onChange}
          onClick={(e) => e.stopPropagation()}
          onFocus={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
          placeholder="Search models..."
          className="border border-none pl-8 shadow-none focus-visible:ring-0"
        />
      </div>
    );
  },
);

SearchInput.displayName = 'SearchInput';

// Memoized model item component
const ModelItem = memo(
  ({
    model,
    isPro,
    onSelect,
    freeUser,
    onHover,
    isSelected,
    onMouseLeave,
  }: {
    model: Model;
    isSelected: boolean;
    isPro: boolean;
    onSelect: () => void;
    onHover: () => void;
    onMouseLeave?: () => void;
    freeUser?: boolean;
  }) => {
    return (
      <DropdownMenuItem
        key={model.id}
        onFocus={onHover}
        onSelect={onSelect}
        onMouseEnter={onHover}
        data-active={isSelected}
        onMouseLeave={onMouseLeave}
        className={cn(
          freeUser && '!cursor-default opacity-50',
          'group/item hover:!bg-muted my-1 flex cursor-pointer flex-row items-center justify-between gap-4 py-2 transition-none hover:shadow-top data-[active=true]/item:bg-accent data-[active=true]/item:shadow-sm dark:data-[active=true]/item:bg-background/50 dark:data-[active=true]/item:shadow-top',
        )}
      >
        <div className="flex w-full flex-col items-start gap-1 text-primary/80 transition-all duration-300 ease-out group-hover/item:text-primary group-data-[active=true]/item:text-primary">
          <div className="flex w-full items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {/* {isPro && (
                <Badge className="flex items-center gap-0.5 rounded-full border border-input bg-transparent px-1.5 py-0.5 font-medium text-[10px] text-primary hover:bg-transparent hover:text-primary dark:border-none dark:text-muted-foreground dark:shadow-outline dark:group-data-[active=true]/item:shadow-none">
                  <Star className="size-2" />
                  <span>Pro</span>
                </Badge>
              )} */}
              {model.icon && <model.icon className="size-4" />}
              <span className="text-sm">{model.name}</span>
            </div>
            <span
              className={`text-muted-foreground text-xs capitalize group-hover/item:text-primary group-data-[active=true]/item:text-primary${isPro ? 's' : ''}`}
            >
              {model.provider}
            </span>
          </div>
        </div>
      </DropdownMenuItem>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.isSelected === nextProps.isSelected &&
      prevProps.model.id === nextProps.model.id
    );
  },
);

ModelItem.displayName = 'ModelItem';

// Memoized model group component
const ModelGroup = memo(
  ({
    title,
    models,
    freeUser,
    userPlan,
    selectedModelId,
    isDropdownOpen,
    onSelectModel,
    onHoverModel,
    onMouseLeave,
  }: {
    title: string;
    models: Model[];
    userPlan?: Plans;
    freeUser?: boolean;
    selectedModelId: string;
    isDropdownOpen: boolean;
    onSelectModel: (id: string) => void;
    onHoverModel: (id: string | null) => void;
    onMouseLeave?: () => void;
  }) => {
    const dailyMessageLimit = DAILY_MESSAGE_LIMIT[userPlan || 'guest'];
    return (
      <>
        <div className="flex w-full cursor-default items-center justify-between px-2 py-1.5 font-medium text-muted-foreground text-xs">
          {title} <span className="text-xs">{dailyMessageLimit} / day</span>
        </div>
        {models.map((model) => {
          const isPro = MODELS_PRO.some((proModel) => proModel.id === model.id);

          return (
            <ModelItem
              key={model.id}
              model={model}
              isPro={isPro}
              freeUser={freeUser}
              isSelected={model.id === selectedModelId}
              onSelect={() => onSelectModel(model.id)}
              onHover={() => {
                if (isDropdownOpen) {
                  onHoverModel(model.id);
                }
              }}
              onMouseLeave={onMouseLeave}
            />
          );
        })}
      </>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.selectedModelId === nextProps.selectedModelId &&
      prevProps.models.length === nextProps.models.length &&
      prevProps.isDropdownOpen === nextProps.isDropdownOpen
    );
  },
);

ModelGroup.displayName = 'ModelGroup';

function ModelSelectorComponent({
  usage,
  className,
  userProfile,
  selectedModelId,
}: {
  usage?: Usages | undefined;
  userProfile?: Profiles | null;
  selectedModelId: string;
} & React.ComponentProps<typeof Button>) {
  const [optimisticModelId, setOptimisticModelId] =
    useOptimistic(selectedModelId);
  const selectedModel = useMemo(
    () => MODELS_OPTIONS.find((model) => model.id === optimisticModelId),
    [optimisticModelId],
  );

  const router = useRouter();
  const isMobile = useIsMobile();
  const { isOpen, openAccount } = usePreferencesDialog();
  const { isVisible: isArtVisible, hideArtifact } = useArtifactVisibility();

  const [searchQuery, setSearchQuery] = useState('');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [hoveredModel, setHoveredModel] = useState<string | null>(null);

  const userPlan = userProfile?.plan;
  const freeUser = !userPlan || userPlan === 'free' || userPlan === 'guest';

  const dailyFreeUsage = usage?.daily_message_count;
  const dailyProUsage = usage?.daily_pro_model_message_count;

  // Ref for input to maintain focus
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Memoize filtered models to prevent recalculation on every render
  const filteredModels = useMemo(
    () =>
      MODELS_OPTIONS.filter((model) =>
        model.name.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [searchQuery],
  );

  // Memoize model grouping
  const { proModels, freeModels } = useMemo(() => {
    const proModels = filteredModels.filter((model) =>
      MODELS_PRO.some((proModel) => proModel.id === model.id),
    );
    const freeModels = filteredModels.filter(
      (model) => !MODELS_PRO.some((proModel) => proModel.id === model.id),
    );

    return { proModels, freeModels };
  }, [filteredModels]);

  // Memoize hovered model data with stable reference
  const hoveredModelData = useMemo(
    () =>
      hoveredModel
        ? MODELS_OPTIONS.find((model) => model.id === hoveredModel)
        : null,
    [hoveredModel],
  );

  // Use callbacks for event handlers to prevent recreation on each render
  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      e.stopPropagation();
      setSearchQuery(e.target.value);
    },
    [],
  );

  const selectModel = useCallback(
    (modelId: string) => {
      // Check if it's a pro model
      const isPro = MODELS_PRO.some((proModel) => proModel.id === modelId);

      // Only proceed if it's not a pro model or user has a non-free plan
      if (!isPro || !freeUser) {
        try {
          // Perform cookie operation synchronously
          setModelIdCookie(modelId);

          // Then update the UI state with startTransition
          startTransition(() => {
            setOptimisticModelId(modelId);
          });
        } catch (error) {
          // Handle cookie setting error
          console.error('Failed to set model cookie:', error);
          // Potentially show an error message to the user
        }
      } else {
        if (!userProfile && !isOpen) {
          openAccount();
        }
        // Handle case where user tries to select a pro model without pro plan
        toast({
          status: 'warning',
          buttonDismiss: false,
          title: 'Please upgrade your plan to use pro models',
          button: {
            size: 'sm',
            label: 'Upgrade',
            variant: 'default',
            onClick: () => {
              router.push('/pricing');
              if (isArtVisible) hideArtifact();
            },
          },
        });
      }
    },
    [
      setOptimisticModelId,
      userPlan,
      freeUser,
      isOpen,
      openAccount,
      userProfile,
      router,
      isArtVisible,
      hideArtifact,
    ],
  );

  const handleHoverModel = useCallback((modelId: string | null) => {
    setHoveredModel(modelId);
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (isDropdownOpen) {
      setHoveredModel(null);
    }
  }, [isDropdownOpen]);

  const trigger = (
    <Button
      variant="ghost"
      className={cn(
        'px-2 text-muted-foreground text-sm outline-none transition-all duration-200 ease-out sm:focus-within:ring-0',
        className,
      )}
    >
      <div className="flex items-center gap-2">
        {selectedModel?.icon && <selectedModel.icon className="size-5" />}
        <span>{selectedModel?.name}</span>
      </div>
      <ChevronDownIcon className="size-4 opacity-50" />
    </Button>
  );

  if (isMobile) {
    return (
      <>
        <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
          <DrawerTrigger asChild>{trigger}</DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Select Model</DrawerTitle>
            </DrawerHeader>
            <div className="px-4 pb-2">
              <div className="relative">
                <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                <Input
                  className="pl-8"
                  value={searchQuery}
                  ref={searchInputRef}
                  placeholder="Search models..."
                  onChange={handleSearchChange}
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            </div>
            <div className="flex h-full flex-col space-y-0.5 overflow-y-auto px-4 pb-6">
              {filteredModels.length > 0 ? (
                <>
                  {/* Free Models Section */}
                  {freeModels.length > 0 && (
                    <>
                      <div className="py-2 font-medium text-muted-foreground text-sm">
                        Free Models
                      </div>
                      {freeModels.map((model) => (
                        <Button
                          key={model.id}
                          variant="ghost"
                          className={cn(
                            selectedModel?.id === model.id && 'bg-accent',
                            'mb-1 flex w-full items-center justify-between px-3 py-2',
                          )}
                          onClick={() => {
                            selectModel(model.id);
                            setIsDrawerOpen(false);
                          }}
                        >
                          <div className="flex items-center gap-3">
                            {model?.icon && <model.icon className="size-5" />}
                            <div className="flex flex-col gap-0">
                              <span className="text-sm">{model.name}</span>
                            </div>
                          </div>
                          <span className="text-muted-foreground text-xs capitalize">
                            {model.provider}
                          </span>
                        </Button>
                      ))}
                    </>
                  )}

                  {/* Separator if both types exist */}
                  {freeModels.length > 0 && proModels.length > 0 && (
                    <div className="my-2 h-px w-full bg-border" />
                  )}

                  {/* Pro Models Section */}
                  {proModels.length > 0 && (
                    <>
                      <div className="py-2 font-medium text-muted-foreground text-sm">
                        Pro Models
                      </div>
                      {proModels.map((model) => (
                        <Button
                          key={model.id}
                          variant="ghost"
                          className={cn(
                            freeUser && 'opacity-50',
                            selectedModel?.id === model.id && 'bg-accent',
                            'mb-1 flex w-full items-center justify-between px-3 py-2',
                          )}
                          onClick={() => {
                            selectModel(model.id);
                            setIsDrawerOpen(false);
                          }}
                        >
                          <div className="flex items-center gap-3">
                            {model?.icon && <model.icon className="size-5" />}
                            <div className="flex flex-col gap-0">
                              <span className="text-sm">{model.name}</span>
                            </div>
                          </div>
                          <span className="text-muted-foreground text-xs capitalize">
                            {model.provider}
                          </span>
                        </Button>
                      ))}
                    </>
                  )}
                </>
              ) : (
                <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                  <p className="mb-2 text-muted-foreground text-sm">
                    No results found.
                  </p>
                </div>
              )}
            </div>
            <DrawerFooter className="pt-2">
              <DrawerClose asChild>
                <Button variant="outline">Close</Button>
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </>
    );
  }

  return (
    <DropdownMenu
      modal={false}
      open={isDropdownOpen}
      onOpenChange={(open) => {
        setIsDropdownOpen(open);
        if (!open) {
          setHoveredModel(null);
          setSearchQuery('');
        }
      }}
    >
      <DropdownMenuTrigger
        asChild
        className={cn(
          'w-fit data-[state=open]:bg-accent data-[state=open]:text-accent-foreground',
          className,
        )}
      >
        {trigger}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="top"
        align="start"
        sideOffset={85}
        alignOffset={-45}
        className="h-[calc(40svh)] max-h-[calc(40svh)] w-[380px] overflow-visible rounded-xl bg-popover"
      >
        <ScrollArea className="relative flex h-full flex-col px-3 pt-2 pb-1">
          <div className="sticky top-0 z-10 py-1">
            <SearchInput
              searchQuery={searchQuery}
              onChange={handleSearchChange}
            />
          </div>
          {filteredModels.length > 0 ? (
            <>
              {/* Free models section */}
              {freeModels.length > 0 && (
                <ModelGroup
                  title="Free Models"
                  userPlan={userPlan}
                  models={freeModels}
                  onSelectModel={selectModel}
                  isDropdownOpen={isDropdownOpen}
                  onHoverModel={handleHoverModel}
                  onMouseLeave={handleMouseLeave}
                  selectedModelId={selectedModel?.id || ''}
                />
              )}

              {/* Separator if both types exist */}
              {freeModels.length > 0 && proModels.length > 0 && (
                <DropdownMenuSeparator className="my-2" />
              )}

              {/* Pro models section */}
              {proModels.length > 0 && (
                <ModelGroup
                  title="Pro Models"
                  models={proModels}
                  userPlan={userPlan}
                  freeUser={freeUser}
                  onSelectModel={selectModel}
                  isDropdownOpen={isDropdownOpen}
                  onHoverModel={handleHoverModel}
                  selectedModelId={selectedModel?.id || ''}
                />
              )}
            </>
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-6 text-center">
              <p className="mb-1 text-muted-foreground text-sm">
                No model found
              </p>
            </div>
          )}
        </ScrollArea>
        {/* Submenu positioned absolutely */}
        {hoveredModelData && (
          <div className="absolute top-0 left-[calc(100%+theme(spacing.2))] z-20 w-full overflow-hidden rounded-xl bg-popover shadow-md xl:right-[calc(100%+theme(spacing.2))] dark:border-none dark:shadow-top">
            <SubMenu
              className="w-[380px]"
              hoveredModelData={hoveredModelData}
            />
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export const ModelSelector = memo(
  ModelSelectorComponent,
  (prevProps, nextProps) => {
    return (
      prevProps.usage === nextProps.usage &&
      prevProps.userProfile === nextProps.userProfile &&
      prevProps.selectedModelId === nextProps.selectedModelId
    );
  },
);
