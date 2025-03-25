'use client';

import { useArtifactContent } from '@/hooks/use-artifact-content';
import type { UIArtifact } from '@/types/artifact/type';
import {
  type ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { KeyedMutator } from 'swr';

interface ArtifactContextType {
  isVisible: boolean;
  toggleVisibility: () => void;
  showArtifact: () => void;
  hideArtifact: () => void;
  width: string;
  setWidth: (width: string) => void;
  isDraggingRail: boolean;
  setIsDraggingRail: (isDragging: boolean) => void;
  artifact: UIArtifact;
  setArtifact: (
    updaterFn: UIArtifact | ((currentArtifact: UIArtifact) => UIArtifact),
  ) => void;
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  metadata: any;
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  setMetadata: KeyedMutator<any>;
}

const ArtifactContext = createContext<ArtifactContextType | undefined>(
  undefined,
);

const ARTIFACT_VISIBILITY_COOKIE_NAME = 'artifacts:state';
const ARTIFACT_WIDTH_COOKIE_NAME = 'artifacts:width';
const ARTIFACT_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days
export const DEFAULT_ARTIFACT_WIDTH = '40rem';

interface ArtifactProviderProps {
  children: ReactNode;
  defaultVisible?: boolean;
  defaultWidth?: string;
}

export function ArtifactProvider({
  children,
  defaultVisible = false,
  defaultWidth = DEFAULT_ARTIFACT_WIDTH,
}: ArtifactProviderProps) {
  const { artifact, setArtifact, metadata, setMetadata } = useArtifactContent();
  const [isVisible, setIsVisible] = useState<boolean>(
    defaultVisible || artifact.isVisible,
  );
  const [width, setWidth] = useState<string>(defaultWidth);
  const [isDraggingRail, setIsDraggingRail] = useState<boolean>(false);

  const toggleVisibility = () =>
    setArtifact((prev) => ({ ...prev, isVisible: !prev.isVisible }));
  const showArtifact = () =>
    setArtifact((prev) => ({ ...prev, isVisible: true }));
  const hideArtifact = () =>
    setArtifact((prev) => ({ ...prev, isVisible: false }));

  // Sync visibility state with artifact
  useEffect(() => {
    setIsVisible(artifact.isVisible);
  }, [artifact.isVisible]);

  // Load saved state on mount (client-side only)
  useEffect(() => {
    // Parse cookies
    const cookies = document.cookie.split('; ');

    // Check for visibility state cookie
    const stateCookie = cookies.find((cookie) =>
      cookie.startsWith(`${ARTIFACT_VISIBILITY_COOKIE_NAME}=`),
    );

    if (stateCookie) {
      const savedState = stateCookie.split('=')[1];
      if (savedState) {
        setArtifact((prev) => ({ ...prev, isVisible: savedState === 'true' }));
      }
    }

    // Check for width cookie
    const widthCookie = cookies.find((cookie) =>
      cookie.startsWith(`${ARTIFACT_WIDTH_COOKIE_NAME}=`),
    );

    if (widthCookie) {
      const savedWidth = widthCookie.split('=')[1];
      if (savedWidth) {
        setWidth(savedWidth);
      }
    }
  }, []);

  // Save visibility state to cookie when it changes
  useEffect(() => {
    document.cookie = `${ARTIFACT_VISIBILITY_COOKIE_NAME}=${artifact.isVisible}; path=/; max-age=${ARTIFACT_COOKIE_MAX_AGE}`;
  }, [artifact]);

  // Persist width to cookie when it changes
  useEffect(() => {
    document.cookie = `${ARTIFACT_WIDTH_COOKIE_NAME}=${width}; path=/; max-age=${ARTIFACT_COOKIE_MAX_AGE}`;
  }, [width]);

  // Add keyboard shortcut listener for Ctrl+B
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      // Check for Ctrl+B (keyCode 66 is 'b')
      if (event.ctrlKey && event.key.toLowerCase() === 'b') {
        event.preventDefault(); // Prevent default browser behavior
        toggleVisibility();
      }
    };

    // Add event listener
    window.addEventListener('keydown', handleKeyDown);

    // Cleanup function to remove event listener
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <ArtifactContext.Provider
      value={{
        isVisible,
        toggleVisibility,
        showArtifact: showArtifact,
        hideArtifact: hideArtifact,
        width,
        setWidth,
        isDraggingRail,
        setIsDraggingRail,
        artifact,
        setArtifact,
        metadata,
        setMetadata,
      }}
    >
      {children}
    </ArtifactContext.Provider>
  );
}

export function useArtifact(): ArtifactContextType {
  const context = useContext(ArtifactContext);
  if (context === undefined) {
    throw new Error('useArtifact must be used within an ArtifactsProvider');
  }
  return context;
}
