'use client';

import { useArtifactVisibility } from '@/components/artifact/artifact-state.context';
import { useArtifactContent } from '@/hooks/use-artifact-content';
import { useBrowserView } from '@/hooks/use-browser-sidebar';
import type { ReadPostResponse } from '@llml-browser/types';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@llml/ui/components/ui/card';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@llml/ui/components/ui/tooltip';
import equal from 'fast-deep-equal';
import { Globe } from 'lucide-react';
import { memo, useCallback } from 'react';

interface ReadToolResultProps {
  result: {
    url?: string;
    content?: string;
    data?: ReadPostResponse;
    view?: 'preview' | 'markdown' | 'metadata' | 'raw';
  };
}

function ReadToolResultComponent({ result }: ReadToolResultProps) {
  const [_, setBrowserView] = useBrowserView();
  const { artifact, setArtifact } = useArtifactContent();
  const { isVisible, showArtifact } = useArtifactVisibility();

  const { data, view } = result || {};
  const success = data?.success;

  // Define all hooks at the top level of the component
  const handleClick = useCallback(() => {
    if (!isVisible) {
      showArtifact();
    }

    //TODO: THIS IS TEMPORARY FOR THE DEMO CHAT
    if (view) {
      setBrowserView(view);
    }

    if (artifact.targetUrl !== result.url) {
      setArtifact((currentArtifact) => ({
        ...currentArtifact,
        targetUrl: result.url,
        markdown:
          result.data?.success && result.data.markdown
            ? result.data.markdown
            : null,
      }));
    }
  }, [
    view,
    result,
    artifact,
    isVisible,
    setArtifact,
    showArtifact,
    setBrowserView,
  ]);

  // Early returns after all hooks are defined
  if (!success) {
    return (
      <Card className="w-full max-w-md bg-background dark:border-none dark:shadow-top">
        <CardHeader className="flex flex-row items-center gap-2 pb-2">
          <CardTitle className="truncate font-semibold text-sm">
            LLML Read Tool Error
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {data?.error && (
            <p className="text-muted-foreground text-xs">{data.error}</p>
          )}
        </CardContent>
      </Card>
    );
  }

  const title = data?.title || 'Untitled';
  const description = data?.description;
  const favicon = data?.metadata?.favicon;
  const url = data?.targetUrl || result?.url;

  const metrics = data?.metrics;

  return (
    <Tooltip>
      <TooltipTrigger>
        <div className="flex flex-col items-start gap-y-2">
          <div className="text-muted-foreground text-xs">
            LLML Read tool result
          </div>
          <Card
            title={url}
            onClick={handleClick}
            className="group/read w-full max-w-md cursor-pointer bg-transparent dark:border-none dark:shadow-top"
          >
            <CardHeader className="flex flex-row items-center gap-2 pb-4">
              {favicon ? (
                <div className="size-8 overflow-hidden rounded-full">
                  <img src={favicon} alt="favicon" className="aspect-square" />
                </div>
              ) : (
                <div className="flex size-8 items-center justify-center rounded-full bg-muted">
                  <Globe className="size-8 text-muted-foreground" />
                </div>
              )}
              <CardTitle className="truncate font-semibold text-base">
                {url ? (
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground text-sm transition-colors hover:text-primary hover:underline"
                  >
                    {title}
                  </a>
                ) : (
                  title
                )}
              </CardTitle>
              {metrics && (
                <div className="ml-auto cursor-default text-muted-foreground text-xs group-hover/read:text-primary">
                  {metrics.readableDuration}
                </div>
              )}
            </CardHeader>
            <CardContent className="text-left">
              {description && (
                <p className="text-muted-foreground text-xs">{description}</p>
              )}
            </CardContent>
          </Card>
        </div>
      </TooltipTrigger>
      <TooltipContent side="right" className="max-sm:hidden">
        Click to open in artifact
      </TooltipContent>
    </Tooltip>
  );
}

export const ReadToolResult = memo(
  ReadToolResultComponent,
  (prevProps, nextProps) => {
    // Only re-render if the result data has changed
    return equal(prevProps.result, nextProps.result);
  },
);
