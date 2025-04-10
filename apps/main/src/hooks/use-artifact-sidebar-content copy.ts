'use client';

import type { LinksTreesDB } from '@llml/supabase/types';
import { useCallback, useMemo } from 'react';
import useSWR from 'swr';

export interface ArtifactSidebarItem extends LinksTreesDB {}

export const initialArtifactSidebarData: LinksTreesDB[] = [];

export function useArtifactSidebarContent() {
  const { data: localSidebarData, mutate: setLocalSidebarData } = useSWR<
    LinksTreesDB[]
  >('artifact-sidebar-content', null, {
    fallbackData: initialArtifactSidebarData,
  });

  const artifactSidebar = useMemo(() => {
    if (!localSidebarData) return initialArtifactSidebarData;
    return localSidebarData;
  }, [localSidebarData]);

  const setArtifactSidebar = useCallback(
    (
      updaterFn: LinksTreesDB[] | ((current: LinksTreesDB[]) => LinksTreesDB[]),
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
