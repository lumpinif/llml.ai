'use client';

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

const ARTIFACTS_VISIBILITY_KEY = 'artifacts-visibility';
const ARTIFACTS_WIDTH_COOKIE_NAME = 'artifacts:width';
const ARTIFACTS_WIDTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days
const DEFAULT_ARTIFACTS_WIDTH = '24rem';

interface ArtifactsProviderProps {
  children: ReactNode;
}

export function ArtifactsProvider({ children }: ArtifactsProviderProps) {
  // Default to visible as per requirements
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [width, setWidth] = useState<string>(DEFAULT_ARTIFACTS_WIDTH);
  const [isDraggingRail, setIsDraggingRail] = useState<boolean>(false);

  const toggleVisibility = () => setIsVisible((prev) => !prev);
  const showArtifacts = () => setIsVisible(true);
  const hideArtifacts = () => setIsVisible(false);

  // Load saved state on mount
  useEffect(() => {
    const savedVisibility = localStorage.getItem(ARTIFACTS_VISIBILITY_KEY);
    if (savedVisibility !== null) {
      setIsVisible(savedVisibility === 'true');
    }

    // Load width from cookie
    const cookies = document.cookie.split('; ');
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

  // Save state on change
  useEffect(() => {
    localStorage.setItem(ARTIFACTS_VISIBILITY_KEY, isVisible.toString());
  }, [isVisible]);

  // Persist width to cookie when it changes
  useEffect(() => {
    document.cookie = `${ARTIFACTS_WIDTH_COOKIE_NAME}=${width}; path=/; max-age=${ARTIFACTS_WIDTH_COOKIE_MAX_AGE}`;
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
        setIsDraggingRail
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
