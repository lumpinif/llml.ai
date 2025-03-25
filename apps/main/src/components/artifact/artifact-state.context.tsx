'use client';

import { useArtifactContent } from '@/hooks/use-artifact-content';
import type { UIArtifact } from '@/types/artifact/type';
import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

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
}

const ArtifactContext = createContext<ArtifactContextType | undefined>(
  undefined,
);

export const ARTIFACT_VISIBILITY_COOKIE_NAME = 'artifacts:state';
export const ARTIFACT_WIDTH_COOKIE_NAME = 'artifacts:width';
export const ARTIFACT_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days
export const DEFAULT_ARTIFACT_WIDTH = '40rem';

interface ArtifactProviderProps {
  children: ReactNode;
  defaultVisible?: boolean;
  defaultWidth?: string;
}

export function ArtifactStatesProvider({
  children,
  defaultVisible = false,
  defaultWidth = DEFAULT_ARTIFACT_WIDTH,
}: ArtifactProviderProps) {
  const { artifact, setArtifact } = useArtifactContent();
  const [isVisible, _setIsVisible] = useState<boolean>(defaultVisible);
  const [width, setWidth] = useState<string>(defaultWidth);
  const [isDraggingRail, setIsDraggingRail] = useState<boolean>(false);

  const toggleVisibility = useCallback(() => {
    _setIsVisible((prev) => !prev);
  }, [setArtifact]);

  const showArtifact = useCallback(() => {
    _setIsVisible(true);
  }, [setArtifact]);

  const hideArtifact = useCallback(() => {
    _setIsVisible(false);
  }, [setArtifact]);

  // Sync visibility state with artifact & Save visibility state to cookie when it changes
  useEffect(() => {
    document.cookie = `${ARTIFACT_VISIBILITY_COOKIE_NAME}=${isVisible}; path=/; max-age=${ARTIFACT_COOKIE_MAX_AGE}`;
  }, [isVisible]);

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

  const contextValue = useMemo(
    () => ({
      isVisible,
      toggleVisibility,
      showArtifact,
      hideArtifact,
      width,
      setWidth,
      isDraggingRail,
      setIsDraggingRail,
      artifact,
      setArtifact,
    }),
    [
      isVisible,
      toggleVisibility,
      showArtifact,
      hideArtifact,
      width,
      setWidth,
      isDraggingRail,
      setIsDraggingRail,
      artifact,
      setArtifact,
    ],
  );

  return (
    <ArtifactContext.Provider value={contextValue}>
      {children}
    </ArtifactContext.Provider>
  );
}

export function useArtifactStates(): ArtifactContextType {
  const context = useContext(ArtifactContext);
  if (context === undefined) {
    throw new Error('useArtifact must be used within an ArtifactsProvider');
  }
  return context;
}

export function useArtifactVisibility() {
  const context = useContext(ArtifactContext);
  if (!context) throw new Error('Must be used within ArtifactProvider');

  const { isVisible, showArtifact, hideArtifact, toggleVisibility } = context;
  return { isVisible, showArtifact, hideArtifact, toggleVisibility };
}
