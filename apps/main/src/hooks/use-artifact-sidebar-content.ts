'use client';

import type { ArtifactSidebarItem } from '@/types/artifact/type';
import { useCallback, useMemo } from 'react';
import useSWR from 'swr';

export const initialArtifactSidebarData: ArtifactSidebarItem[] = [];

export function useArtifactSidebarContent() {
  const { data: localSidebarData, mutate: setLocalSidebarData } = useSWR<
    ArtifactSidebarItem[]
  >('artifact-sidebar-content', null, {
    fallbackData: initialArtifactSidebarData,
  });

  const artifactSidebar = useMemo(() => {
    if (!localSidebarData) return initialArtifactSidebarData;
    return localSidebarData;
  }, [localSidebarData]);

  const setArtifactSidebar = useCallback(
    (
      updaterFn:
        | ArtifactSidebarItem[]
        | ((current: ArtifactSidebarItem[]) => ArtifactSidebarItem[]),
    ) => {
      setLocalSidebarData((current) => {
        const sidebarToUpdate = current || initialArtifactSidebarData;

        if (typeof updaterFn === 'function') {
          return updaterFn(sidebarToUpdate);
        }

        return updaterFn;
      });
    },
    [setLocalSidebarData],
  );

  return useMemo(
    () => ({
      artifactSidebar,
      setArtifactSidebar,
    }),
    [artifactSidebar, setArtifactSidebar],
  );
}
