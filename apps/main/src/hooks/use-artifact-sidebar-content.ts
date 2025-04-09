'use client';

import type { LinksTreeDB } from '@llml/supabase/types';
import { useCallback, useMemo } from 'react';
import useSWR from 'swr';

export interface ArtifactSidebarItem extends LinksTreeDB {}

export const initialArtifactSidebarData: LinksTreeDB[] = [];

export function useArtifactSidebarContent() {
  const { data: localSidebarData, mutate: setLocalSidebarData } = useSWR<
    LinksTreeDB[]
  >('artifact-sidebar-content', null, {
    fallbackData: initialArtifactSidebarData,
  });

  const artifactSidebar = useMemo(() => {
    if (!localSidebarData) return initialArtifactSidebarData;
    return localSidebarData;
  }, [localSidebarData]);

  const setArtifactSidebar = useCallback(
    (
      updaterFn: LinksTreeDB[] | ((current: LinksTreeDB[]) => LinksTreeDB[]),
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
