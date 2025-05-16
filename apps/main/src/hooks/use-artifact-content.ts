'use client';

import type { UIArtifact } from '@/types/artifact/type';
import { useCallback, useMemo } from 'react';
import useSWR from 'swr';

export const initialArtifactData: UIArtifact = {
  contentId: 'init',
  content: null,
  kind: 'browser',
  status: 'idle',
  targetUrl: undefined,
  title: undefined,
  cleanedHtml: undefined,
  markdown: undefined,
};

type Selector<T> = (state: UIArtifact) => T;

export function useArtifactSelector<Selected>(selector: Selector<Selected>) {
  const { data: localArtifact } = useSWR<UIArtifact>('artifact', null, {
    fallbackData: initialArtifactData,
  });

  const selectedValue = useMemo(() => {
    if (!localArtifact) return selector(initialArtifactData);
    return selector(localArtifact);
  }, [localArtifact, selector]);

  return selectedValue;
}

export function useArtifactContent() {
  const { data: localArtifact, mutate: setLocalArtifact } = useSWR<UIArtifact>(
    'artifact',
    null,
    {
      fallbackData: initialArtifactData,
    },
  );

  const artifact = useMemo(() => {
    if (!localArtifact) return initialArtifactData;
    return localArtifact;
  }, [localArtifact]);

  const setArtifact = useCallback(
    (updaterFn: UIArtifact | ((currentArtifact: UIArtifact) => UIArtifact)) => {
      setLocalArtifact((currentArtifact) => {
        const artifactToUpdate = currentArtifact || initialArtifactData;

        if (typeof updaterFn === 'function') {
          return updaterFn(artifactToUpdate);
        }

        return updaterFn;
      });
    },
    [setLocalArtifact],
  );

  const { data: localArtifactMetadata, mutate: setLocalArtifactMetadata } =
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    useSWR<any>(
      () =>
        artifact.contentId ? `artifact-metadata-${artifact.contentId}` : null,
      null,
      {
        fallbackData: null,
      },
    );

  const clearArtifact = useCallback(() => {
    setLocalArtifact(initialArtifactData);
    setLocalArtifactMetadata(null);
  }, [setLocalArtifact, setLocalArtifactMetadata]);

  return useMemo(
    () => ({
      artifact,
      setArtifact,
      clearArtifact,
      metadata: localArtifactMetadata,
      setMetadata: setLocalArtifactMetadata,
    }),
    [
      artifact,
      setArtifact,
      clearArtifact,
      localArtifactMetadata,
      setLocalArtifactMetadata,
    ],
  );
}
