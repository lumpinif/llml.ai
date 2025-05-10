'use client';

import {
  memo,
  startTransition,
  useMemo,
  useOptimistic,
  useRef,
  useState,
} from 'react';

import { setModelIdCookie } from '@/lib/ai/cookies';
import { MODELS_OPTIONS, MODELS_PRO, type Model } from '@/lib/ai/models';
import { Badge } from '@llml/ui/components/ui/badge';
import { Button } from '@llml/ui/components/ui/button';
import {
  Drawer,
  DrawerContent,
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
import { ChevronDownIcon, Search, Star } from 'lucide-react';
import { SubMenu } from './sub-menu';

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

  const isMobile = useIsMobile();

  const [hoveredModel, setHoveredModel] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Ref for input to maintain focus
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Get the hovered model data
  const hoveredModelData = MODELS_OPTIONS.find(
    (model) => model.id === hoveredModel,
  );
  // Filter models based on search query
  const filteredModels = MODELS_OPTIONS.filter((model) =>
    model.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // Handle input change without losing focus
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    setSearchQuery(e.target.value);
  };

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

  const selectModel = (modelId: string) => {
    startTransition(() => {
      setModelIdCookie(modelId);
      setOptimisticModelId(modelId);
    });
  };

  const renderModelItem = (model: Model) => {
    const isPro = MODELS_PRO.some((proModel) => proModel.id === model.id);

    return (
      <Button
        key={model.id}
        variant="ghost"
        className={cn(
          selectedModel?.id === model.id && 'bg-accent',
          'flex w-full items-center justify-between px-3 py-2',
        )}
        onClick={() => {
          // TODO: handle pro models
          // if (isPro) {
          //   return;
          // }

          selectModel(model.id);
          if (isMobile) {
            setIsDrawerOpen(false);
          } else {
            setIsDropdownOpen(false);
          }
        }}
      >
        <div className="flex items-center gap-3">
          {model?.icon && <model.icon className="size-5" />}
          <div className="flex flex-col gap-0">
            <span className="text-sm">{model.name}</span>
          </div>
        </div>
        {isPro && (
          <div className="flex items-center gap-0.5 rounded-full border border-input bg-accent px-1.5 py-0.5 font-medium text-[10px] text-muted-foreground">
            <Star className="size-2" />
            <span>Pro</span>
          </div>
        )}
      </Button>
    );
  };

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
                <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" />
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
                filteredModels.map((model) => renderModelItem(model))
              ) : (
                <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                  <p className="mb-2 text-muted-foreground text-sm">
                    No results found.
                  </p>
                </div>
              )}
            </div>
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
        className="h-[calc(40svh)] max-h-[calc(40svh)] w-[380px] overflow-visible rounded-xl backdrop-blur-sm dark:bg-background-subtle/85"
      >
        <ScrollArea className="relative flex h-full flex-col px-3 pt-2 pb-1">
          <div className="sticky top-0 z-10 py-1">
            <div className="relative rounded-full border bg-background/65 px-0 pt-0 pb-0 backdrop-blur-sm focus-within:shadow-inner-outline hover:shadow-inner-outline dark:border-none">
              <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                ref={searchInputRef}
                onChange={handleSearchChange}
                onClick={(e) => e.stopPropagation()}
                onFocus={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
                placeholder="Search models..."
                className="border border-none pl-8 shadow-none focus-visible:ring-0"
              />
            </div>
          </div>
          {filteredModels.length > 0 ? (
            <>
              {/* Group models by pro status */}
              {(() => {
                const proModels = filteredModels.filter((model) =>
                  MODELS_PRO.some((proModel) => proModel.id === model.id),
                );
                const freeModels = filteredModels.filter(
                  (model) =>
                    !MODELS_PRO.some((proModel) => proModel.id === model.id),
                );

                return (
                  <>
                    {/* Render free models first */}
                    {freeModels.length > 0 && (
                      <>
                        <div className="px-2 py-1.5 font-medium text-muted-foreground text-xs">
                          Free Models
                        </div>
                        {freeModels.map((model) => (
                          <DropdownMenuItem
                            key={model.id}
                            onSelect={() => selectModel(model.id)}
                            data-active={model.id === selectedModel?.id}
                            onMouseLeave={() => {
                              if (isDropdownOpen) {
                                setHoveredModel(null);
                              }
                            }}
                            onMouseEnter={() => {
                              if (isDropdownOpen) {
                                setHoveredModel(model.id);
                              }
                            }}
                            onFocus={() => {
                              if (isDropdownOpen) {
                                setHoveredModel(model.id);
                              }
                            }}
                            className="group/item hover:!bg-muted my-1 flex cursor-pointer flex-row items-center justify-between gap-4 py-2 transition-none hover:shadow-top data-[active=true]/item:bg-accent data-[active=true]/item:shadow-sm dark:data-[active=true]/item:bg-background/50 dark:data-[active=true]/item:shadow-top"
                          >
                            <div className="flex w-full flex-col items-start gap-1 text-primary/80 transition-all duration-300 ease-out group-hover/item:text-primary group-data-[active=true]/item:text-primary">
                              <div className="flex w-full items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  {model.icon && (
                                    <model.icon className="size-4" />
                                  )}
                                  <span className="text-sm">{model.name}</span>
                                </div>
                                <span className="text-muted-foreground text-xs capitalize group-hover/item:text-primary group-data-[active=true]/item:text-primary">
                                  {model.provider}
                                </span>
                              </div>
                            </div>
                          </DropdownMenuItem>
                        ))}
                      </>
                    )}

                    {/* Render separator if both types exist */}
                    {freeModels.length > 0 && proModels.length > 0 && (
                      <DropdownMenuSeparator className="my-2" />
                    )}

                    {/* Render pro models */}
                    {proModels.length > 0 && (
                      <>
                        <div className="px-2 py-1.5 font-medium text-muted-foreground text-xs">
                          Pro Models
                        </div>
                        {proModels.map((model) => (
                          <DropdownMenuItem
                            key={model.id}
                            onSelect={() => selectModel(model.id)}
                            data-active={model.id === selectedModel?.id}
                            onMouseEnter={() => {
                              if (isDropdownOpen) {
                                setHoveredModel(model.id);
                              }
                            }}
                            onFocus={() => {
                              if (isDropdownOpen) {
                                setHoveredModel(model.id);
                              }
                            }}
                            className="group/item hover:!bg-muted my-1 flex cursor-pointer flex-row items-center justify-between gap-4 py-2 transition-none hover:shadow-top data-[active=true]/item:bg-accent data-[active=true]/item:shadow-sm dark:data-[active=true]/item:bg-background/50 dark:data-[active=true]/item:shadow-top"
                          >
                            <div className="flex w-full flex-col items-start gap-1 text-primary/80 transition-all duration-300 ease-out group-hover/item:text-primary group-data-[active=true]/item:text-primary">
                              <div className="flex w-full items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <Badge className="flex items-center gap-0.5 rounded-full border border-input bg-transparent px-1.5 py-0.5 font-medium text-[10px] text-primary dark:border-none dark:text-muted-foreground dark:shadow-outline dark:group-data-[active=true]/item:shadow-none">
                                    <Star className="size-2" />
                                    <span>Pro</span>
                                  </Badge>
                                  {model.icon && (
                                    <model.icon className="size-4" />
                                  )}
                                  <span className="text-sm">{model.name}</span>
                                </div>
                                <span className="text-muted-foreground text-xs capitalize group-hover/item:text-primary group-data-[active=true]/item:text-primarys">
                                  {model.provider}
                                </span>
                              </div>
                            </div>
                          </DropdownMenuItem>
                        ))}
                      </>
                    )}
                  </>
                );
              })()}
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
    return prevProps.selectedModelId === nextProps.selectedModelId;
  },
);
