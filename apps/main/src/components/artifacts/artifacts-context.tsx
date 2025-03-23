'use client';

import { useArtifactContent } from '@/hooks/use-artifact-content';
import {
  type ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

interface ArtifactsContextType {
  isVisible: boolean;
  toggleVisibility: () => void;
  showArtifacts: () => void;
  hideArtifacts: () => void;
  width: string;
  setWidth: (width: string) => void;
  isDraggingRail: boolean;
  setIsDraggingRail: (isDragging: boolean) => void;
}

const ArtifactsContext = createContext<ArtifactsContextType | undefined>(
  undefined,
);

const ARTIFACTS_VISIBILITY_COOKIE_NAME = 'artifacts:state';
const ARTIFACTS_WIDTH_COOKIE_NAME = 'artifacts:width';
const ARTIFACTS_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days
export const DEFAULT_ARTIFACTS_WIDTH = '40rem';

interface ArtifactsProviderProps {
  children: ReactNode;
  defaultVisible?: boolean;
  defaultWidth?: string;
}

export function ArtifactsProvider({
  children,
  defaultVisible = false,
  defaultWidth = DEFAULT_ARTIFACTS_WIDTH,
}: ArtifactsProviderProps) {
  const { artifact, setArtifact } = useArtifactContent();
  const [isVisible, setIsVisible] = useState<boolean>(
    defaultVisible || artifact.isVisible,
  );
  const [width, setWidth] = useState<string>(defaultWidth);
  const [isDraggingRail, setIsDraggingRail] = useState<boolean>(false);

  const toggleVisibility = () =>
    setArtifact((prev) => ({ ...prev, isVisible: !prev.isVisible }));
  const showArtifacts = () =>
    setArtifact((prev) => ({ ...prev, isVisible: true }));
  const hideArtifacts = () =>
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
      cookie.startsWith(`${ARTIFACTS_VISIBILITY_COOKIE_NAME}=`),
    );

    if (stateCookie) {
      const savedState = stateCookie.split('=')[1];
      if (savedState) {
        setArtifact((prev) => ({ ...prev, isVisible: savedState === 'true' }));
      }
    }

    // Check for width cookie
    const widthCookie = cookies.find((cookie) =>
      cookie.startsWith(`${ARTIFACTS_WIDTH_COOKIE_NAME}=`),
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
    document.cookie = `${ARTIFACTS_VISIBILITY_COOKIE_NAME}=${artifact.isVisible}; path=/; max-age=${ARTIFACTS_COOKIE_MAX_AGE}`;
  }, [artifact]);

  // Persist width to cookie when it changes
  useEffect(() => {
    document.cookie = `${ARTIFACTS_WIDTH_COOKIE_NAME}=${width}; path=/; max-age=${ARTIFACTS_COOKIE_MAX_AGE}`;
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
    <ArtifactsContext.Provider
      value={{
        isVisible,
        toggleVisibility,
        showArtifacts,
        hideArtifacts,
        width,
        setWidth,
        isDraggingRail,
        setIsDraggingRail,
      }}
    >
      {children}
    </ArtifactsContext.Provider>
  );
}

export function useArtifacts(): ArtifactsContextType {
  const context = useContext(ArtifactsContext);
  if (context === undefined) {
    throw new Error('useArtifacts must be used within an ArtifactsProvider');
  }
  return context;
}
